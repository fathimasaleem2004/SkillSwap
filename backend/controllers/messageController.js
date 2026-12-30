
const mongoose = require("mongoose");
const Message = require("../models/Message");
const User = require("../models/User");
const Connection = require("../models/Connection");
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");

// =====================================
// Check Accepted Connection
// =====================================
const checkAcceptedConnection = async (user1, user2) => {
  return await Connection.findOne({
    status: "accepted",
    $or: [
      { sender: user1, receiver: user2 },
      { sender: user2, receiver: user1 },
    ],
  });
};

// =====================================
// Upload Voice Recording to Cloudinary
// =====================================
const uploadVoiceToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "video",
        folder: "skillswap/voice_messages",
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
};

// =====================================
// Send Text Message
// =====================================
exports.sendMessage = async (req, res) => {
  try {
    const sender = req.user.id;
    const { receiver, message } = req.body;

    if (!receiver || !mongoose.Types.ObjectId.isValid(receiver)) {
      return res.status(400).json({
        success: false,
        message: "Valid receiver ID is required",
      });
    }

    if (sender === receiver) {
      return res.status(400).json({
        success: false,
        message: "You cannot message yourself",
      });
    }

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message cannot be empty",
      });
    }

    const receiverUser = await User.findById(receiver);

    if (!receiverUser) {
      return res.status(404).json({
        success: false,
        message: "Receiver user not found",
      });
    }

    const connection = await checkAcceptedConnection(sender, receiver);

    if (!connection) {
      return res.status(403).json({
        success: false,
        message: "You must accept a connection request before chatting.",
      });
    }

    const newMessage = await Message.create({
      sender,
      receiver,
      message: message.trim(),
      type: "text",
    });

    const populatedMessage = await Message.findById(newMessage._id)
      .populate("sender", "name profilePic")
      .populate("receiver", "name profilePic");

    const io = req.app.get("io");

    if (io) {
      io.to(`user:${receiver}`).emit("newMessage", populatedMessage);
    }

    return res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: populatedMessage,
    });

  } catch (error) {
    console.error("Send Message Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send message",
      error: error.message,
    });
  }
};

// =====================================
// Send Voice Message
// =====================================
exports.sendVoiceMessage = async (req, res) => {
  try {
    const sender = req.user.id;
    const { receiver } = req.body;

    if (!receiver || !mongoose.Types.ObjectId.isValid(receiver)) {
      return res.status(400).json({
        success: false,
        message: "Valid receiver ID is required",
      });
    }

    if (sender === receiver) {
      return res.status(400).json({
        success: false,
        message: "You cannot message yourself",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Voice recording is required",
      });
    }

    const receiverUser = await User.findById(receiver);

    if (!receiverUser) {
      return res.status(404).json({
        success: false,
        message: "Receiver user not found",
      });
    }

    const connection = await checkAcceptedConnection(sender, receiver);

    if (!connection) {
      return res.status(403).json({
        success: false,
        message: "You must accept a connection request before chatting.",
      });
    }

    const uploadResult = await uploadVoiceToCloudinary(req.file.buffer);

    const newMessage = await Message.create({
      sender,
      receiver,
      message: "",
      type: "voice",
      audioUrl: uploadResult.secure_url,
    });

    const populatedMessage = await Message.findById(newMessage._id)
      .populate("sender", "name profilePic")
      .populate("receiver", "name profilePic");

    const io = req.app.get("io");

    if (io) {
      io.to(`user:${receiver}`).emit("newMessage", populatedMessage);
    }

    return res.status(201).json({
      success: true,
      message: "Voice message sent successfully",
      data: populatedMessage,
    });

  } catch (error) {
    console.error("Send Voice Message Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send voice message",
      error: error.message,
    });
  }
};

// =====================================
// Get Inbox
// Latest Messages + Unread Counts
// =====================================
exports.getInbox = async (req, res) => {
  try {
    const userId = req.user.id;

    const messages = await Message.find({
      $or: [
        { sender: userId },
        { receiver: userId },
      ],
    })
      .populate("sender", "name profilePic")
      .populate("receiver", "name profilePic")
      .sort({ createdAt: -1 });

    const conversations = new Map();

    messages.forEach((message) => {
      const senderId = message.sender._id.toString();
      const receiverId = message.receiver._id.toString();

      const otherUser =
        senderId === userId.toString()
          ? message.receiver
          : message.sender;

      const otherUserId = otherUser._id.toString();

      // Create conversation using the latest message
      if (!conversations.has(otherUserId)) {
        conversations.set(otherUserId, {
          user: otherUser,
          lastMessage: message,
          unreadCount: 0,
        });
      }

      // Count only unread messages received by logged-in user
      if (
        receiverId === userId.toString() &&
        !message.read
      ) {
        conversations.get(otherUserId).unreadCount += 1;
      }
    });

    return res.status(200).json({
      success: true,
      conversations: Array.from(conversations.values()),
    });

  } catch (error) {
    console.error("Get Inbox Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load inbox",
      error: error.message,
    });
  }
};

// =====================================
// Get Conversation
// =====================================
exports.getConversation = async (req, res) => {
  try {
    const me = req.user.id;
    const other = req.params.userId;

    if (!mongoose.Types.ObjectId.isValid(other)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (me === other) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation",
      });
    }

    const otherUser = await User.findById(other);

    if (!otherUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const connection = await checkAcceptedConnection(me, other);

    if (!connection) {
      return res.status(403).json({
        success: false,
        message: "You must be connected before viewing this conversation.",
      });
    }

    const messages = await Message.find({
      $or: [
        { sender: me, receiver: other },
        { sender: other, receiver: me },
      ],
    })
      .sort({ createdAt: 1 })
      .populate("sender", "name profilePic")
      .populate("receiver", "name profilePic");

    return res.status(200).json({
      success: true,
      messages,
    });

  } catch (error) {
    console.error("Get Conversation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load conversation",
      error: error.message,
    });
  }
};

// =====================================
// Mark Message as Read
// =====================================
exports.markAsRead = async (req, res) => {
  try {
    const messageId = req.params.id;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID",
      });
    }

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    if (message.receiver.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to mark this message as read",
      });
    }

    const connection = await checkAcceptedConnection(
      message.sender.toString(),
      message.receiver.toString()
    );

    if (!connection) {
      return res.status(403).json({
        success: false,
        message: "You are not connected to this user.",
      });
    }

    message.read = true;
    await message.save();

    const io = req.app.get("io");

    if (io) {
      io.to(`user:${message.sender}`).emit("messageRead", {
        messageId: message._id,
        read: true,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Message marked as read",
      data: message,
    });

  } catch (error) {
    console.error("Mark Message Read Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to mark message as read",
      error: error.message,
    });
  }
};

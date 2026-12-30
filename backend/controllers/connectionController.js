
const mongoose = require("mongoose");
const Connection = require("../models/Connection");
const User = require("../models/User");

// ===============================
// Send Connection Request
// ===============================
exports.sendRequest = async (req, res) => {
  try {
    const sender = req.user.id;
    const receiver = req.params.receiverId;

    // Prevent sending request to yourself
    if (sender === receiver) {
      return res.status(400).json({
        message: "You cannot connect with yourself",
      });
    }

    // Check whether receiver ID is valid
    if (!mongoose.Types.ObjectId.isValid(receiver)) {
      return res.status(400).json({
        message: "Invalid receiver ID",
      });
    }

    // Check whether receiver exists
    const receiverUser = await User.findById(receiver);

    if (!receiverUser) {
      return res.status(404).json({
        message: "Receiver user not found",
      });
    }

    // Check if request already exists in either direction
    const existingRequest = await Connection.findOne({
      $or: [
        { sender, receiver },
        { sender: receiver, receiver: sender },
      ],
    });

    if (existingRequest) {
      if (existingRequest.status === "pending") {
        if (existingRequest.sender.toString() === sender) {
          return res.status(200).json({
            message: "Connection request already sent",
            connection: existingRequest,
          });
        }

        return res.status(200).json({
          message:
            "You already have an incoming connection request from this user",
          connection: existingRequest,
        });
      }

      if (existingRequest.status === "accepted") {
        return res.status(200).json({
          message: "Already connected",
          connection: existingRequest,
        });
      }

      if (existingRequest.status === "rejected") {
        existingRequest.sender = sender;
        existingRequest.receiver = receiver;
        existingRequest.status = "pending";

        await existingRequest.save();

        // Notify receiver about resent request
        const senderUser = await User.findById(sender).select(
          "name profilePic"
        );

        const io = req.app.get("io");

        if (io && senderUser) {
          io.to(`user:${receiver}`).emit("newConnectionRequest", {
            connectionId: existingRequest._id,
            sender: {
              _id: senderUser._id,
              name: senderUser.name,
              profilePic: senderUser.profilePic,
            },
            message: `${senderUser.name} sent you a connection request`,
          });
        }

        return res.status(200).json({
          message: "Connection request sent again",
          connection: existingRequest,
        });
      }
    }

    const connection = await Connection.create({
      sender,
      receiver,
      status: "pending",
    });

    // Get sender information
    const senderUser = await User.findById(sender).select(
      "name profilePic"
    );

    // Get Socket.IO instance
    const io = req.app.get("io");

    // Send real-time notification to receiver
    if (io && senderUser) {
      io.to(`user:${receiver}`).emit("newConnectionRequest", {
        connectionId: connection._id,
        sender: {
          _id: senderUser._id,
          name: senderUser.name,
          profilePic: senderUser.profilePic,
        },
        message: `${senderUser.name} sent you a connection request`,
      });
    }

    res.status(201).json({
      message: "Connection request sent",
      connection,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// ===============================
// Accept Connection Request
// ===============================
exports.acceptRequest = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid connection ID",
      });
    }

    const connection = await Connection.findById(req.params.id);

    if (!connection) {
      return res.status(404).json({
        message: "Connection request not found",
      });
    }

    if (connection.receiver.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Not authorized",
      });
    }

    if (connection.status !== "pending") {
      return res.status(400).json({
        message: "This request is no longer pending",
      });
    }

    connection.status = "accepted";
    await connection.save();

    res.json({
      message: "Connection accepted",
      connection,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// ===============================
// Reject Connection Request
// ===============================
exports.rejectRequest = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid connection ID",
      });
    }

    const connection = await Connection.findById(req.params.id);

    if (!connection) {
      return res.status(404).json({
        message: "Connection request not found",
      });
    }

    if (connection.receiver.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Not authorized",
      });
    }

    if (connection.status !== "pending") {
      return res.status(400).json({
        message: "This request is no longer pending",
      });
    }

    connection.status = "rejected";
    await connection.save();

    res.json({
      message: "Connection rejected",
      connection,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// ===============================
// Get Pending Requests
// ===============================
exports.getPendingRequests = async (req, res) => {
  try {
    const requests = await Connection.find({
      receiver: req.user.id,
      status: "pending",
    }).populate("sender", "name profilePic teaches learns");

    res.json(requests);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// ===============================
// Get My Accepted Connections
// ===============================
exports.getMyConnections = async (req, res) => {
  try {
    const userId = req.user.id;

    const connections = await Connection.find({
      status: "accepted",
      $or: [
        {
          sender: userId,
          receiver: { $ne: userId },
        },
        {
          receiver: userId,
          sender: { $ne: userId },
        },
      ],
    })
      .populate("sender", "name profilePic teaches learns")
      .populate("receiver", "name profilePic teaches learns");

    const uniqueUsers = new Map();

    connections.forEach((connection) => {
      if (!connection.sender || !connection.receiver) return;

      const otherUser =
        connection.sender._id.toString() === userId.toString()
          ? connection.receiver
          : connection.sender;

      uniqueUsers.set(otherUser._id.toString(), {
        ...connection.toObject(),
        otherUser,
      });
    });

    res.status(200).json(Array.from(uniqueUsers.values()));
  } catch (error) {
    console.error("Get My Connections Error:", error);
    res.status(500).json({ message: error.message });
  }
};
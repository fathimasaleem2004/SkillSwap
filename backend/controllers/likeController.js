const Like = require("../models/Like");

// Like a user
exports.likeUser = async (req, res) => {
  try {
    const sender = req.user.id;
    const receiver = req.params.receiverId;

    if (sender === receiver) {
      return res.status(400).json({
        message: "You cannot like yourself",
      });
    }

    const alreadyLiked = await Like.findOne({
      sender,
      receiver,
    });

    if (alreadyLiked) {
      return res.status(400).json({
        message: "Already liked",
      });
    }

    const like = await Like.create({
      sender,
      receiver,
    });

    res.status(201).json(like);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Remove Like
exports.unlikeUser = async (req, res) => {
  try {
    const sender = req.user.id;
    const receiver = req.params.receiverId;

    await Like.findOneAndDelete({
      sender,
      receiver,
    });

    res.json({
      message: "Like removed",
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Like Count
exports.getLikeCount = async (req, res) => {
  try {
    const count = await Like.countDocuments({
      receiver: req.params.userId,
    });

    res.json({
      count,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Users who liked me
exports.getMyLikes = async (req, res) => {
  try {
    const likes = await Like.find({
      receiver: req.user.id,
    }).populate("sender", "name profilePic teaches");

    res.json(likes);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Check Like
exports.checkLike = async (req, res) => {
  try {
    const like = await Like.findOne({
      sender: req.user.id,
      receiver: req.params.userId,
    });

    res.json({
      liked: !!like,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
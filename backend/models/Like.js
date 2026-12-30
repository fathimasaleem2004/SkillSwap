
const mongoose = require("mongoose");

const likeSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// One user can like another user's profile only once
likeSchema.index(
  { sender: 1, receiver: 1 },
  { unique: true }
);

module.exports = mongoose.model("Like", likeSchema);

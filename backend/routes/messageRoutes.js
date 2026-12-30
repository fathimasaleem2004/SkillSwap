
const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const voiceUpload = require("../middleware/voiceUpload");

const {
  sendMessage,
  sendVoiceMessage,
  getConversation,
  markAsRead,
  getInbox,
} = require("../controllers/messageController");

// Send text message
router.post("/", auth, sendMessage);

// Send voice message
router.post(
  "/voice",
  auth,
  voiceUpload.single("audio"),
  sendVoiceMessage
);

// Get inbox with latest messages and unread counts
router.get("/inbox", auth, getInbox);

// Get conversation with a user
router.get("/:userId", auth, getConversation);

// Mark a message as read
router.put("/:id/read", auth, markAsRead);

module.exports = router;

const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");

const {
  sendRequest,
  acceptRequest,
  rejectRequest,
  getPendingRequests,
  getMyConnections,
} = require("../controllers/connectionController");

// Send Connection Request
router.post("/:receiverId", auth, sendRequest);

// Get Pending Requests
router.get("/pending", auth, getPendingRequests);

// Get My Connections
router.get("/my-connections", auth, getMyConnections);

// Accept Connection Request
router.put("/:id/accept", auth, acceptRequest);

// Reject Connection Request
router.put("/:id/reject", auth, rejectRequest);

module.exports = router;
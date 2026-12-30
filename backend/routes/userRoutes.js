const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const upload = require("../middleware/upload");

const {
  getUsers,
  updateProfile,
  getProfile,
  uploadProfilePhoto,
} = require("../controllers/userController");

// Public
router.get("/", getUsers);

// Protected
router.get("/profile", authMiddleware, getProfile);

router.put("/profile", authMiddleware, updateProfile);

// Upload Profile Photo
router.post(
  "/profile/photo",
  authMiddleware,
  upload.single("profilePic"),
  uploadProfilePhoto
);

module.exports = router;
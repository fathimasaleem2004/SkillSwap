const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");

const {
  likeUser,
  unlikeUser,
  getLikeCount,
  getMyLikes,
  checkLike,
} = require("../controllers/likeController");

router.post("/:receiverId", auth, likeUser);

router.delete("/:receiverId", auth, unlikeUser);

router.get("/count/:userId", getLikeCount);

router.get("/my-likes", auth, getMyLikes);

router.get("/check/:userId", auth, checkLike);

module.exports = router;
const router = require("express").Router();
const {
  getPosts, getPostById, createPost, updatePost, deletePost, toggleLike,
} = require("../controllers/postController");
const { addComment, getComments } = require("../controllers/commentController");
const { protect, optionalAuth } = require("../middleware/auth");
const upload = require("../middleware/upload");

router.route("/")
  .get(optionalAuth, getPosts)
  .post(protect, upload.single("image"), createPost);

router.route("/:id")
  .get(optionalAuth, getPostById)
  .put(protect, upload.single("image"), updatePost)
  .delete(protect, deletePost);

router.post("/:id/like", protect, toggleLike);

router.route("/:postId/comments")
  .get(getComments)
  .post(protect, addComment);

module.exports = router;
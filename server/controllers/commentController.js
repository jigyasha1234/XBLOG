const Comment = require("../models/Comment");
const Post = require("../models/Post");
const asyncHandler = require("../utils/asyncHandler");

// POST /api/posts/:postId/comments
exports.addComment = asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text || !text.trim()) {
    res.status(400);
    throw new Error("Comment text is required");
  }
  const post = await Post.findById(req.params.postId);
  if (!post) {
    res.status(404);
    throw new Error("Post not found");
  }
  const comment = await Comment.create({
    post: post._id,
    author: req.user._id,
    text,
  });
  await comment.populate("author", "name avatar");
  res.status(201).json({ success: true, comment });
});

// GET /api/posts/:postId/comments
exports.getComments = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.postId);
  if (!post) {
    res.status(404);
    throw new Error("Post not found");
  }
  const comments = await Comment.find({ post: req.params.postId })
    .populate("author", "name avatar")
    .sort({ createdAt: -1 });
  res.json({ success: true, count: comments.length, comments });
});

// DELETE /api/comments/:id  (author or admin)
exports.deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    res.status(404);
    throw new Error("Comment not found");
  }
  const isOwner = comment.author.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Not allowed to delete this comment");
  }
  await comment.deleteOne();
  res.json({ success: true, message: "Comment deleted" });
});
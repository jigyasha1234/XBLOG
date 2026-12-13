const Post = require("../models/Post");
const Comment = require("../models/Comment");
const asyncHandler = require("../utils/asyncHandler");
const uploadImage = require("../utils/uploadImage");

const parseTags = (tags) => {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags.map((t) => t.trim()).filter(Boolean);
  try {
    const parsed = JSON.parse(tags);
    if (Array.isArray(parsed)) return parsed.map((t) => String(t).trim()).filter(Boolean);
  } catch (e) {}
  return String(tags).split(",").map((t) => t.trim()).filter(Boolean);
};

const format = (post, userId) => {
  const obj = post.toObject();
  obj.likesCount = obj.likes.length;
  obj.likedByCurrentUser = userId
    ? obj.likes.some((id) => id.toString() === userId.toString())
    : false;
  return obj;
};

const canModify = (post, user) =>
  user.role === "admin" || post.author.toString() === user._id.toString();

// GET /api/posts?search=&tag=&author=
exports.getPosts = asyncHandler(async (req, res) => {
  const { search, tag, author } = req.query;
  const filter = {};

  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: regex }, { content: regex }];
  }
  if (tag) {
    const tagList = tag.split(",").map((t) => t.trim()).filter(Boolean);
    if (tagList.length) filter.tags = { $in: tagList };
  }
  if (author) filter.author = author;

  const posts = await Post.find(filter)
    .populate("author", "name avatar")
    .sort({ createdAt: -1 });

  const counts = await Comment.aggregate([
    { $match: { post: { $in: posts.map((p) => p._id) } } },
    { $group: { _id: "$post", count: { $sum: 1 } } },
  ]);
  const countMap = {};
  counts.forEach((c) => (countMap[c._id.toString()] = c.count));

  res.json({
    success: true,
    count: posts.length,
    posts: posts.map((p) => ({
      ...format(p, req.user?._id),
      commentsCount: countMap[p._id.toString()] || 0,
    })),
  });
});

// GET /api/posts/:id
exports.getPostById = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).populate("author", "name avatar");
  if (!post) {
    res.status(404);
    throw new Error("Post not found");
  }
  res.json({ success: true, post: format(post, req.user?._id) });
});

// POST /api/posts  (multipart: title, content, tags, image)
exports.createPost = asyncHandler(async (req, res) => {
  const { title, content, tags } = req.body;
  if (!title || !content) {
    res.status(400);
    throw new Error("Title and content are required");
  }
  let image = "";
  if (req.file) image = await uploadImage(req.file.buffer, "xblogapp/posts");

  const post = await Post.create({
    title,
    content,
    image,
    tags: parseTags(tags),
    author: req.user._id,
  });
  await post.populate("author", "name avatar");
  res.status(201).json({ success: true, post: format(post, req.user._id) });
});

// PUT /api/posts/:id  (owner or admin)
exports.updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error("Post not found");
  }
  if (!canModify(post, req.user)) {
    res.status(403);
    throw new Error("Not allowed to update this post");
  }

  const { title, content, tags } = req.body;
  if (title !== undefined) post.title = title;
  if (content !== undefined) post.content = content;
  if (tags !== undefined) post.tags = parseTags(tags);
  if (req.file) post.image = await uploadImage(req.file.buffer, "xblogapp/posts");

  await post.save();
  await post.populate("author", "name avatar");
  res.json({ success: true, post: format(post, req.user._id) });
});

// DELETE /api/posts/:id  (owner or admin)
exports.deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error("Post not found");
  }
  if (!canModify(post, req.user)) {
    res.status(403);
    throw new Error("Not allowed to delete this post");
  }
  await Comment.deleteMany({ post: post._id });
  await post.deleteOne();
  res.json({ success: true, message: "Post deleted" });
});

// POST /api/posts/:id/like  (toggle)
exports.toggleLike = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error("Post not found");
  }
  const uid = req.user._id.toString();
  const index = post.likes.findIndex((id) => id.toString() === uid);
  if (index === -1) post.likes.push(req.user._id);
  else post.likes.splice(index, 1);
  await post.save();

  res.json({
    success: true,
    likesCount: post.likes.length,
    likedByCurrentUser: index === -1,
    likes: post.likes,
  });
});
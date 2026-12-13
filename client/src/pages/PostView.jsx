import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function PostView() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");

  useEffect(() => {
    api.get(`/posts/${id}`).then((res) => setPost(res.data.post)).catch(() => navigate("/"));
    api.get(`/posts/${id}/comments`).then((res) => setComments(res.data.comments));
  }, [id, navigate]);

  const toggleLike = async () => {
    if (!user) return navigate("/login");
    const { data } = await api.post(`/posts/${id}/like`);
    setPost({ ...post, likesCount: data.likesCount, likedByCurrentUser: data.likedByCurrentUser });
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!user) return navigate("/login");
    if (!text.trim()) return;
    const { data } = await api.post(`/posts/${id}/comments`, { text });
    setComments([data.comment, ...comments]);
    setText("");
  };

  if (!post) return null;

  return (
    <div className="container">
      <div className="panel medium">
        <h2 className="purple">{post.title}</h2>
        {post.image && <img src={post.image} alt={post.title} className="post-image" />}
        <p>{post.content}</p>

        <div className="tags">
          {post.tags.map((t, i) => (
            <span className="tag" key={i}>#{t}</span>
          ))}
        </div>

        <button
          type="submit"
          className={`like-btn ${post.likedByCurrentUser ? "liked" : ""}`}
          onClick={toggleLike}
        >
          {post.likedByCurrentUser ? "Unlike" : "Like"} ({post.likesCount})
        </button>

        <hr />
        <h3>Comments ({comments.length})</h3>
        {comments.length === 0 ? (
          <p className="muted">No comments yet.</p>
        ) : (
          comments.map((c) => (
            <div className="comment" key={c._id}>
              <span className="purple bold">{c.author?.name}</span>{" "}
              <small>{new Date(c.createdAt).toLocaleString()}</small>
              <div>{c.text}</div>
            </div>
          ))
        )}

        <form className="comment-form" onSubmit={addComment}>
          <input
            type="text"
            name="comment"
            placeholder="Add a comment..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" className="btn-green">Add Comment</button>
        </form>
      </div>
    </div>
  );
}
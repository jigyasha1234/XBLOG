import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/posts", { params: { author: user._id } }).then((res) => setPosts(res.data.posts));
  }, [user._id]);

  const handleDelete = async (id) => {
    await api.delete(`/posts/${id}`);
    setPosts(posts.filter((p) => p._id !== id));
  };

  return (
    <div className="container">
      <div className="row-between">
        <h1 className="page-title">My Posts</h1>
        <button type="submit" className="btn" onClick={() => navigate("/create-post")}>+ Create Post</button>
      </div>

      {posts.length === 0 ? (
        <p className="muted">You have no posts yet.</p>
      ) : (
        <div className="grid">
          {posts.map((post) => (
            <div className="card" key={post._id}>
              {post.image && <img src={post.image} alt={post.title} />}
              <div className="card-body">
                <h3 className="card-title">{post.title}</h3>
                <p className="muted">❤️ {post.likesCount} | 💬 {post.commentsCount}</p>
                <div className="actions">
                  <button type="submit" className="btn-outline blue" onClick={() => navigate(`/posts/${post._id}`)}>View</button>
                  <button type="submit" className="btn-outline grey" onClick={() => navigate(`/edit-post/${post._id}`)}>Edit</button>
                  <button type="submit" className="btn-outline red" onClick={() => handleDelete(post._id)}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
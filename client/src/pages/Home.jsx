import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState("");
  const [tags, setTags] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      api
        .get("/posts", { params: { search, tag: tags } })
        .then((res) => setPosts(res.data.posts))
        .catch(() => setPosts([]));
    }, 300);
    return () => clearTimeout(timer);
  }, [search, tags]);

  return (
    <div className="container home-container">
      <h1 className="page-title">Explore Posts</h1>
      <div className="filters">
        <input
          type="text"
          name="search"
          placeholder="Search by keyword..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          type="text"
          name="tags"
          placeholder="Filter by tags (comma-separated)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />
      </div>
    <div className="posts-scroll">
      {posts.length === 0 ? (
        <p className="muted">No posts found.</p>
      ) : (
        <div className="grid">
          {posts.map((post) => (
            <div className="card" key={post._id}>
              <div className="card-top">
                <strong>{post.author?.name}</strong>
                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
              </div>
              {post.image && <img src={post.image} alt={post.title} />}
              <div className="card-body">
                <Link to={`/posts/${post._id}`} className="post-title">{post.title}</Link>
                <p className="muted">{post.content.slice(0, 100)}...</p>
                <div className="card-footer">
                  <button type="submit" className="btn" onClick={() => navigate(`/posts/${post._id}`)}>
                    Read More
                  </button>
                  <div className="stats">
                    <span>❤️ {post.likesCount}</span>
                    <span className="cyan">💬 {post.commentsCount}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
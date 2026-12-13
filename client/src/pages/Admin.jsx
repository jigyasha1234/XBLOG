import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Admin() {
  const [posts, setPosts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/posts").then((res) => setPosts(res.data.posts));
  }, []);

  const handleDelete = async (id) => {
    await api.delete(`/posts/${id}`);
    setPosts(posts.filter((p) => p._id !== id));
  };

  return (
    <div className="container">
      <div className="panel">
        <h2 className="purple">Admin Panel – All Posts</h2>
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Likes</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post._id}>
                <td>{post.title}</td>
                <td>{post.author?.name}</td>
                <td>{post.likesCount}</td>
                <td>{new Date(post.createdAt).toLocaleDateString()}</td>
                <td>
                  <button type="submit" className="btn-outline cyan-btn" onClick={() => navigate(`/posts/${post._id}`)}>View</button>{" "}
                  <button type="submit" className="btn-outline red" onClick={() => handleDelete(post._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
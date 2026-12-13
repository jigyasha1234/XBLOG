import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function CreatePost() {
  const [form, setForm] = useState({ title: "", content: "", tags: "" });
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("content", form.content);
      fd.append("tags", form.tags);
      if (image) fd.append("image", image);
      await api.post("/posts", fd);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create post");
    }
  };

  return (
    <div className="container">
      <div className="panel">
        <h2 className="purple">Create Post</h2>
        <form onSubmit={handleSubmit}>
          <label htmlFor="title">Title</label>
          <input id="title" type="text" name="title" value={form.title} onChange={handleChange} required />

          <label htmlFor="content">Content</label>
          <textarea id="content" name="content" rows="5" value={form.content} onChange={handleChange} required />

          <label htmlFor="tags">Tags (comma-separated)</label>
          <input id="tags" type="text" name="tags" value={form.tags} onChange={handleChange} />

          <label htmlFor="image">Image</label>
          <input id="image" type="file" name="image" accept="image/*" onChange={(e) => setImage(e.target.files[0])} />

          {error && <p className="error">{error}</p>}
          <button type="submit" className="btn mt">Create Post</button>
        </form>
      </div>
    </div>
  );
}
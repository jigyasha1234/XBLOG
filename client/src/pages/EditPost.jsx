import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";

export default function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: "", content: "", tags: "" });
  const [currentImage, setCurrentImage] = useState("");
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/posts/${id}`)
      .then(({ data }) => {
        setForm({
          title: data.post.title,
          content: data.post.content,
          tags: data.post.tags.join(", "),
        });
        setCurrentImage(data.post.image);
      })
      .catch(() => navigate("/dashboard"));
  }, [id, navigate]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("content", form.content);
      fd.append("tags", form.tags);
      if (image) fd.append("image", image);
      await api.put(`/posts/${id}`, fd);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Could not update post");
    }
  };

  return (
    <div className="container">
      <div className="panel">
        <h2 className="purple">Edit Post</h2>
        <form onSubmit={handleSubmit}>
          <label htmlFor="title">Title</label>
          <input id="title" type="text" name="title" value={form.title} onChange={handleChange} required />

          <label htmlFor="content">Content</label>
          <textarea id="content" name="content" rows="6" value={form.content} onChange={handleChange} required />

          <label htmlFor="tags">Tags (comma-separated)</label>
          <input id="tags" type="text" name="tags" value={form.tags} onChange={handleChange} />

          {currentImage && (
            <>
              <label>Current Image</label>
              <img src={currentImage} alt="Current" className="thumb" />
            </>
          )}

          <label htmlFor="image">Upload New Image</label>
          <input id="image" type="file" name="image" accept="image/*" onChange={(e) => setImage(e.target.files[0])} />

          {error && <p className="error">{error}</p>}
          <button type="submit" className="btn mt">Update Post</button>
        </form>
      </div>
    </div>
  );
}
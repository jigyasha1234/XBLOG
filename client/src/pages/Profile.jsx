import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, avatar: user.avatar || "" });
  const [total, setTotal] = useState(0);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get("/posts", { params: { author: user._id } }).then((res) => setTotal(res.data.count));
  }, [user._id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put("/users/me", form);
      setUser(data.user);
      setMessage("Profile updated successfully");
    } catch (err) {
      setMessage(err.response?.data?.message || "Update failed");
    }
  };

  return (
    <div className="container">
      <div className="panel">
        <div className="center">
          {user.avatar ? (
            <img src={user.avatar} alt={user.name} className="avatar" />
          ) : (
            <div className="avatar avatar-placeholder">{user.name[0]}</div>
          )}
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <p><strong>Total Posts:</strong> {total}</p>
        </div>
        <hr />
        <form onSubmit={handleSubmit}>
          <label htmlFor="name">Name</label>
          <input id="name" type="text" name="name" value={form.name} onChange={handleChange} required />

          <label htmlFor="avatar">Avatar URL</label>
          <input id="avatar" type="text" name="avatar" value={form.avatar} onChange={handleChange} />

          {message && <p className="success">{message}</p>}

          <div className="right">
            <button type="submit" className="btn">Update Profile</button>
          </div>
        </form>
      </div>
    </div>
  );
}
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { getGoogleIdToken } from "../firebase";

export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [avatar, setAvatar] = useState(null);
  const [error, setError] = useState("");
  const { saveSession } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("email", form.email);
      fd.append("password", form.password);
      if (avatar) fd.append("avatar", avatar);
      const { data } = await api.post("/auth/register", fd);
      saveSession(data.token, data.user);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed");
    }
  };

  const handleGoogle = async () => {
    try {
      const idToken = await getGoogleIdToken();
      const { data } = await api.post("/auth/google", { idToken });
      saveSession(data.token, data.user);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Google signup failed");
    }
  };

  return (
    <div className="panel narrow">
      <h2 className="purple center">Sign Up</h2>
      <form onSubmit={handleSubmit}>
        <label htmlFor="name">Name</label>
        <input id="name" type="text" name="name" value={form.name} onChange={handleChange} required />

        <label htmlFor="email">Email</label>
        <input id="email" type="email" name="email" value={form.email} onChange={handleChange} required />

        <label htmlFor="password">Password</label>
        <input id="password" type="password" name="password" value={form.password} onChange={handleChange} required />

        <label htmlFor="avatar">Avatar (optional)</label>
        <input id="avatar" type="file" name="avatar" accept="image/*" onChange={(e) => setAvatar(e.target.files[0])} />

        {error && <p className="error">{error}</p>}

        <button type="submit" className="btn btn-block">Sign Up</button>
        <button
          type="submit"
          className="btn btn-block btn-google"
          onClick={(e) => {
            e.preventDefault();
            handleGoogle();
          }}
        >
          Sign Up with Google
        </button>
      </form>
    </div>
  );
}
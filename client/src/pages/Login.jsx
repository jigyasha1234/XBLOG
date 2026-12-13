import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { getGoogleIdToken } from "../firebase";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const { saveSession } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/auth/login", form);
      saveSession(data.token, data.user);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  const handleGoogle = async () => {
    try {
      const idToken = await getGoogleIdToken();
      const { data } = await api.post("/auth/google", { idToken });
      saveSession(data.token, data.user);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Google login failed");
    }
  };

  return (
    <div className="panel narrow">
      <h2 className="purple center">Login</h2>
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" name="email" placeholder="Enter email" value={form.email} onChange={handleChange} required />

        <label htmlFor="password">Password</label>
        <input id="password" type="password" name="password" placeholder="Enter password" value={form.password} onChange={handleChange} required />

        {error && <p className="error">{error}</p>}

        <button type="submit" className="btn btn-block">Login</button>
        <button
          type="submit"
          className="btn btn-block btn-google"
          onClick={(e) => {
            e.preventDefault(); // stops this button from submitting the form
            handleGoogle();
          }}
        >
          Login with Google
        </button>
      </form>
    </div>
  );
}
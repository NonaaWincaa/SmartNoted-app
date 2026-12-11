import React, { useState } from "react";
import "../styles/mainlogin.css";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/login", { email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate(res.data.user?.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Email atau password salah.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-card">
          <div className="auth-header">
              <Link to="/" className="auth-logo">
                  <i className="ri-book-open-fill"></i> Smart Noted
              </Link>
              <h2>Selamat Datang</h2>
              <p>Masuk ke akun Anda untuk melanjutkan</p>
          </div>

          {error && (
            <div style={{ background: "#fee2e2", color: "#b91c1c", padding: "0.75rem", borderRadius: "0.5rem", marginBottom: "1rem", fontSize: "0.85rem" }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
              <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <div className="input-wrapper">
                      <i className="ri-mail-line"></i>
                      <input type="email" id="email" placeholder="nama@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  </div>
              </div>

              <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <div className="input-wrapper">
                      <i className="ri-lock-line"></i>
                      <input type="password" id="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
                  </div>
              </div>

              <div className="auth-utils">
                  <label className="remember-me">
                      <input type="checkbox" /> Ingat saya
                  </label>
                  <a href="#" className="forgot-pw">Lupa password?</a>
              </div>

              <button type="submit" className="btn-submit" disabled={loading}>
                {loading ? "Memproses..." : "Masuk"}
              </button>
          </form>

          <div className="divider">
              <span>atau</span>
          </div>

          <div className="social-login">
              <button className="btn-social">
                  <i className="ri-google-fill"></i> Google
              </button>
          </div>

          <p className="auth-footer">
              Belum punya akun? <Link to="/register">Daftar</Link>
          </p>
      </div>
    </div>
  );
};

export default Login;

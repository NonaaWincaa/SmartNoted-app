import React, { useState } from "react";
import "../styles/mainregister.css";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const Register = () => {
  const [name, setName] = useState("");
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
      const res = await api.post("/register", {
        name,
        email,
        password,
        password_confirmation: password,
      });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registrasi gagal. Periksa kembali data Anda.");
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
              <h2>Buat Akun</h2>
              <p>Daftar untuk mulai mencatat dengan cerdas</p>
          </div>

          {error && (
            <div style={{ background: "#fee2e2", color: "#b91c1c", padding: "0.75rem", borderRadius: "0.5rem", marginBottom: "1rem", fontSize: "0.85rem" }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
              <div className="form-group">
                  <label htmlFor="fullname">Nama Lengkap</label>
                  <div className="input-wrapper">
                      <i className="ri-user-3-line"></i>
                      <input type="text" id="fullname" placeholder="Nama lengkap Anda" value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
              </div>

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
                      <input type="password" id="password" placeholder="Minimal 8 karakter" value={password} onChange={(e) => setPassword(e.target.value)} required />
                  </div>
              </div>

              <button type="submit" className="btn-submit" disabled={loading}>
                {loading ? "Memproses..." : "Daftar Akun"}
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
              Sudah punya akun? <Link to="/login">Masuk</Link>
          </p>
      </div>
    </div>
  );
};

export default Register;

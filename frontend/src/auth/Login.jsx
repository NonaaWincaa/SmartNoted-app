import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { getErrorMessage } from "../services/errors";
import { AuthFormSection, Field, PasswordInput, FormAlert, SubmitButton } from "./AuthShell";
import styles from "./Auth.module.css";

const Login = ({ onSwitchMode, onClose, firstInputRef }) => {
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
      setError(getErrorMessage(err, "Email atau password salah."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFormSection
      title="Masuk ke akunmu"
      subtitle="Lanjutkan catatan, tugas, dan ruang kolaborasi."
      switchText="Belum punya akun?"
      switchLabel="Daftar"
      onSwitchMode={onSwitchMode || (() => navigate("/?auth=register"))}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit}>
        <FormAlert message={error} />

        <Field id="email" label="Email">
          <input
            ref={firstInputRef}
            id="email"
            type="email"
            className={styles.input}
            placeholder="nama@email.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>

        <Field id="password" label="Password">
          <PasswordInput
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password"
            autoComplete="current-password"
          />
        </Field>

        <SubmitButton loading={loading}>Masuk</SubmitButton>
      </form>
    </AuthFormSection>
  );
};

export default Login;

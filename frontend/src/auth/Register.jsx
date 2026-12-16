import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { getErrorMessage, getFieldErrors } from "../services/errors";
import { AuthFormSection, Field, PasswordInput, FormAlert, SubmitButton } from "./AuthShell";
import styles from "./Auth.module.css";

const Register = ({ onSwitchMode, onClose, firstInputRef }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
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
      const perField = getFieldErrors(err);
      if (Object.keys(perField).length > 0) {
        setFieldErrors(perField);
      } else {
        setError(getErrorMessage(err, "Pendaftaran gagal. Periksa kembali datamu."));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFormSection
      title="Buat akun baru"
      subtitle="Mulai dengan nama, email, dan password."
      switchText="Sudah punya akun?"
      switchLabel="Masuk"
      onSwitchMode={onSwitchMode || (() => navigate("/?auth=login"))}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit}>
        <FormAlert message={error} />

        <Field id="fullname" label="Nama lengkap" error={fieldErrors.name}>
          <input
            ref={firstInputRef}
            id="fullname"
            type="text"
            className={`${styles.input} ${fieldErrors.name ? styles.inputError : ""}`}
            placeholder="Nama lengkap"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </Field>

        <Field id="email" label="Email" error={fieldErrors.email}>
          <input
            id="email"
            type="email"
            className={`${styles.input} ${fieldErrors.email ? styles.inputError : ""}`}
            placeholder="nama@email.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>

        <Field
          id="password"
          label="Password"
          error={fieldErrors.password}
          hint="Minimal 8 karakter."
        >
          <PasswordInput
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Buat password"
            autoComplete="new-password"
            error={fieldErrors.password}
          />
        </Field>

        <SubmitButton loading={loading}>Buat akun</SubmitButton>
      </form>
    </AuthFormSection>
  );
};

export default Register;

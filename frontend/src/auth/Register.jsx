import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { getErrorMessage, getFieldErrors } from "../services/errors";
import { useToast } from "../components/Toast";
import { AuthFormSection, Field, PasswordInput, FormAlert, SubmitButton } from "./AuthShell";
import styles from "./Auth.module.css";

const Register = ({ onSwitchMode, onClose, firstInputRef }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const handlePasswordChange = (e) => {
    const nextPassword = e.target.value;
    setPassword(nextPassword);
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.password;
      if (passwordConfirmation.length > 0) {
        if (nextPassword !== passwordConfirmation) {
          next.password_confirmation = "Konfirmasi password tidak cocok.";
        } else {
          delete next.password_confirmation;
        }
      }
      return next;
    });
  };

  const handlePasswordConfirmationChange = (e) => {
    const nextConfirmation = e.target.value;
    setPasswordConfirmation(nextConfirmation);
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (nextConfirmation.length > 0 && nextConfirmation !== password) {
        next.password_confirmation = "Konfirmasi password tidak cocok.";
      } else {
        delete next.password_confirmation;
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const clientErrors = {};
    if (!passwordConfirmation) {
      clientErrors.password_confirmation = "Konfirmasi password wajib diisi.";
    } else if (passwordConfirmation !== password) {
      clientErrors.password_confirmation = "Konfirmasi password tidak cocok.";
    }

    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});
    setLoading(true);
    try {
      const res = await api.post("/register", {
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });

      // Pastikan tidak ada sesi/token lama yang tersisa sebelum user login manual.
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("sn-auth-logout"));

      const successMessage =
        res.data?.message || "Akun berhasil dibuat, silakan masuk.";
      toast.success(successMessage);
      navigate("/?auth=login", {
        replace: true,
        state: {
          registerSuccess: successMessage,
          registeredEmail: email,
        },
      });
    } catch (err) {
      const rawErrors = err?.response?.data?.errors;
      const perField = getFieldErrors(err);

      if (rawErrors && typeof rawErrors === "object") {
        const passwordMessages = Array.isArray(rawErrors.password)
          ? rawErrors.password
          : rawErrors.password
            ? [String(rawErrors.password)]
            : [];
        const confirmMismatchMsg = passwordMessages.find((msg) =>
          String(msg).toLowerCase().includes("konfirmasi password")
        );

        if (confirmMismatchMsg && !perField.password_confirmation) {
          perField.password_confirmation = confirmMismatchMsg;
          const otherPasswordErrors = passwordMessages.filter(
            (msg) => msg !== confirmMismatchMsg
          );
          if (otherPasswordErrors.length > 0) {
            perField.password = otherPasswordErrors[0];
          } else {
            delete perField.password;
          }
        }
      }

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
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) {
                setFieldErrors((prev) => ({ ...prev, name: "" }));
              }
            }}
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
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: "" }));
              }
            }}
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
            onChange={handlePasswordChange}
            placeholder="Buat password"
            autoComplete="new-password"
            error={fieldErrors.password}
            visible={showPassword}
            onToggleVisible={() => setShowPassword((prev) => !prev)}
          />
        </Field>

        <Field
          id="password_confirmation"
          label="Konfirmasi password"
          error={fieldErrors.password_confirmation}
        >
          <PasswordInput
            id="password_confirmation"
            value={passwordConfirmation}
            onChange={handlePasswordConfirmationChange}
            placeholder="Ulangi password"
            autoComplete="new-password"
            error={fieldErrors.password_confirmation}
            visible={showConfirmPassword}
            onToggleVisible={() => setShowConfirmPassword((prev) => !prev)}
          />
        </Field>

        <SubmitButton loading={loading}>Buat akun</SubmitButton>
      </form>
    </AuthFormSection>
  );
};

export default Register;

import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";
import { getErrorMessage } from "../services/errors";
import useLang from "../hooks/useLang";
import { AUTH_TRANSLATIONS } from "./authTranslations";
import { AuthFormSection, Field, PasswordInput, FormAlert, SubmitButton } from "./AuthShell";
import styles from "./Auth.module.css";

const Login = ({ onSwitchMode, onClose, firstInputRef }) => {
  const lang = useLang();
  const t = AUTH_TRANSLATIONS[lang] || AUTH_TRANSLATIONS.id;
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(() => location.state?.registeredEmail || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState(
    () => location.state?.registerSuccess || ""
  );
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    setLoading(true);
    try {
      const res = await api.post("/login", { email, password });
      const token = res.data?.token;
      const user = res.data?.user;

      if (!token || !user || typeof user !== "object") {
        setError(t.loginInvalidResponse);
        return;
      }

      const normalizedUser = { ...user, role: user.role || "user" };
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(normalizedUser));
      navigate(normalizedUser.role === "admin" ? "/admin" : "/dashboard", {
        replace: true,
      });
    } catch (err) {
      setError(getErrorMessage(err, t.loginErrorFallback));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFormSection
      title={t.loginTitle}
      subtitle={t.loginSubtitle}
      switchText={t.loginSwitchText}
      switchLabel={t.loginSwitchLabel}
      onSwitchMode={onSwitchMode || (() => navigate("/?auth=register"))}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit}>
        <FormAlert variant="success" message={successMessage} />
        <FormAlert message={error} />

        <Field id="email" label={t.emailLabel} icon="ri-mail-line">
          <input
            ref={firstInputRef}
            id="email"
            type="email"
            className={styles.input}
            placeholder={t.emailPlaceholder}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>

        <Field id="password" label={t.passwordLabel} icon="ri-lock-2-line">
          <PasswordInput
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.loginPasswordPlaceholder}
            autoComplete="current-password"
          />
        </Field>

        <SubmitButton loading={loading}>{t.loginSubmit}</SubmitButton>
      </form>
    </AuthFormSection>
  );
};

export default Login;

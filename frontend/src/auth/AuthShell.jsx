import { cloneElement, isValidElement, useCallback, useEffect, useRef, useState } from "react";
import Noti from "../components/Noti";
import useLang from "../hooks/useLang";
import { AUTH_TRANSLATIONS } from "./authTranslations";
import styles from "./Auth.module.css";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not(:disabled)",
  "input:not(:disabled)",
  "select:not(:disabled)",
  "textarea:not(:disabled)",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

const EXIT_DURATION_MS = 180;
const SWITCH_OUT_DURATION_MS = 120;
const REDUCED_DURATION_MS = 120;

const hasInitialAuthQuery = () => {
  if (typeof window === "undefined") return false;
  const auth = new URLSearchParams(window.location.search).get("auth");
  return auth === "login" || auth === "register";
};

let skipEnterOnInitialUrl = hasInitialAuthQuery();

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export const AuthDrawer = ({ mode, onClose, firstInputRef, children }) => {
  const lang = useLang();
  const t = AUTH_TRANSLATIONS[lang] || AUTH_TRANSLATIONS.id;
  const panelRef = useRef(null);
  const closeTimerRef = useRef(null);
  const switchTimerRef = useRef(null);
  const isClosingRef = useRef(false);
  const latestModeRef = useRef(mode);
  const latestChildrenRef = useRef(children);

  latestModeRef.current = mode;
  latestChildrenRef.current = children;

  const [skipEnterAnimation] = useState(() => skipEnterOnInitialUrl);
  const [isClosing, setIsClosing] = useState(false);
  const [displayedMode, setDisplayedMode] = useState(mode);
  const [displayedChildren, setDisplayedChildren] = useState(children);
  const [contentPhase, setContentPhase] = useState(() =>
    skipEnterOnInitialUrl ? "idle" : "enter"
  );

  const clearTimers = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (switchTimerRef.current) {
      clearTimeout(switchTimerRef.current);
      switchTimerRef.current = null;
    }
  }, []);

  const finishClose = useCallback(() => {
    if (!isClosingRef.current) return;
    clearTimers();
    skipEnterOnInitialUrl = false;
    onClose?.();
  }, [clearTimers, onClose]);

  const requestClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    skipEnterOnInitialUrl = false;
    if (switchTimerRef.current) {
      clearTimeout(switchTimerRef.current);
      switchTimerRef.current = null;
    }
    setIsClosing(true);

    const exitDuration = prefersReducedMotion()
      ? REDUCED_DURATION_MS
      : EXIT_DURATION_MS;
    closeTimerRef.current = setTimeout(finishClose, exitDuration + 20);
  }, [finishClose]);

  useEffect(() => {
    if (isClosingRef.current) return;

    if (mode === displayedMode) {
      if (!switchTimerRef.current) {
        setDisplayedChildren(children);
      }
      return;
    }

    skipEnterOnInitialUrl = false;
    if (switchTimerRef.current) return;

    setContentPhase("switch-out");
    const switchOutDuration = prefersReducedMotion()
      ? REDUCED_DURATION_MS
      : SWITCH_OUT_DURATION_MS;

    switchTimerRef.current = setTimeout(() => {
      switchTimerRef.current = null;
      if (isClosingRef.current) return;
      setDisplayedMode(latestModeRef.current);
      setDisplayedChildren(latestChildrenRef.current);
      setContentPhase("switch-in");
    }, switchOutDuration);
  }, [mode, displayedMode, children]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      clearTimers();
      if (!hasInitialAuthQuery()) {
        skipEnterOnInitialUrl = false;
      }
    };
  }, [clearTimers]);

  useEffect(() => {
    if (isClosing) return;
    const frameId = requestAnimationFrame(() => {
      firstInputRef?.current?.focus();
    });
    return () => cancelAnimationFrame(frameId);
  }, [displayedMode, firstInputRef, isClosing]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        requestClose();
        return;
      }

      if (e.key !== "Tab" || !panelRef.current) return;

      const focusables = Array.from(
        panelRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);

      if (focusables.length === 0) return;

      const firstEl = focusables[0];
      const lastEl = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (
          document.activeElement === firstEl ||
          !panelRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          lastEl.focus();
        }
      } else if (
        document.activeElement === lastEl ||
        !panelRef.current.contains(document.activeElement)
      ) {
        e.preventDefault();
        firstEl.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [requestClose]);

  const handleDrawerAnimationEnd = (e) => {
    if (e.target !== e.currentTarget) return;
    if (isClosingRef.current) {
      finishClose();
    }
  };

  const backdropClassName = [
    styles.backdrop,
    isClosing
      ? styles.backdropExit
      : skipEnterAnimation
        ? ""
        : styles.backdropEnter,
  ]
    .filter(Boolean)
    .join(" ");

  const drawerClassName = [
    styles.drawer,
    isClosing
      ? styles.drawerExit
      : contentPhase === "enter" && !skipEnterAnimation
        ? styles.drawerEnter
        : "",
  ]
    .filter(Boolean)
    .join(" ");

  const bodyClassName = [
    styles.drawerBody,
    contentPhase === "switch-out"
      ? styles.drawerBodySwitchOut
      : contentPhase === "switch-in"
        ? styles.drawerBodySwitchIn
        : "",
  ]
    .filter(Boolean)
    .join(" ");

  const wrappedChildren = isValidElement(displayedChildren)
    ? cloneElement(displayedChildren, { onClose: requestClose })
    : displayedChildren;

  return (
    <div className={backdropClassName} onClick={requestClose}>
      <div
        ref={panelRef}
        className={drawerClassName}
        role="dialog"
        aria-modal="true"
        aria-label={displayedMode === "login" ? t.drawerLoginAria : t.drawerRegisterAria}
        onClick={(e) => e.stopPropagation()}
        onAnimationEnd={handleDrawerAnimationEnd}
      >
        <div key={displayedMode} className={bodyClassName}>
          {wrappedChildren}
        </div>
      </div>
    </div>
  );
};

export const AuthFormSection = ({
  title,
  subtitle,
  switchText,
  switchLabel,
  onSwitchMode,
  onClose,
  children,
}) => {
  const lang = useLang();
  const t = AUTH_TRANSLATIONS[lang] || AUTH_TRANSLATIONS.id;
  return (
  <div className={styles.drawerContent}>
    <div className={styles.drawerTop}>
      <div className={styles.drawerHeading}>
        <div className={styles.notiHeader}>
          <Noti size={72} expression="senang" />
        </div>
        <h2 className={styles.title}>{title}</h2>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>

      {onClose && (
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label={t.closePanel}
          title={t.closeTitle}
        >
          <i className="ri-close-line" aria-hidden="true"></i>
        </button>
      )}
    </div>

    {children}

    <div className={styles.switchRow}>
      <span className={styles.switchText}>{switchText}</span>{" "}
      <button
        type="button"
        className={styles.switchBtn}
        onClick={onSwitchMode}
      >
        {switchLabel}
      </button>
    </div>
  </div>
  );
};

export const Field = ({ id, label, error, hint, icon, children }) => (
  <div className={`${styles.field} ${error ? styles.shake : ""}`}>
    <label htmlFor={id} className={styles.label}>
      {label}
    </label>
    <div className={styles.control}>
      {icon && <i className={`${icon} ${styles.fieldIcon}`} aria-hidden="true"></i>}
      <div className={icon ? styles.withIcon : ""}>{children}</div>
    </div>
    {error ? (
      <p className={styles.fieldError} id={`${id}-error`}>
        {error}
      </p>
    ) : hint ? (
      <p className={styles.hint}>{hint}</p>
    ) : null}
  </div>
);

export const PasswordInput = ({
  id,
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  visible: controlledVisible,
  onToggleVisible,
}) => {
  const lang = useLang();
  const t = AUTH_TRANSLATIONS[lang] || AUTH_TRANSLATIONS.id;
  const [internalVisible, setInternalVisible] = useState(false);
  const isControlled = typeof controlledVisible === "boolean";
  const visible = isControlled ? controlledVisible : internalVisible;

  const handleToggle = () => {
    if (onToggleVisible) {
      onToggleVisible();
    } else if (!isControlled) {
      setInternalVisible((v) => !v);
    }
  };

  return (
    <>
      <input
        id={id}
        type={visible ? "text" : "password"}
        className={`${styles.input} ${styles.inputWithToggle} ${
          error ? styles.inputError : ""
        }`}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        required
      />
      <button
        type="button"
        className={styles.toggle}
        onClick={handleToggle}
        aria-label={visible ? t.hidePassword : t.showPassword}
      >
        <i
          className={visible ? "ri-eye-off-line" : "ri-eye-line"}
          aria-hidden="true"
        ></i>
      </button>
    </>
  );
};

export const FormAlert = ({ message, variant = "error" }) => {
  if (!message) return null;
  const isSuccess = variant === "success";
  return (
    <div
      className={`${styles.alert} ${isSuccess ? styles.alertSuccess : ""} ${!isSuccess ? styles.shake : ""}`}
      role={isSuccess ? "status" : "alert"}
    >
      <i
        className={isSuccess ? "ri-checkbox-circle-line" : "ri-error-warning-line"}
        aria-hidden="true"
      ></i>
      <span>{message}</span>
    </div>
  );
};

export const SubmitButton = ({
  loading,
  children,
  loadingText,
}) => {
  const lang = useLang();
  const t = AUTH_TRANSLATIONS[lang] || AUTH_TRANSLATIONS.id;
  return (
  <button type="submit" className={styles.submit} disabled={loading}>
    <span className={styles.submitContent}>
      {loading ? (
        <>
          <i className="ri-loader-4-line spinner" aria-hidden="true"></i>
          {loadingText || t.processing}
        </>
      ) : (
        children
      )}
    </span>
  </button>
  );
};

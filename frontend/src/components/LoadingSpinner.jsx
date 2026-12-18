import React from "react";
import useLang from "../hooks/useLang";

function LoadingSpinner({ text, fullPage = false }) {
  const lang = useLang();
  const resolvedText = text !== undefined ? text : lang === "en" ? "Loading..." : "Memuat...";
  return (
    <div className={fullPage ? "ds-loading-fullpage" : "ds-loading-inline"} role="status" aria-live="polite">
      <div className="ds-spinner" aria-hidden="true" />
      {resolvedText && <span className="ds-loading-text">{resolvedText}</span>}
    </div>
  );
}

export default LoadingSpinner;

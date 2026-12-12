import React from "react";

function LoadingSpinner({ text = "Memuat...", fullPage = false }) {
  return (
    <div className={fullPage ? "ds-loading-fullpage" : "ds-loading-inline"} role="status" aria-live="polite">
      <div className="ds-spinner" aria-hidden="true" />
      {text && <span className="ds-loading-text">{text}</span>}
    </div>
  );
}

export default LoadingSpinner;

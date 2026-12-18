import React from "react";
import { getInitialLang } from "../services/api";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const isEn = getInitialLang() === "en";
      return (
        <div className="ds-error-boundary" role="alert">
          <div className="ds-error-card">
            <div className="ds-error-icon" aria-hidden="true">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h2>{isEn ? "Something Went Wrong" : "Terjadi Kesalahan"}</h2>
            <p>{isEn ? "Sorry, an unexpected error occurred in this component." : "Maaf, komponen mengalami error yang tidak terduga."}</p>
            <button type="button" className="ds-btn ds-btn-primary" onClick={this.handleReload}>
              {isEn ? "Reload Page" : "Muat Ulang Halaman"}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

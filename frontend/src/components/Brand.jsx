import { Link } from "react-router-dom";

const Brand = ({ to = "/" }) => (
  <Link
    to={to}
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: "10px",
      textDecoration: "none",
      color: "var(--sn-ink, #0f2557)",
      fontFamily: 'var(--sn-font-display, "Schibsted Grotesk", sans-serif)',
      fontWeight: 800,
      fontSize: "1.125rem",
      letterSpacing: "-0.02em",
    }}
  >
    <span
      aria-hidden="true"
      style={{
        width: "32px",
        height: "32px",
        borderRadius: "8px",
        background: "var(--sn-blue, #1d4ed8)",
        display: "inline-flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "flex-start",
        gap: "4px",
        padding: "0 7px",
        boxSizing: "border-box",
        flexShrink: 0,
      }}
    >
      <span style={{ width: "100%", height: "2px", borderRadius: "2px", background: "#ffffff" }} />
      <span style={{ width: "75%", height: "2px", borderRadius: "2px", background: "#ffffff" }} />
      <span style={{ width: "55%", height: "2px", borderRadius: "2px", background: "#ffffff" }} />
    </span>
    <span>Smart Noted</span>
  </Link>
);

export default Brand;
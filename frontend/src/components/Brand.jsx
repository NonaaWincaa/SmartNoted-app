import { Link } from "react-router-dom";

const Brand = ({ to = "/", tone = "light", className = "", onClick }) => {
  const isDark = tone === "dark";
  const textColor = isDark ? "#ffffff" : "var(--sn-navy, #14246b)";
  const markBg = isDark ? "transparent" : "var(--sn-blue, #1d4ed8)";
  const markBorder = isDark ? "2px solid #ffffff" : "none";
  const markPadding = isDark ? "0 5px" : "0 7px";
  const lineBg = "#ffffff";

  return (
    <Link
      to={to}
      className={className}
      onClick={onClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "10px",
        textDecoration: "none",
        color: textColor,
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
          background: markBg,
          border: markBorder,
          display: "inline-flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
          gap: "4px",
          padding: markPadding,
          boxSizing: "border-box",
          flexShrink: 0,
        }}
      >
        <span style={{ width: "100%", height: "2px", borderRadius: "2px", background: lineBg }} />
        <span style={{ width: "75%", height: "2px", borderRadius: "2px", background: lineBg }} />
        <span style={{ width: "55%", height: "2px", borderRadius: "2px", background: lineBg }} />
      </span>
      <span>Smart Noted</span>
    </Link>
  );
};

export default Brand;

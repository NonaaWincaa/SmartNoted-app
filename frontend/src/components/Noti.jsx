import { useEffect, useRef, useState } from "react";
import { getInitialLang } from "../services/api";
import styles from "./Noti.module.css";

const ARIA_LABELS = {
  id: {
    senang: "Maskot Noti tersenyum senang",
    semangat: "Maskot Noti penuh semangat",
    bingung: "Maskot Noti terlihat bingung",
    tidur: "Maskot Noti sedang tidur",
  },
  en: {
    senang: "Noti mascot smiling happily",
    semangat: "Noti mascot feeling excited",
    bingung: "Noti mascot looking confused",
    tidur: "Noti mascot sleeping",
  },
};

/**
 * Noti Mascot - Karakter mahasiswa Smart Noted.
 * Expressions: 'senang', 'semangat', 'bingung', 'tidur'
 */
const Noti = ({
  expression = "senang",
  size = 120,
  className = "",
  decorative = false,
}) => {
  const [lang, setLang] = useState(getInitialLang);
  const [bouncing, setBouncing] = useState(false);
  const [canInteract, setCanInteract] = useState(true);
  const wrapRef = useRef(null);
  const bounceTimerRef = useRef(null);
  const rafRef = useRef(null);

  const showHands = size >= 64;
  const isSleep = expression === "tidur";
  const isExcited = expression === "semangat";
  const isConfused = expression === "bingung";
  const isHappy = !isSleep && !isExcited && !isConfused;

  const ariaLabel =
    (ARIA_LABELS[lang] || ARIA_LABELS.id)[expression] ||
    (ARIA_LABELS[lang] || ARIA_LABELS.id).senang;

  useEffect(() => {
    const handleLangChange = (e) => {
      if (e.detail === "id" || e.detail === "en") setLang(e.detail);
    };
    const handleStorage = (e) => {
      if (e.key === "lang" || e.key === "lang_manual") {
        setLang(getInitialLang());
      }
    };
    window.addEventListener("sn-lang-change", handleLangChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("sn-lang-change", handleLangChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  useEffect(() => {
    if (wrapRef.current) {
      setCanInteract(!wrapRef.current.closest("button, a"));
    }
    return () => {
      if (bounceTimerRef.current) {
        clearTimeout(bounceTimerRef.current);
      }
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleClick = (e) => {
    if (!canInteract || e.currentTarget.closest("button, a")) return;
    if (bounceTimerRef.current) {
      clearTimeout(bounceTimerRef.current);
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }
    setBouncing(false);
    rafRef.current = requestAnimationFrame(() => {
      setBouncing(true);
      bounceTimerRef.current = setTimeout(() => {
        setBouncing(false);
      }, 340);
    });
  };

  const renderPupils = (leftCy = 56, rightCy = 56) => (
    <g className={styles.pupilDrift}>
      <g className={styles.eyeBlink}>
        <circle cx="44" cy={leftCy} r="5.8" fill="#0F1E5C" />
        <circle cx="46.2" cy={leftCy - 2.2} r="2.1" fill="#FFFFFF" />
        <circle cx="42.1" cy={leftCy + 2.1} r="0.95" fill="#FFFFFF" />
      </g>
      <g className={styles.eyeBlink}>
        <circle cx="86" cy={rightCy} r="5.8" fill="#0F1E5C" />
        <circle cx="88.2" cy={rightCy - 2.2} r="2.1" fill="#FFFFFF" />
        <circle cx="84.1" cy={rightCy + 2.1} r="0.95" fill="#FFFFFF" />
      </g>
    </g>
  );

  const renderBlush = () => (
    <g aria-hidden="true">
      <ellipse cx="32" cy="76" rx="7.5" ry="4" fill="#FF6B57" fillOpacity="0.28" />
      <ellipse cx="98" cy="76" rx="7.5" ry="4" fill="#FF6B57" fillOpacity="0.28" />
    </g>
  );

  const renderExpression = () => {
    if (isExcited) {
      return (
        <g>
          {renderBlush()}
          {/* Mata senang melengkung ^ ^ */}
          <path
            d="M36 59 Q44 47 52 59"
            stroke="#0F1E5C"
            strokeWidth="3.8"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M78 59 Q86 47 94 59"
            stroke="#0F1E5C"
            strokeWidth="3.8"
            fill="none"
            strokeLinecap="round"
          />
          {/* Senyum ceria lebar */}
          <path
            d="M50 77 Q65 94 80 77"
            stroke="#0F1E5C"
            strokeWidth="3.8"
            fill="none"
            strokeLinecap="round"
            className={styles.smilePulse}
          />
        </g>
      );
    }

    if (isConfused) {
      return (
        <g>
          {/* Alis miring */}
          <path
            d="M35 38 L52 40"
            stroke="#0F1E5C"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M78 39 L95 34"
            stroke="#0F1E5C"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          {renderPupils(56, 54)}
          {/* Mulut bingung bergelombang */}
          <path
            d="M54 81 Q59 77 65 81 Q71 85 76 81"
            stroke="#0F1E5C"
            strokeWidth="3.2"
            fill="none"
            strokeLinecap="round"
          />
          {/* Tanda tanya kecil */}
          <g className={styles.questionMark} aria-hidden="true">
            <text
              x="110"
              y="26"
              fill="#F5A524"
              stroke="#0F1E5C"
              strokeWidth="1.2"
              paintOrder="stroke"
              fontFamily="Baloo 2, system-ui, sans-serif"
              fontSize="26"
              fontWeight="800"
            >
              ?
            </text>
          </g>
        </g>
      );
    }

    if (isSleep) {
      return (
        <g>
          {/* Mata terpejam tenang tanpa kedip */}
          <path
            d="M36 56 Q44 62 52 56"
            stroke="#0F1E5C"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M78 56 Q86 62 94 56"
            stroke="#0F1E5C"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          {/* Mulut kecil rileks */}
          <path
            d="M60 80 Q65 84 70 80"
            stroke="#0F1E5C"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          {/* Animasi zZ naik pelan */}
          <text
            x="104"
            y="30"
            fill="#1D4ED8"
            fontFamily="Baloo 2, system-ui, sans-serif"
            fontSize="16"
            fontWeight="800"
            className={styles.sleepZ1}
            aria-hidden="true"
          >
            z
          </text>
          <text
            x="115"
            y="20"
            fill="#1D4ED8"
            fontFamily="Baloo 2, system-ui, sans-serif"
            fontSize="21"
            fontWeight="800"
            className={styles.sleepZ2}
            aria-hidden="true"
          >
            Z
          </text>
        </g>
      );
    }

    // Default: senang
    return (
      <g>
        {renderBlush()}
        {renderPupils(56, 56)}
        <path
          d="M49 77 Q65 92 81 77"
          stroke="#0F1E5C"
          strokeWidth="3.6"
          fill="none"
          strokeLinecap="round"
          className={styles.smilePulse}
        />
      </g>
    );
  };

  const floatClass = isExcited
    ? `${styles.floatGroup} ${styles.excitedFloat}`
    : isSleep
      ? `${styles.floatGroup} ${styles.sleepFloat}`
      : styles.floatGroup;

  return (
    <span
      ref={wrapRef}
      className={`${styles.wrap} ${canInteract ? styles.interactive : ""} ${
        bouncing ? styles.isBouncing : ""
      } ${className}`}
      onClick={handleClick}
    >
      <svg
        width={size}
        height={size}
        viewBox={showHands ? "-16 -12 162 146" : "0 0 130 130"}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.svg}
        role={decorative ? undefined : "img"}
        aria-label={decorative ? undefined : ariaLabel}
        aria-hidden={decorative ? true : undefined}
      >
        <g className={styles.bounceGroup}>
          <g className={floatClass}>
            {/* Tangan kiri & kanan (disembunyikan pada size < 64px) */}
            {showHands && (
              <g aria-hidden="true">
                <g className={styles.handLeft}>
                  <circle
                    cx="7"
                    cy="78"
                    r="11"
                    fill="#E3EBFF"
                    stroke="#1D4ED8"
                    strokeWidth="3.5"
                  />
                </g>
                <g className={isSleep ? styles.handRightQuiet : styles.handRight}>
                  <circle
                    cx="123"
                    cy="72"
                    r="11"
                    fill="#E3EBFF"
                    stroke="#1D4ED8"
                    strokeWidth="3.5"
                  />
                </g>
              </g>
            )}

            {/* Jambul rambut */}
            <path
              d="M52 15 Q61 2 69 11 Q75 4 82 15"
              stroke="#1D4ED8"
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Kepala / Badan */}
            <circle
              cx="65"
              cy="65"
              r="52"
              fill="#E3EBFF"
              stroke="#1D4ED8"
              strokeWidth="3.5"
            />
            {/* Kilau halus di kepala */}
            <path
              d="M36 31 Q50 20 68 20"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.6"
              fill="none"
            />

            {/* Bingkai kacamata rounded-square simetris */}
            <line
              x1="16"
              y1="54"
              x2="28"
              y2="54"
              stroke="#0F1E5C"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <line
              x1="102"
              y1="54"
              x2="114"
              y2="54"
              stroke="#0F1E5C"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <rect
              x="28"
              y="42"
              width="32"
              height="28"
              rx="10"
              fill="rgba(255, 255, 255, 0.62)"
              stroke="#0F1E5C"
              strokeWidth="3.4"
            />
            <rect
              x="70"
              y="42"
              width="32"
              height="28"
              rx="10"
              fill="rgba(255, 255, 255, 0.62)"
              stroke="#0F1E5C"
              strokeWidth="3.4"
            />
            {/* Jembatan kacamata */}
            <path
              d="M60 54 Q65 51 70 54"
              stroke="#0F1E5C"
              strokeWidth="3.4"
              fill="none"
              strokeLinecap="round"
            />
            {/* Kilau halus kaca */}
            <path
              d="M34 50 L39 46"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.85"
            />
            <path
              d="M76 50 L81 46"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.85"
            />

            {/* Ekspresi dinamis (mata, alis, pipi, mulut) */}
            <g data-expression={isHappy ? "senang" : expression}>
              {renderExpression()}
            </g>
          </g>
        </g>
      </svg>
    </span>
  );
};

export default Noti;

import { useEffect, useState } from "react";
import { getInitialLang } from "../services/api";

/**
 * Single source of truth for active UI language ('id' | 'en').
 * Listens to Navbar toggle events ('sn-lang-change') and cross-tab storage changes.
 */
export const useLang = () => {
  const [lang, setLang] = useState(getInitialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const handleLangChange = (e) => {
      if (e.detail === "id" || e.detail === "en") {
        setLang(e.detail);
      }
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

  return lang;
};

export default useLang;

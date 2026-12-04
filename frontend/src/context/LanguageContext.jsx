import { createContext, useContext, useState, useMemo } from "react";
import en from "../i18n/en.json";
import hi from "../i18n/hi.json";
import ta from "../i18n/ta.json";
import te from "../i18n/te.json";
import kn from "../i18n/kn.json";

const LanguageContext = createContext();

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
];

const DICTIONARIES = { en, hi, ta, te, kn };

function resolve(dict, path) {
  return path.split(".").reduce((acc, key) => (acc ? acc[key] : undefined), dict);
}

function format(str, vars) {
  if (!vars) return str;
  return str.replace(/\{(\w+)\}/g, (_, key) => (vars[key] !== undefined ? vars[key] : `{${key}}`));
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(localStorage.getItem("lang") || "en");

  const selectLanguage = (code) => {
    localStorage.setItem("lang", code);
    setLanguage(code);
  };

  const { t, tDynamic } = useMemo(() => {
    const dict = DICTIONARIES[language] || DICTIONARIES.en;
    const lookup = (path) => resolve(dict, path) ?? resolve(DICTIONARIES.en, path);

    // t("dashboard.welcomeName", { name: "Tej" })
    const t = (path, vars) => format(lookup(path) ?? path, vars);

    // tDynamic("status", "IN_PROGRESS") -> translated label, or the raw value if none exists
    const tDynamic = (prefix, value) => {
      if (value === null || value === undefined) return "";
      const found = lookup(`${prefix}.${value}`);
      return typeof found === "string" ? found : value;
    };

    return { t, tDynamic };
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, selectLanguage, t, tDynamic }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
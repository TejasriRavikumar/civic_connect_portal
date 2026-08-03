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

// Walks a dotted path like "auth.welcomeBack" through the dictionary object
function resolve(dict, path) {
  return path.split(".").reduce((acc, key) => (acc ? acc[key] : undefined), dict);
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(
    localStorage.getItem("lang") || "en"
  );

  const selectLanguage = (code) => {
    localStorage.setItem("lang", code);
    setLanguage(code);
  };

  const t = useMemo(() => {
    const dict = DICTIONARIES[language] || DICTIONARIES.en;
    return (path) => resolve(dict, path) ?? resolve(DICTIONARIES.en, path) ?? path;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, selectLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
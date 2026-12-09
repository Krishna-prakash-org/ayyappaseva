"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { translations, type Lang } from "@/lib/i18n";

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (typeof translations)["te"] | (typeof translations)["en"];
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "te",
  setLang: () => {},
  toggleLang: () => {},
  t: translations.te,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Default language is Telugu as specified in Section 9
  const [lang, setLangState] = useState<Lang>("te");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ast_lang");
      if (saved === "en" || saved === "te") {
        setLangState(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem("ast_lang", next);
    } catch {
      // Ignore storage errors
    }
  };

  const toggleLang = () => setLang(lang === "te" ? "en" : "te");

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t: translations[lang],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

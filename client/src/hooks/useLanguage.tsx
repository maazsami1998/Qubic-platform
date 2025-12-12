import React, { createContext, useContext, useState, useEffect } from "react";

export type Language =
  | "en" | "de" | "es" | "fr" | "it" | "nl" | "pt" | "tr" | "zh"
  | "ar" | "sq" | "id" | "el" | "ja" | "ko" | "pl" | "ro" | "ru"
  | "ur" | "ex-yu" | "th" | "vi" | "tl" | "af" | "no";

// visible list for dropdown UI
export const languages: Record<Language, { name: string; flag: string }> = {
  en: { name: "English", flag: "🇺🇸" },
  de: { name: "German", flag: "🇩🇪" },
  es: { name: "Spanish", flag: "🇪🇸" },
  fr: { name: "French", flag: "🇫🇷" },
  it: { name: "Italian", flag: "🇮🇹" },
  nl: { name: "Dutch", flag: "🇳🇱" },
  pt: { name: "Portuguese", flag: "🇵🇹" },
  tr: { name: "Turkish", flag: "🇹🇷" },
  zh: { name: "Chinese", flag: "🇨🇳" },

  ar: { name: "Arabic", flag: "🇸🇦" },
  sq: { name: "Albanian", flag: "🇦🇱" },
  id: { name: "Indonesian", flag: "🇮🇩" },
  el: { name: "Greek", flag: "🇬🇷" },
  ja: { name: "Japanese", flag: "🇯🇵" },
  ko: { name: "Korean", flag: "🇰🇷" },
  pl: { name: "Polish", flag: "🇵🇱" },
  ro: { name: "Romanian", flag: "🇷🇴" },
  ru: { name: "Russian", flag: "🇷🇺" },

  ur: { name: "Urdu", flag: "🇵🇰" },
  "ex-yu": { name: "Ex-Yu", flag: "🇷🇸" },
  th: { name: "Thai", flag: "🇹🇭" },
  vi: { name: "Vietnamese", flag: "🇻🇳" },
  tl: { name: "Tagalog", flag: "🇵🇭" },

  af: { name: "Afrikaans", flag: "🇿🇦" },
  no: { name: "Norwegian", flag: "🇳🇴" }
};

// load all translations automatically
const translationFiles = import.meta.glob("../data/*.json", { eager: true });

const translations: Record<Language, any> = {} as any;

Object.entries(translationFiles).forEach(([path, content]) => {
  const fileName = path.split("/").pop()!.replace(".json", "");
  translations[fileName as Language] = (content as any).default;
});

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    const saved = localStorage.getItem("language") as Language;
    if (saved && translations[saved]) {
      setLanguageState(saved);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  };

  const t = (key: string) => {
    return translations?.[language]?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside LanguageProvider");
  return ctx;
}

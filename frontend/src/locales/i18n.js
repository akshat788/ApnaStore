
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./en.json";
import hi from "./hi.json";

const savedLanguage = localStorage.getItem("apnastore_language");

const defaultLanguage = ["en", "hi"].includes(savedLanguage)
  ? savedLanguage
  : "en";

i18n.use(initReactI18next).init({
  resources: {
    en: {
      translation: en,
    },

    hi: {
      translation: hi,
    },
  },

  lng: defaultLanguage,

  fallbackLng: "en",

  supportedLngs: ["en", "hi"],

  interpolation: {
    escapeValue: false,
  },
});

document.documentElement.lang = defaultLanguage;

i18n.on("languageChanged", (language) => {
  localStorage.setItem("apnastore_language", language);
  document.documentElement.lang = language;
});

export default i18n;

// src/i18n/config.js
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import fa from "./fa/index.js";
import en from "./en/index.js";

/* ------------------------------------------------------------------ */
/*  Supported languages (single source of truth)                       */
/* ------------------------------------------------------------------ */
export const LANGUAGES = {
  fa: { label: "فارسی", dir: "rtl", locale: "fa-IR", flag: "/picture/iran.svg" },
  en: { label: "English", dir: "ltr", locale: "en-US", flag: "/picture/us.svg" },
};

export const DEFAULT_LANGUAGE = "fa";
export const DEFAULT_NAMESPACE = "common";
const STORAGE_KEY = "lang";

const isSupported = (lang) => Object.hasOwn(LANGUAGES, lang);

const getInitialLanguage = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return isSupported(saved) ? saved : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
};

const initialLanguage = getInitialLanguage();

/* ------------------------------------------------------------------ */
/*  i18next                                                            */
/* ------------------------------------------------------------------ */
i18n.use(initReactI18next).init({
  resources: { fa, en },
  lng: initialLanguage,
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: Object.keys(LANGUAGES),
  ns: Object.keys(fa),
  defaultNS: DEFAULT_NAMESPACE,
  fallbackNS: DEFAULT_NAMESPACE,
  interpolation: { escapeValue: false }, // React already escapes
  react: { useSuspense: false },
  // In development, warn about every key that is missing in the active language
  saveMissing: import.meta.env.DEV,
  missingKeyHandler: (languages, namespace, key) => {
    console.warn(`[i18n] Missing key "${namespace}:${key}" (${languages.join(", ")})`);
  },
});

/* ------------------------------------------------------------------ */
/*  Keep <html lang dir> and localStorage in sync with the language    */
/* ------------------------------------------------------------------ */
const applyLanguage = (lang) => {
  const code = isSupported(lang) ? lang : DEFAULT_LANGUAGE;

  document.documentElement.lang = code;
  document.documentElement.dir = LANGUAGES[code].dir;

  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    /* storage can be unavailable (private mode) */
  }
};

i18n.on("languageChanged", applyLanguage);
applyLanguage(initialLanguage);

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
// جی‌ترنسلیت فقط برای متن‌های API (عنوان، قیمت، ...) استفاده میشه و با همون پرچم‌ها کنترل میشه
const syncGoogleTranslate = (lang) => {
  const target = isSupported(lang) ? lang : DEFAULT_LANGUAGE;

  if (typeof window.doGTranslate === "function") {
    window.doGTranslate(`${DEFAULT_LANGUAGE}|${target}`);
    return;
  }

  // اگه ویجت هنوز لود نشده، کوکی رو می‌ذاریم تا موقع لود اعمال بشه
  document.cookie = `googtrans=/${DEFAULT_LANGUAGE}/${target}; path=/`;
};

export const changeLanguage = (lang) => {
  i18n.changeLanguage(lang);
  syncGoogleTranslate(lang);
};

// وقتی سایت باز میشه، ترجمه‌ی جی‌ترنسلیت با زبان ذخیره‌شده هماهنگ بشه
window.addEventListener("load", () => {
  const match = document.cookie.match(/googtrans=\/[^/]+\/([^;]+)/);
  const current = match ? match[1] : DEFAULT_LANGUAGE;

  if (current !== getLanguage()) syncGoogleTranslate(getLanguage());
});

export const getLanguage = () =>
  isSupported(i18n.language) ? i18n.language : DEFAULT_LANGUAGE;

export const isRtl = () => LANGUAGES[getLanguage()].dir === "rtl";

export const getLocale = () => LANGUAGES[getLanguage()].locale;

// Numbers: ۱۲٬۰۰۰ in Persian, 12,000 in English
export const formatNumber = (value, options) =>
  Number(value ?? 0).toLocaleString(getLocale(), options);

// Dates: Jalali in Persian, Gregorian in English. Empty input -> ""
export const formatDate = (value, options) =>
  value ? new Date(value).toLocaleDateString(getLocale(), options) : "";

export const formatTime = (value, options) =>
  value ? new Date(value).toLocaleTimeString(getLocale(), options) : "";

export const formatDateTime = (value, options) =>
  value ? new Date(value).toLocaleString(getLocale(), options) : "";

// Turns the digits of an already-built string (e.g. "10:30") into Persian digits when needed
export const localizeDigits = (value) =>
  getLanguage() === "fa"
    ? String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[digit])
    : String(value);

export default i18n;
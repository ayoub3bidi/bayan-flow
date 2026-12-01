/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en/translation.json';

// Only the English fallback ships in the entry chunk; fr/ar load on demand.
const LAZY_LOCALES = {
  fr: () => import('./locales/fr/translation.json'),
  ar: () => import('./locales/ar/translation.json'),
};

const lazyLocaleBackend = {
  type: 'backend',
  read(language, _namespace, callback) {
    const load = LAZY_LOCALES[language];
    if (!load) {
      callback(null, {});
      return;
    }
    load()
      .then(module => callback(null, module.default))
      .catch(error => callback(error, null));
  },
};

// Resolves once the detected language is loaded; render after it to avoid an English flash.
export const i18nReady = i18n
  .use(lazyLocaleBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { en: { translation: en } },
    partialBundledLanguages: true,
    fallbackLng: 'en',
    supportedLngs: ['en', 'fr', 'ar'],

    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
    },

    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;

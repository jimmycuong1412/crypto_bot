'use client';

import { useStore } from '@/store/useStore';
import { translations, type Language, type TranslationKeys } from '@/i18n';

export function useTranslation() {
  const { language, setLanguage } = useStore();

  const t: TranslationKeys = translations[language];

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
  };

  return {
    t,
    language,
    changeLanguage,
    languages: Object.keys(translations) as Language[],
  };
}

import { en } from './en';
import { vn } from './vn';

export const translations = {
  en,
  vn,
} as const;

export type Language = keyof typeof translations;
export type TranslationKeys = typeof en;

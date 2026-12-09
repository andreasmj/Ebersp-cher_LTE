import { getLocales } from 'expo-localization';
import { useStore } from '../state/store';
import { LANGS, type Lang } from '../engine/types';
import nb from './locales/nb.json';
import en from './locales/en.json';
import de from './locales/de.json';
import sv from './locales/sv.json';
import da from './locales/da.json';
import fi from './locales/fi.json';
import es from './locales/es.json';
import fr from './locales/fr.json';

const DICT: Record<Lang, any> = { nb, en, de, sv, da, fi, es, fr };

export type Vars = Record<string, string | number>;

/** Språk fra telefonen: nb/nn/no → nb, ellers første støttede, ellers engelsk. */
export function systemLang(): Lang {
  try {
    for (const l of getLocales()) {
      const code = (l.languageCode || '').toLowerCase();
      const c = code === 'no' || code === 'nn' ? 'nb' : code;
      if ((LANGS as string[]).includes(c)) return c as Lang;
    }
  } catch {}
  return 'en';
}

export const resolveLang = (pref: Lang | 'system'): Lang => (pref === 'system' ? systemLang() : pref);

function lookup(lang: Lang, key: string): string | undefined {
  let o: any = DICT[lang];
  for (const k of key.split('.')) o = o?.[k];
  return typeof o === 'string' ? o : undefined;
}

export function translate(lang: Lang, key: string, vars?: Vars): string {
  const s = lookup(lang, key) ?? lookup('en', key) ?? key;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? String(vars[k]) : m)) : s;
}

export const languageName = (l: Lang) => DICT[l].meta.name as string;

export function useT() {
  const pref = useStore((s) => s.settings.lang);
  const lang = resolveLang(pref);
  return { lang, t: (key: string, vars?: Vars) => translate(lang, key, vars) };
}

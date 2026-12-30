import { useCallback, useEffect, useState } from 'react';
import { LANGUAGES, TRANSLATIONS, type Lang, type LanguageOption } from './translations';

export type { Lang, LanguageOption };
export { LANGUAGES, TRANSLATIONS };

const VALID_LANGS = new Set<string>(LANGUAGES.map((l) => l.code));
const STORAGE_KEY = 'katsiy-lang';

export function isValidLang(value: unknown): value is Lang {
  return typeof value === 'string' && VALID_LANGS.has(value);
}

export function getCurrentLang(): Lang {
  if (typeof document === 'undefined') return 'zh-CN';
  const htmlLang = document.documentElement?.dataset?.lang;
  if (isValidLang(htmlLang)) return htmlLang;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isValidLang(saved)) return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'zh-CN';
}

export function translate(key: string, lang: Lang = 'zh-CN', fallback?: string): string {
  const dict = TRANSLATIONS[lang] ?? TRANSLATIONS['zh-CN'];
  if (dict && Object.prototype.hasOwnProperty.call(dict, key)) {
    return dict[key];
  }
  const zhDict = TRANSLATIONS['zh-CN'];
  if (zhDict && Object.prototype.hasOwnProperty.call(zhDict, key)) {
    return zhDict[key];
  }
  return fallback !== undefined ? fallback : key;
}

export function useLang(): {
  lang: Lang;
  t: (key: string, fallback?: string) => string;
  isEn: boolean;
} {
  // Always initialize to 'zh-CN' to match SSR output cleanly without hydration mismatch
  const [lang, setLang] = useState<Lang>('zh-CN');

  useEffect(() => {
    const sync = () => {
      const next = getCurrentLang();
      setLang((prev) => (prev === next ? prev : next));
    };

    const onLangChange = (event: Event) => {
      const custom = event as CustomEvent<{ lang?: string }>;
      const detailLang = custom?.detail?.lang;
      if (isValidLang(detailLang)) {
        setLang((prev) => (prev === detailLang ? prev : detailLang));
      } else {
        sync();
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && isValidLang(event.newValue)) {
        setLang(event.newValue);
      }
    };

    sync();

    document.addEventListener('katsiy:langchange', onLangChange);
    document.addEventListener('astro:page-load', sync);
    document.addEventListener('astro:after-swap', sync);
    window.addEventListener('storage', onStorage);

    return () => {
      document.removeEventListener('katsiy:langchange', onLangChange);
      document.removeEventListener('astro:page-load', sync);
      document.removeEventListener('astro:after-swap', sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const t = useCallback(
    (key: string, fallback?: string) => translate(key, lang, fallback),
    [lang]
  );

  return {
    lang,
    t,
    isEn: lang === 'en',
  };
}

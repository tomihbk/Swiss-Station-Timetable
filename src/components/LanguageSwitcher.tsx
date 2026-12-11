import type { Language } from '../api/types';
import { LANGUAGES, useI18n } from '../i18n';

/** Compact pill showing the current code (DE / FR / IT / EN); a transparent native select on top keeps it accessible. */
const LanguageSwitcher = () => {
  const { lang, setLang, t } = useI18n();
  return (
    <label className="relative inline-flex items-center justify-center gap-1 rounded-full bg-blue-900 text-blue-100 dark:bg-blue-200 dark:text-blue-900 font-bold text-xs md:text-sm h-8 md:h-10 lg:h-12 px-2.5 md:px-3.5 focus-within:ring-2 focus-within:ring-blue-400">
      <span aria-hidden>{lang.toUpperCase()}</span>
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5" aria-hidden>
        <path fillRule="evenodd" d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" clipRule="evenodd" />
      </svg>
      <select
        aria-label={t('language')}
        value={lang}
        onChange={(e) => setLang(e.currentTarget.value as Language)}
        className="absolute inset-0 cursor-pointer appearance-none opacity-0 bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code} className="bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100">
            {l.label}
          </option>
        ))}
      </select>
    </label>
  );
};

export default LanguageSwitcher;

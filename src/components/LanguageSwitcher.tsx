import type { Language } from '../api/types';
import { LANGUAGES, useI18n } from '../i18n';

/** Compact DE / FR / IT / EN picker; a native select keeps it accessible and small on phones. */
const LanguageSwitcher = () => {
  const { lang, setLang, t } = useI18n();
  return (
    <label className="relative inline-flex">
      <span className="sr-only">{t('language')}</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.currentTarget.value as Language)}
        className="appearance-none cursor-pointer rounded-full bg-blue-900 text-blue-100 dark:bg-blue-200 dark:text-blue-900 font-bold text-xs md:text-sm uppercase h-8 md:h-10 lg:h-12 px-3 md:px-4 outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code} className="normal-case">
            {l.code.toUpperCase()} · {l.label}
          </option>
        ))}
      </select>
    </label>
  );
};

export default LanguageSwitcher;

import { useDarkMode } from '../hooks/useDarkMode';
import { useI18n } from '../i18n';
import MoonIcon from '../images/moon.svg?react';
import SunIcon from '../images/sun.svg?react';

const ToggleTheme = () => {
  const [theme, toggle] = useDarkMode();
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === 'dark' ? t('theme.toLight') : t('theme.toDark')}
      className="rounded-full bg-blue-900 dark:bg-blue-200 p-1 w-8 md:p-2 md:w-10 lg:w-12 inline-block cursor-pointer"
    >
      {theme === 'light' ? (
        <MoonIcon className="stroke-current text-blue-200 w-auto" />
      ) : (
        <SunIcon className="fill-current text-blue-700 w-auto" />
      )}
    </button>
  );
};

export default ToggleTheme;

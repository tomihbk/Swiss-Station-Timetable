import { useDarkMode } from '../hooks/useDarkMode';
import MoonIcon from '../images/moon.svg?react';
import SunIcon from '../images/sun.svg?react';

const ToggleTheme = () => {
  const [theme, toggle] = useDarkMode();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      className="absolute z-[999] rounded-full bg-blue-900 dark:bg-blue-200 p-1 w-8 md:p-2 md:w-10 lg:w-12 m-3 inline-block cursor-pointer right-0 top-0"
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

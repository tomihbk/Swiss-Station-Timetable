import { useCallback, useState } from 'react';

type Theme = 'dark' | 'light';

const current = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light');

/** Theme is applied before first paint by the inline script in index.html; this hook toggles it. */
export function useDarkMode(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(current);

  const toggle = useCallback(() => {
    const next: Theme = current() === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(next);
    root.style.colorScheme = next;
    localStorage.setItem('theme', next);
    setTheme(next);
  }, []);

  return [theme, toggle];
}

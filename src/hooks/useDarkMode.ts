import { useCallback, useSyncExternalStore } from 'react';

type Theme = 'dark' | 'light';

const current = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light');

/** Every component sees a theme change: they all watch the class on <html> instead of keeping their own copy. */
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
};

/** Theme is applied before first paint by the inline script in index.html; this hook toggles it. */
export function useDarkMode(): [Theme, () => void] {
  const theme = useSyncExternalStore(subscribe, current);

  const toggle = useCallback(() => {
    const next: Theme = current() === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(next);
    root.style.colorScheme = next;
    localStorage.setItem('theme', next);
  }, []);

  return [theme, toggle];
}

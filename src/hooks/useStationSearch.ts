import { useEffect, useState } from 'react';
import { searchStations } from '../api/client';
import { useI18n } from '../i18n';
import { useAsync } from './useAsync';

/** Debounced live station search; starts after 2 characters. */
export function useStationSearch(query: string, delayMs = 250) {
  const { lang } = useI18n();
  const [debounced, setDebounced] = useState(query);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), delayMs);
    return () => clearTimeout(t);
  }, [query, delayMs]);

  return useAsync((signal) => searchStations(debounced, lang, signal), debounced.length >= 2 ? `${lang}|${debounced}` : null);
}

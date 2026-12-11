import { useEffect, useState } from 'react';
import { searchStations } from '../api/client';
import { useAsync } from './useAsync';

/** Debounced live station search; starts after 2 characters. */
export function useStationSearch(query: string, delayMs = 250) {
  const [debounced, setDebounced] = useState(query);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), delayMs);
    return () => clearTimeout(t);
  }, [query, delayMs]);

  return useAsync((signal) => searchStations(debounced, 'en', signal), debounced.length >= 2 ? debounced : null);
}

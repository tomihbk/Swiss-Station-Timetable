import { useCallback, useState } from 'react';

const KEY = 'board.compact';

/** Compact board on or off, remembered on this device. */
export function useCompact(): [boolean, () => void] {
  const [compact, setCompact] = useState(() => localStorage.getItem(KEY) === '1');
  const toggle = useCallback(
    () =>
      setCompact((on) => {
        localStorage.setItem(KEY, on ? '0' : '1');
        return !on;
      }),
    [],
  );
  return [compact, toggle];
}

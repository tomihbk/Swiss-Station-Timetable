import { useState } from 'react';
import type { Situation } from '../api/types';
import { useI18n } from '../i18n';

/** Disruption / construction notices (SIRI-SX) relevant to the board. */
const Situations = ({ situations }: { situations: Situation[] }) => {
  const [open, setOpen] = useState<string>();
  const { t } = useI18n();
  if (!situations.length) return null;

  return (
    <section aria-label={t('board.disruptions')} className="mx-auto w-11/12 md:w-4/6 my-4 space-y-2 font-secondary">
      {situations.map((s) => {
        const expanded = open === s.id;
        const details = [s.reason, ...(s.description ?? []), ...(s.consequence ?? []), s.duration, ...(s.recommendation ?? [])].filter(Boolean);
        return (
          <div key={s.id} className="rounded-xl bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100 p-4">
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setOpen(expanded ? undefined : s.id)}
              className="w-full text-left font-bold flex justify-between gap-4 cursor-pointer"
            >
              <span>⚠ {s.summary ?? t('board.disruption')}</span>
              {details.length > 0 && <span aria-hidden>{expanded ? '−' : '+'}</span>}
            </button>
            {expanded && (
              <div className="mt-2 text-sm space-y-1">
                {details.map((d, i) => (
                  <p key={i}>{d}</p>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
};

export default Situations;

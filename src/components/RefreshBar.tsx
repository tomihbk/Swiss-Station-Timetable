import { useNow } from '../hooks/useNow';
import { formatAgo, useI18n } from '../i18n';
import RefreshIcon from '../images/refresh.svg?react';
import { formatTime } from '../lib/time';

interface RefreshBarProps {
  updatedAt?: number;
  loading: boolean;
  onRefresh: () => void;
  compact: boolean;
  onToggleCompact: () => void;
}

/** Four stacked lines: dense rows. */
const RowsIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className} aria-hidden>
    <path d="M3 4.5h14M3 8.5h14M3 12.5h14M3 16.5h14" />
  </svg>
);

/** "Updated 3 minutes ago", the compact view switch and the manual refresh button. Sticks to the top on phones, where the filters don't. */
const RefreshBar = ({ updatedAt, loading, onRefresh, compact, onToggleCompact }: RefreshBarProps) => {
  const { lang, t } = useI18n();
  const now = useNow(15_000);
  return (
    <div className="sticky top-0 lg:static z-[400] mx-auto w-11/12 md:w-4/6 flex items-center justify-between gap-3 py-2 pl-12 pr-1 md:px-1 font-secondary bg-gray-100/90 dark:bg-gray-800/90 backdrop-blur-sm">
      <p className="text-sm text-gray-600 dark:text-gray-300" aria-live="polite">
        {updatedAt && (
          <>
            {t('board.updated', { ago: formatAgo(lang, updatedAt, now) })}
            <span className="text-gray-400 dark:text-gray-500"> · {formatTime(new Date(updatedAt).toISOString())}</span>
          </>
        )}
      </p>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onToggleCompact}
          aria-pressed={compact}
          className={`hidden md:inline-flex items-center gap-1.5 rounded-full pl-3 pr-4 py-2 text-sm font-bold cursor-pointer transition duration-300 ${
            compact ? 'bg-blue-900 text-blue-100 dark:bg-blue-200 dark:text-blue-900' : 'bg-white text-blue-900 dark:bg-gray-700 dark:text-blue-200 ring-1 ring-gray-200 dark:ring-gray-600'
          }`}
        >
          <RowsIcon className="w-4" />
          {t('board.list')}
        </button>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full bg-green-600 dark:bg-green-700 pl-3 pr-4 py-2 text-sm font-bold text-gray-100 hover:bg-green-500 disabled:opacity-70 cursor-pointer transition duration-300"
        >
          <RefreshIcon className={`w-5 ${loading ? 'animate-spin' : ''}`} aria-hidden />
          {t('board.refresh')}
        </button>
      </div>
    </div>
  );
};

export default RefreshBar;

import { useNow } from '../hooks/useNow';
import { formatAgo, useI18n } from '../i18n';
import RefreshIcon from '../images/refresh.svg?react';
import { formatTime } from '../lib/time';

interface RefreshBarProps {
  updatedAt?: number;
  loading: boolean;
  onRefresh: () => void;
}

/** "Updated 3 minutes ago" plus the manual refresh button. Sticks to the top on phones, where the filters don't. */
const RefreshBar = ({ updatedAt, loading, onRefresh }: RefreshBarProps) => {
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
  );
};

export default RefreshBar;

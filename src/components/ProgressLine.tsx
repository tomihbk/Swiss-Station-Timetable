import { useI18n } from '../i18n';

/** Thin track with a red fill: where the vehicle is between its origin and its terminus. */
const ProgressLine = ({ progress }: { progress?: number }) => {
  const { t } = useI18n();
  if (progress === undefined) return <div className="h-0.5 bg-gray-200 dark:bg-gray-600" />;
  const pct = Math.round(progress * 1000) / 10;
  const moving = progress > 0 && progress < 1;
  return (
    <div
      role="progressbar"
      aria-label={t('trip.progress')}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      className="relative h-0.5 bg-gray-200 dark:bg-gray-600"
    >
      <div className="absolute inset-y-0 left-0 bg-red-600 dark:bg-red-500 transition-[width] duration-1000 ease-linear" style={{ width: `${pct}%` }} />
      {moving && (
        <div
          className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-600 dark:bg-red-500 ring-2 ring-white dark:ring-gray-700 transition-[left] duration-1000 ease-linear"
          style={{ left: `${pct}%` }}
        />
      )}
    </div>
  );
};

export default ProgressLine;

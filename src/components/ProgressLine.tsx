import { useI18n } from '../i18n';

interface ProgressLineProps {
  /** 0 to 1; undefined draws an empty track */
  progress?: number;
  /**
   * Desktop cards: number of stops shown under the line. The line then runs from the first stop's
   * column centre to the last one's, with a marker on each stop.
   */
  stops?: number;
}

/** Thin track with a red fill: where the vehicle is along the line. */
const ProgressLine = ({ progress, stops }: ProgressLineProps) => {
  const { t } = useI18n();
  const pct = progress === undefined ? undefined : Math.round(progress * 1000) / 10;
  const moving = progress !== undefined && progress > 0 && progress < 1;
  const bar =
    pct === undefined
      ? {}
      : { role: 'progressbar', 'aria-label': t('trip.progress'), 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(pct) };

  const fill = pct !== undefined && (
    <div className="absolute inset-y-0 left-0 bg-red-600 dark:bg-red-500 transition-[width] duration-1000 ease-linear" style={{ width: `${pct}%` }} />
  );
  const dot = moving && (
    <div
      className="absolute top-1/2 z-10 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-600 dark:bg-red-500 ring-2 ring-white dark:ring-gray-700 transition-[left] duration-1000 ease-linear"
      style={{ left: `${pct}%` }}
    />
  );

  if (!stops || stops < 2)
    return (
      <div {...bar} className="relative h-0.5 bg-gray-200 dark:bg-gray-600">
        {fill}
        {dot}
      </div>
    );

  // columns are equally wide: the first centre is half a column in from the edge
  const inset = 50 / stops;
  return (
    <div className="relative h-3">
      <div {...bar} className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-gray-200 dark:bg-gray-600" style={{ left: `${inset}%`, right: `${inset}%` }}>
        {fill}
        {Array.from({ length: stops }, (_, i) => {
          const at = (i / (stops - 1)) * 100;
          const passed = pct !== undefined && pct >= at;
          return (
            <span
              key={i}
              aria-hidden
              className={`absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ${
                passed ? 'bg-red-600 dark:bg-red-500 ring-red-600 dark:ring-red-500' : 'bg-white dark:bg-gray-700 ring-gray-300 dark:ring-gray-500'
              }`}
              style={{ left: `${at}%` }}
            />
          );
        })}
        {dot}
      </div>
    </div>
  );
};

export default ProgressLine;

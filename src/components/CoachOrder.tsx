import { fetchFormation } from '../api/client';
import type { StopEvent, Vehicle } from '../api/types';
import { useAsync } from '../hooks/useAsync';
import { useI18n, type Translate } from '../i18n';

const Cutlery = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2 1-3 4-3 8h3" />
  </svg>
);

/** Text for screen readers and the hover tooltip. */
function describe(v: Vehicle, t: Translate): string {
  const parts: string[] = [];
  if (v.number) parts.push(t('coach.number', { n: v.number }));
  if (v.kind === 'locomotive') parts.push(t('coach.locomotive'));
  if (v.kind === 'restaurant') parts.push(t('coach.restaurant') + (v.unstaffed ? ` (${t('coach.unstaffed')})` : ''));
  if (v.kind === 'sleeper') parts.push(t('coach.sleeper'));
  if (v.kind === 'couchette') parts.push(t('coach.couchette'));
  if (v.kind === 'luggage') parts.push(t('coach.luggage'));
  if (v.kind === 'parked') parts.push(t('coach.parked'));
  for (const c of v.classes) parts.push(t(c === 1 ? 'coach.class1' : 'coach.class2'));
  if (v.closed) parts.push(t('coach.closed'));
  if (v.groups) parts.push(t('coach.groups'));
  if (v.destination) parts.push(t('coach.to', { destination: v.destination }));
  if (v.sectors.length) parts.push(`${v.sectors.join('/')}`);
  return parts.join(', ');
}

const VehicleBox = ({ v, first, last, t }: { v: Vehicle; first: boolean; last: boolean; t: Translate }) => {
  if (v.kind === 'gap') return <div className="h-11 w-2.5 self-end rounded-sm border border-dashed border-gray-300 dark:border-gray-500 opacity-60" aria-hidden />;

  const label = describe(v, t);
  const firstClass = v.classes.includes(1);
  const base = 'relative flex h-11 flex-col items-center justify-center rounded-md border text-xs font-bold';
  const look =
    v.kind === 'locomotive'
      ? `w-9 bg-gray-700 border-gray-800 dark:bg-gray-300 dark:border-gray-200 ${first ? 'rounded-l-[1.25rem]' : ''} ${last ? 'rounded-r-[1.25rem]' : ''}`
      : v.kind === 'restaurant'
        ? 'w-14 bg-red-50 border-red-300 text-red-700 dark:bg-red-900/40 dark:border-red-700 dark:text-red-200'
        : v.kind === 'parked'
          ? 'w-14 bg-gray-200 border-gray-300 text-gray-400 dark:bg-gray-600 dark:border-gray-500'
          : firstClass
            ? 'w-14 bg-yellow-50 border-yellow-400 text-gray-800 dark:bg-yellow-900/30 dark:border-yellow-600 dark:text-yellow-100'
            : 'w-14 bg-white border-gray-300 text-gray-700 dark:bg-gray-600 dark:border-gray-500 dark:text-gray-100';

  return (
    <div className={`flex flex-col items-center gap-0.5 ${v.noPassageBefore ? 'ml-1.5' : ''}`} title={label}>
      <div className={`${base} ${look} ${v.closed ? 'opacity-45 bg-[repeating-linear-gradient(135deg,transparent_0_5px,rgb(0_0_0/0.08)_5px_7px)]' : ''}`}>
        <span className="sr-only">{label}</span>
        <span aria-hidden className="flex items-center gap-0.5">
          {v.kind === 'restaurant' && <Cutlery className="w-3.5" />}
          {v.classes.length > 0 && <span>{v.classes.join('|')}</span>}
        </span>
      </div>
      <span aria-hidden className="h-4 text-[11px] tabular-nums text-gray-500 dark:text-gray-300">
        {v.number ?? ''}
      </span>
    </div>
  );
};

/** "7", "7AB" and "07" are all platform 7. */
const samePlatform = (a: string, b: string) => {
  const key = (p: string) => (p.trim().match(/^\d+/)?.[0].replace(/^0+/, '') ?? p.trim()).toLowerCase();
  return key(a) === key(b);
};

interface CoachOrderProps {
  event: StopEvent;
  stationId: string;
  /** The platform the board shows (real-time), which wins over the formation's planned track */
  platform?: string;
}

/** Coach order at this stop: sectors above, coaches in platform order. Loaded only when the card is expanded. */
const CoachOrder = ({ event, stationId, platform }: CoachOrderProps) => {
  const { t } = useI18n();
  const formation = useAsync((signal) => fetchFormation(event, stationId, signal), `${event.id}|${stationId}`);

  if (formation.loading) return <p className="text-xs text-gray-500 dark:text-gray-300 animate-pulse">{t('coach.loading')}</p>;
  const data = formation.data;
  const train = data?.vehicles.filter((v) => v.kind !== 'gap');
  if (!data || !train?.length) return <p className="text-xs text-gray-500 dark:text-gray-300">{t('coach.none')}</p>;

  // A sector letter goes above the first vehicle that reaches into it
  const seen = new Set<string>();
  const labels = data.vehicles.map((v) => v.sectors.filter((s) => !seen.has(s) && seen.add(s)));
  const firstTrain = data.vehicles.indexOf(train[0]);
  const lastTrain = data.vehicles.indexOf(train[train.length - 1]);
  // The formation service knows the planned track; the board may already show a platform change
  const planned = data.stop.track;
  const track = platform ?? planned;
  const moved = !!(planned && platform && !samePlatform(planned, platform));
  const destinations = [...new Set(train.map((v) => v.destination).filter(Boolean))];

  return (
    <section aria-label={t('coach.title')} className="space-y-2">
      <div className="flex items-baseline justify-center gap-3">
        <h3 className="font-display text-base font-bold">{t('coach.title')}</h3>
        {track && (
          <span className={`text-xs font-semibold ${moved ? 'text-red-500' : 'text-gray-600 dark:text-gray-300'}`}>{t('coach.platform', { track })}</span>
        )}
      </div>
      {moved && (
        <p className="mx-auto w-fit text-center rounded-lg bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100 px-2 py-1 text-xs">
          {t('coach.platformMoved', { actual: platform!, planned: planned! })}
        </p>
      )}
      <div className="overflow-x-auto hide-scrollbar -mx-3 px-3 md:mx-0 md:px-0">
        {/* w-max + mx-auto: centred when the train fits, scrollable from its first coach when it doesn't */}
        <div className="mx-auto flex w-max items-end gap-[3px] pb-1">
          {data.vehicles.map((v, i) => (
            <div key={i} className="flex flex-col items-center">
              <span className="mb-1 h-4 text-xs font-bold text-blue-700 dark:text-blue-300">{labels[i].join(' ')}</span>
              <VehicleBox v={v} first={i === firstTrain} last={i === lastTrain} t={t} />
            </div>
          ))}
        </div>
      </div>
      {destinations.length > 1 && (
        <p className="text-center text-xs text-gray-600 dark:text-gray-300">
          {train
            .filter((v, i) => v.destination && v.destination !== train[i - 1]?.destination)
            .map((v) => `${v.number ? t('coach.number', { n: v.number }) + ' ' : ''}${t('coach.to', { destination: v.destination! })}`)
            .join(' · ')}
        </p>
      )}
      <ul className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-gray-600 dark:text-gray-300">
        <li className="flex items-center gap-1">
          <span className="inline-block size-3 rounded-sm border border-yellow-400 bg-yellow-50 dark:bg-yellow-900/30" /> {t('coach.class1')}
        </li>
        <li className="flex items-center gap-1">
          <span className="inline-block size-3 rounded-sm border border-gray-300 bg-white dark:bg-gray-600" /> {t('coach.class2')}
        </li>
      </ul>
      <p className="md:hidden text-center text-[11px] text-gray-400 dark:text-gray-400">{t('coach.hint')}</p>
    </section>
  );
};

export default CoachOrder;

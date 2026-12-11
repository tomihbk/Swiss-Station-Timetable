import type { ComponentType } from 'react';
import { fetchFormation } from '../api/client';
import type { StopEvent, Vehicle, VehicleOffer } from '../api/types';
import { useAsync } from '../hooks/useAsync';
import { useI18n, type Translate } from '../i18n';

type Icon = ComponentType<{ className?: string }>;
const svg = (paths: string): Icon =>
  function OfferIcon({ className }) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
        {paths.split('|').map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    );
  };

const Wheelchair = svg('M11 4.5a1.5 1.5 0 1 0 0-.01|M10 8v6h6l2 5|M7.5 11.5a5 5 0 1 0 7.8 5.6|M10 11h5');
const Bike = svg('M5.5 17.5m-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0|M18.5 17.5m-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0|M5.5 17.5 9 10h7l2.5 7.5|M9 10 7.5 6H6|M12 17.5 16 10');
const Stroller = svg('M4 5h3l3 8h8a5 5 0 0 0-5-8V5|M10 13l-1 2|M8 19.5a1.5 1.5 0 1 0 0-.01|M17 19.5a1.5 1.5 0 1 0 0-.01|M18 13l1 4');
const Cutlery = svg('M7 3v18|M4 3v5a3 3 0 0 0 6 0V3|M17 21V3c-2 1-3 4-3 8h3');
const Family = svg('M8 6.5a2 2 0 1 0 0-.01|M16 8.5a1.5 1.5 0 1 0 0-.01|M5 21v-7l-1-1 1-4h6l1 4-1 1v7|M14 21v-5l-1-1 1-3h4l1 3-1 1v5');
const Briefcase = svg('M3 8h18v11H3z|M9 8V5h6v3|M3 13h18');

const OFFER_ICONS: Partial<Record<VehicleOffer, Icon>> = {
  wheelchair: Wheelchair,
  bike: Bike,
  bikeReservation: Bike,
  stroller: Stroller,
  family: Family,
  business: Briefcase,
};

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
  for (const o of v.offers) parts.push(t(`offer.${o}`));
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
  const icons = v.offers.map((o) => OFFER_ICONS[o]).filter((I, i, all): I is Icon => !!I && all.indexOf(I) === i);

  return (
    <div className={`flex flex-col items-center gap-0.5 ${v.noPassageBefore ? 'ml-1.5' : ''}`} title={label}>
      <div className={`${base} ${look} ${v.closed ? 'opacity-45 bg-[repeating-linear-gradient(135deg,transparent_0_5px,rgb(0_0_0/0.08)_5px_7px)]' : ''}`}>
        <span className="sr-only">{label}</span>
        <span aria-hidden className="flex items-center gap-0.5">
          {v.kind === 'restaurant' && <Cutlery className="w-3.5" />}
          {v.classes.length > 0 && <span>{v.classes.join('|')}</span>}
        </span>
        {icons.length > 0 && (
          <span aria-hidden className="flex gap-px text-gray-500 dark:text-gray-300">
            {icons.slice(0, 3).map((I, i) => (
              <I key={i} className="w-3" />
            ))}
          </span>
        )}
      </div>
      <span aria-hidden className="h-4 text-[11px] tabular-nums text-gray-500 dark:text-gray-300">
        {v.number ?? ''}
      </span>
    </div>
  );
};

/** Coach order at this stop: sectors above, coaches in platform order. Loaded only when the card is expanded. */
const CoachOrder = ({ event, stationId }: { event: StopEvent; stationId: string }) => {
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
  const offers = [...new Set(train.flatMap((v) => v.offers))].filter((o) => OFFER_ICONS[o]);
  const destinations = [...new Set(train.map((v) => v.destination).filter(Boolean))];

  return (
    <section aria-label={t('coach.title')} className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-display text-base font-bold">{t('coach.title')}</h3>
        {data.stop.track && <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">{t('coach.platform', { track: data.stop.track })}</span>}
      </div>
      <div className="overflow-x-auto hide-scrollbar -mx-3 px-3 md:mx-0 md:px-0">
        <div className="flex min-w-max items-end gap-[3px] pb-1">
          {data.vehicles.map((v, i) => (
            <div key={i} className="flex flex-col items-center">
              <span className="mb-1 h-4 text-xs font-bold text-blue-700 dark:text-blue-300">{labels[i].join(' ')}</span>
              <VehicleBox v={v} first={i === firstTrain} last={i === lastTrain} t={t} />
            </div>
          ))}
        </div>
      </div>
      {destinations.length > 1 && (
        <p className="text-xs text-gray-600 dark:text-gray-300">
          {train
            .filter((v, i) => v.destination && v.destination !== train[i - 1]?.destination)
            .map((v) => `${v.number ? t('coach.number', { n: v.number }) + ' ' : ''}${t('coach.to', { destination: v.destination! })}`)
            .join(' · ')}
        </p>
      )}
      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-600 dark:text-gray-300">
        <li className="flex items-center gap-1">
          <span className="inline-block size-3 rounded-sm border border-yellow-400 bg-yellow-50 dark:bg-yellow-900/30" /> {t('coach.class1')}
        </li>
        <li className="flex items-center gap-1">
          <span className="inline-block size-3 rounded-sm border border-gray-300 bg-white dark:bg-gray-600" /> {t('coach.class2')}
        </li>
        {offers.map((o) => {
          const I = OFFER_ICONS[o]!;
          return (
            <li key={o} className="flex items-center gap-1">
              <I className="w-3.5" /> {t(`offer.${o}`)}
            </li>
          );
        })}
      </ul>
      <p className="text-[11px] text-gray-400 dark:text-gray-400">{t('coach.hint')}</p>
    </section>
  );
};

export default CoachOrder;

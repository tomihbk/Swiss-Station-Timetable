import { useId, useState, type ReactNode } from 'react';
import type { BoardType, Situation, StopEvent } from '../api/types';
import { useI18n, type Translate } from '../i18n';
import { approachProgress, cardStops, minutesUntil, stopsProgress } from '../lib/progress';
import { formatDay, formatDuration, formatTime, minutesBetween } from '../lib/time';
import CoachOrder from './CoachOrder';
import ProgressLine from './ProgressLine';
import Tooltip from './Tooltip';
import TransportIcon from './TransportIcon';

/** opentransportdata.swiss cookbook: display delays from 3 min for rail, from 1 min for other modes */
export const isDelayed = (event: StopEvent): boolean => event.stop.delayMinutes >= (event.line.mode === 'rail' ? 3 : 1);

const ARROW = '⟶';

interface TripProps {
  event: StopEvent;
  type: BoardType;
  /** Client clock driving countdowns and the progress line */
  now?: number;
  /** Board for "now" (countdowns make sense) rather than a chosen time */
  live?: boolean;
  /** Disruptions that concern this trip */
  situations?: Situation[];
  /** Board station (SLOID); needed for the coach order */
  stationId?: string;
  /** One dense row, like the departure screens in big stations */
  compact?: boolean;
}

const Status = ({ event, t }: { event: StopEvent; t: Translate }) => {
  const delayed = isDelayed(event);
  return (
    <span className={event.cancelled || delayed ? 'text-red-500' : 'text-green-600 dark:text-green-500'}>
      {event.cancelled ? t('trip.cancelled') : delayed ? `+${event.stop.delayMinutes} min` : t('trip.onTime')}
    </span>
  );
};

const Countdown = ({ minutes, t }: { minutes?: number; t: Translate }) => {
  if (minutes === undefined || minutes < 0 || minutes >= 60) return null;
  return <span className="tabular-nums">{minutes === 0 ? t('trip.now') : t('trip.in', { n: minutes })}</span>;
};

const WarningIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden>
    <path
      fillRule="evenodd"
      d="M8.26 3.1a2 2 0 0 1 3.48 0l6.02 10.7A2 2 0 0 1 16.02 17H3.98a2 2 0 0 1-1.74-3.2L8.26 3.1zM10 7a1 1 0 0 0-1 1v3a1 1 0 1 0 2 0V8a1 1 0 0 0-1-1zm0 8a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2z"
      clipRule="evenodd"
    />
  </svg>
);

const Chevron = ({ open }: { open: boolean }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={`w-5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden>
    <path fillRule="evenodd" d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" clipRule="evenodd" />
  </svg>
);

const Trip = ({ event, type, now = Date.now(), live = false, situations = [], stationId, compact = false }: TripProps) => {
  const isDeparture = type === 'departure';
  const { t } = useI18n();
  const detailsId = useId();
  const [open, setOpen] = useState(false);

  const { stop, origin, destination, line } = event;
  const platform = stop.platform.estimated ?? stop.platform.planned;
  const duration = formatDuration(minutesBetween(origin?.time.planned, destination?.time.planned));
  const other = isDeparture ? destination : origin;
  const minutes = live && !event.cancelled ? minutesUntil(event, now) : undefined;
  const hasDisruption = situations.length > 0;
  const coachOrder = !!(event.coachOrder && stationId && !event.cancelled);
  // Only trains get the details panel; buses, trams, boats etc. stay a plain card
  const isTrain = line.mode === 'rail';
  const hasDetails = isTrain && coachOrder;
  // e.g. "Limited train service between Bern and Burgdorf.": a warning sign after the direction, the text in its tooltip.
  // Inside the phone card's button the sign must not take focus itself (the tap still shows the tooltip).
  const disruptionText = hasDisruption ? situations.map((s) => s.summary ?? t('board.disruption')).join(' · ') : undefined;
  const disruption = (size: string, insideButton = false) =>
    disruptionText && (
      <Tooltip text={disruptionText} focusable={!insideButton}>
        <WarningIcon className={`${size} text-amber-500`} />
      </Tooltip>
    );

  // What changed on the route: the skipped stops when the timetable names them, else only that it changed
  const skipped = event.cancelled ? [] : (event.skippedStops ?? []);
  const hasRouteNote = !event.cancelled && (skipped.length > 0 || event.deviation);
  const routeNote = (className: string, insideButton = false) => {
    if (!hasRouteNote) return null;
    const label = skipped.length
      ? t('trip.skips', { stop: skipped[0] }) + (skipped.length > 1 ? ` +${skipped.length - 1}` : '')
      : t('trip.routeChange');
    const detail = skipped.length ? t('trip.skipsAll', { stops: skipped.join(', ') }) : t('trip.routeChangeHint');
    return (
      <Tooltip text={detail} focusable={!insideButton} className="min-w-0">
        <span className={`cursor-help text-amber-600 dark:text-amber-400 underline decoration-dotted underline-offset-2 ${className}`}>{label}</span>
      </Tooltip>
    );
  };

  // origin, this stop, terminus; two columns when the trip starts or ends here
  const columns = cardStops(event);
  const stopsRow = (className: string) => (
    <div className={`grid ${columns.length === 3 ? 'grid-cols-3' : 'grid-cols-2'} gap-2 py-2 ${className}`}>
      {columns.map((c) => (
        <div key={c === stop ? 'here' : c.id ?? c.name} className={`flex flex-col items-center text-center ${c === stop ? 'font-semibold' : ''}`}>
          {c.name}
          <div className="tabular-nums">{formatTime(c.time.planned)}</div>
        </div>
      ))}
    </div>
  );

  const platformText = (platform || line.mode === 'rail') && (
    <span className={stop.platform.changed ? 'text-red-500 font-semibold' : ''}>
      {platform ?? 'NA'}
      {stop.platform.changed && ` · ${t('trip.platformChange')}`}
    </span>
  );

  const toggle = (children: ReactNode, className: string) =>
    isTrain ? (
      <button type="button" aria-expanded={open} aria-controls={detailsId} onClick={() => setOpen(!open)} className={className}>
        {children}
      </button>
    ) : (
      <div className={className.replace(/ (cursor-pointer|hover:\S+)/g, '')}>{children}</div>
    );

  const details = open && isTrain && (
    <div id={detailsId} className="border-t border-gray-100 dark:border-gray-600 px-3 md:px-6 pb-3 space-y-3">
      {stopsRow('md:hidden text-xs')}
      {coachOrder && (
        <div className="md:mt-3">
          <CoachOrder event={event} stationId={stationId!} platform={platform} />
        </div>
      )}
    </div>
  );

  // List view: one plain row per trip, like the screens in big stations. The red line runs from the
  // origin to this station (the terminus doesn't matter here) and doubles as the row's bottom border.
  if (compact)
    return (
      <article className={`dark:text-gray-100 text-sm ${event.cancelled ? 'bg-red-50/60 dark:bg-red-950/30' : ''}`}>
        <div className="flex w-full items-center gap-2 md:gap-3 px-3 py-2">
          <span className={`w-12 shrink-0 font-display text-base font-bold tabular-nums ${event.cancelled ? 'line-through text-gray-400' : ''}`}>
            {formatTime(stop.time.planned)}
          </span>
          <span className="flex w-16 shrink-0 items-center gap-1">
            <TransportIcon mode={line.mode} className="w-4 shrink-0 fill-current text-blue-600 dark:text-blue-300" />
            <span className="truncate rounded bg-red-100 px-1.5 text-xs font-bold italic text-red-700 dark:bg-red-700 dark:text-gray-100">{line.name}</span>
          </span>
          <span className="flex min-w-0 flex-1 items-center">
            <span className="flex min-w-0 items-center gap-1.5 font-semibold">
              {!isDeparture && <span className="text-xs font-normal text-gray-500 dark:text-gray-300">{t('trip.from')}</span>}
              <span className="truncate">{other?.name ?? '–'}</span>
              {disruption('w-4')}
              {routeNote('truncate text-xs font-normal')}
            </span>
          </span>
          <span className={`w-10 shrink-0 text-center font-bold tabular-nums ${stop.platform.changed ? 'text-red-500' : ''}`}>
            {platform ?? (line.mode === 'rail' ? 'NA' : '')}
          </span>
          <span className="flex w-20 shrink-0 flex-col items-end text-xs leading-tight">
            <span className="font-bold">
              <Status event={event} t={t} />
            </span>
            <span className="text-gray-500 dark:text-gray-300">
              <Countdown minutes={minutes} t={t} />
            </span>
          </span>
        </div>
        <ProgressLine progress={approachProgress(event, now)} />
      </article>
    );

  return (
    <article
      className={`bg-white dark:bg-gray-700 dark:text-gray-100 mx-auto w-11/12 md:w-4/6 flex flex-col drop-shadow-md rounded-xl overflow-hidden text-sm my-3 md:my-5 ${
        event.cancelled ? 'border-2 border-red-600 border-dotted' : ''
      }`}
    >
      {/* Phones: only what is needed to catch the train; the rest is one tap away */}
      {toggle(
        <>
          <span className="flex w-14 shrink-0 flex-col items-center gap-1">
            <TransportIcon mode={line.mode} className="w-8 fill-current bg-blue-100 text-blue-600 dark:text-gray-100 dark:bg-blue-600 p-1.5 rounded-lg" />
            <span className="max-w-full truncate text-red-700 bg-red-100 dark:text-gray-100 dark:bg-red-700 px-2 rounded-full font-bold italic text-xs">
              {line.name}
            </span>
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="flex items-center gap-1.5 font-display text-base font-bold">
              {!isDeparture && <span className="font-secondary text-xs font-normal text-gray-500 dark:text-gray-300">{t('trip.from')}</span>}
              <span className="truncate">{other?.name ?? '–'}</span>
              {disruption('w-4', isTrain)}
            </span>
            <span className="text-xs text-gray-600 dark:text-gray-300">
              {platformText && (
                <>
                  {t('trip.platformShort')} {platformText}
                </>
              )}
              {hasRouteNote && (
                <>
                  {platformText && ' · '}
                  {routeNote('', isTrain)}
                </>
              )}
            </span>
          </span>
          <span className="flex shrink-0 flex-col items-end">
            <span className={`text-lg font-bold tabular-nums ${event.cancelled ? 'line-through text-gray-400' : ''}`}>{formatTime(stop.time.planned)}</span>
            <span className="text-xs font-bold">
              <Status event={event} t={t} />
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-300">
              <Countdown minutes={minutes} t={t} />
            </span>
          </span>
          {isTrain && (
            <span className="text-gray-400">
              <Chevron open={open} />
            </span>
          )}
        </>,
        'md:hidden flex w-full items-center gap-3 p-3 text-left cursor-pointer',
      )}

      {/* Tablets and desktops: the full card */}
      <div className="hidden md:grid grid-cols-6 px-0 pt-4 pb-2">
        <h2 className="col-span-6 mx-auto mb-3 px-2 text-center text-2xl font-bold font-display dark:text-white flex items-center gap-2">
          {isDeparture ? `${stop.name} ${ARROW} ${destination?.name ?? '–'}` : `${origin?.name ?? '–'} ${ARROW} ${stop.name}`}
          {disruption('w-5')}
        </h2>
        <div className="flex flex-col justify-center items-center">
          <TransportIcon mode={line.mode} className="w-12 fill-current bg-blue-100 text-blue-600 dark:text-gray-100 dark:bg-blue-600 p-2 rounded-lg" />
          <div className="text-red-700 bg-red-100 dark:text-gray-100 dark:bg-red-700 px-3 rounded-full font-bold italic mt-2 text-center">{line.name}</div>
        </div>
        <div className="col-span-4 flex flex-col">
          <div className="flex flex-row flex-wrap justify-center content-center text-center py-3 h-full bg-gray-100 dark:bg-gray-600 rounded-xl">
            <div className="min-w-1/2">
              {isDeparture ? t('type.departure') : t('type.arrival')} : <span className="font-semibold tabular-nums">{formatTime(stop.time.planned)}</span>
            </div>
            <div className="min-w-1/2">
              {platformText ? (
                <>
                  {t('trip.platform')} : <span className="font-semibold">{platformText}</span>
                </>
              ) : (
                <>
                  {t('trip.duration')} : <span className="font-semibold">{duration ?? '–'}</span>
                </>
              )}
            </div>
            <div className="min-w-1/2">
              {t('trip.date')} : <span className="font-semibold">{formatDay(event.operatingDay)}</span>
            </div>
            <div className="min-w-1/2">
              {t('trip.line')} : <span className="font-semibold">{line.name}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-center items-center gap-0.5 font-bold text-base text-center">
          <Status event={event} t={t} />
          {routeNote('text-xs font-semibold')}
          <span className="text-xs font-normal text-gray-500 dark:text-gray-300">
            <Countdown minutes={minutes} t={t} />
          </span>
          {hasDetails &&
            toggle(
              <>
                {open ? t('trip.hideDetails') : t('trip.details')}
                <Chevron open={open} />
              </>,
              'mt-1 inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-gray-600 cursor-pointer',
            )}
        </div>
      </div>

      {/* On phones the line is the card's last row: leave room for the dot, which overflow-hidden would cut */}
      {/* Phones: the line ends at this station, like the list view. Desktops: origin, this stop and terminus, each marked.
          On phones the line is the card's last row: pb-2 leaves room for the dot, which overflow-hidden would cut */}
      <div className="md:hidden pb-2">
        <ProgressLine progress={approachProgress(event, now)} />
      </div>
      <div className="hidden md:block">
        <ProgressLine {...stopsProgress(event, now)} />
      </div>
      {stopsRow('hidden md:grid')}

      {details}
    </article>
  );
};

export default Trip;

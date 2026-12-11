import type { BoardType, StopEvent } from '../api/types';
import { useI18n } from '../i18n';
import { formatDay, formatDuration, formatTime, minutesBetween } from '../lib/time';
import { journeyProgress } from '../lib/progress';
import ProgressLine from './ProgressLine';
import TransportIcon from './TransportIcon';

/** opentransportdata.swiss cookbook: display delays from 3 min for rail, from 1 min for other modes */
export const isDelayed = (event: StopEvent): boolean => event.stop.delayMinutes >= (event.line.mode === 'rail' ? 3 : 1);

const ARROW = '⟶';

const Trip = ({ event, type, now = Date.now() }: { event: StopEvent; type: BoardType; now?: number }) => {
  const isDeparture = type === 'departure';
  const { t } = useI18n();
  const { stop, origin, destination, line } = event;
  const platform = stop.platform.estimated ?? stop.platform.planned;
  const duration = formatDuration(minutesBetween(origin?.time.planned, destination?.time.planned));
  const showDestination = destination && destination.id !== stop.id;
  const delayed = isDelayed(event);

  return (
    <article
      className={`bg-white p-3 pl-1 pt-4 md:pb-1 md:px-0 dark:bg-gray-700 mx-auto w-11/12 md:w-4/6 flex flex-col drop-shadow-md rounded-xl overflow-hidden text-sm my-5 ${
        event.cancelled ? 'border-2 border-red-600 border-dotted' : ''
      }`}
    >
      <div className="grid grid-cols-4 md:grid-cols-6 md:mb-2">
        <h2 className="col-span-4 md:col-span-6 mx-auto mb-3 px-2 text-center text-lg md:text-2xl font-bold font-display dark:text-white">
          {isDeparture ? `${stop.name} ${ARROW} ${destination?.name ?? '–'}` : `${origin?.name ?? '–'} ${ARROW} ${stop.name}`}
        </h2>
        <div className="flex flex-col justify-center items-center">
          <TransportIcon mode={line.mode} className="w-12 fill-current bg-blue-100 text-blue-600 dark:text-gray-100 dark:bg-blue-600 p-2 rounded-lg" />
          <div className="text-red-700 bg-red-100 dark:text-gray-100 dark:bg-red-700 px-3 rounded-full font-bold italic mt-2 text-center">
            {line.name}
          </div>
        </div>
        <div className="col-span-3 md:col-span-4 flex flex-col">
          <div className="flex flex-row flex-wrap justify-center content-center sm:text-center py-3 h-full bg-gray-100 dark:bg-gray-600 rounded-xl">
            <div className="min-w-1/2">
              {isDeparture ? t('type.departure') : t('type.arrival')} : <span className="font-semibold">{formatTime(stop.time.planned)}</span>
            </div>
            <div className="min-w-1/2">
              {platform || line.mode === 'rail' ? (
                <>
                  {t('trip.platform')} :{' '}
                  <span className={`font-semibold ${stop.platform.changed ? 'text-red-500' : ''}`}>
                    {platform ?? 'NA'}
                    {stop.platform.changed && ` | ${t('trip.platformChange')}`}
                  </span>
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
        <div
          className={`col-span-4 md:col-span-1 flex flex-col justify-center items-center mt-3 md:mt-0 font-bold text-base ${
            event.cancelled || delayed ? 'text-red-500' : 'text-green-500'
          }`}
        >
          {event.cancelled ? t('trip.cancelled') : delayed ? `+${stop.delayMinutes} min` : t('trip.onTime')}
          {event.deviation && !event.cancelled && <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">{t('trip.routeChange')}</span>}
        </div>
      </div>

      <div className="-ml-1 -mr-3 -mb-3 mt-3 md:m-0">
        <ProgressLine progress={journeyProgress(event, now)} />
      </div>
      <div className={`hidden md:grid ${origin && showDestination ? 'grid-cols-3' : 'grid-cols-2'} py-2`}>
        {origin && (
          <div className="mx-auto flex flex-col justify-center items-center text-center">
            {origin.name}
            <div>{formatTime(origin.time.planned)}</div>
          </div>
        )}
        <div className="mx-auto flex flex-col justify-center items-center text-center font-semibold">
          {stop.name}
          <div>{formatTime(stop.time.planned)}</div>
        </div>
        {showDestination && (
          <div className="mx-auto flex flex-col justify-center items-center text-center">
            {destination.name}
            <div>{formatTime(destination.time.planned)}</div>
          </div>
        )}
      </div>
    </article>
  );
};

export default Trip;

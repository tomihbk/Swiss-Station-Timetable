import { useState } from 'react';
import { Link } from 'react-router';
import { ApiError, fetchNearbyStations } from '../api/client';
import type { Language, NearbyStation } from '../api/types';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n/messages';
import { boardUrl, DEFAULT_LIMIT } from '../lib/boardQuery';
import TransportIcon from './TransportIcon';

type State =
  | { status: 'idle' }
  | { status: 'locating' }
  | { status: 'loading' }
  | { status: 'done'; stops: NearbyStation[] }
  | { status: 'error'; message: MessageKey };

const formatDistance = (meters: number, lang: Language) =>
  meters < 1000
    ? new Intl.NumberFormat(lang, { style: 'unit', unit: 'meter', maximumFractionDigits: 0 }).format(Math.max(10, Math.round(meters / 10) * 10))
    : new Intl.NumberFormat(lang, { style: 'unit', unit: 'kilometer', maximumFractionDigits: 1 }).format(meters / 1000);

const locate = () =>
  new Promise<GeolocationPosition>((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000 }),
  );

const PinIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

/** Locating the device and loading the stops around it; shared by the button and the list. */
export function useNearbyStops() {
  const { lang } = useI18n();
  const [state, setState] = useState<State>({ status: 'idle' });
  const busy = state.status === 'locating' || state.status === 'loading';

  const find = async () => {
    if (!('geolocation' in navigator)) return setState({ status: 'error', message: 'nearby.unavailable' });
    setState({ status: 'locating' });
    let position: GeolocationPosition;
    try {
      position = await locate();
    } catch (err) {
      const denied = (err as GeolocationPositionError).code === 1; // PERMISSION_DENIED
      return setState({ status: 'error', message: denied ? 'nearby.denied' : 'nearby.unavailable' });
    }
    setState({ status: 'loading' });
    try {
      const stops = await fetchNearbyStations(position.coords.latitude, position.coords.longitude, lang);
      setState({ status: 'done', stops });
    } catch (err) {
      // the API rejects positions outside Switzerland with a 400
      setState({ status: 'error', message: err instanceof ApiError && err.status === 400 ? 'nearby.outside' : 'nearby.error' });
    }
  };

  return { state, busy, find };
}

type Nearby = ReturnType<typeof useNearbyStops>;

/** Round pin button, made to sit inside the search field. */
export const LocateButton = ({ nearby }: { nearby: Nearby }) => {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={nearby.find}
      disabled={nearby.busy}
      aria-label={t('nearby.button')}
      title={t('nearby.button')}
      className="flex size-12 items-center justify-center rounded-full text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-gray-500 disabled:opacity-70 cursor-pointer transition duration-200"
    >
      <PinIcon className={`w-6 ${nearby.busy ? 'animate-pulse' : ''}`} />
    </button>
  );
};

/** What the location button found: the closest stops, each opening its departure board. */
const NearbyStops = ({ nearby }: { nearby: Nearby }) => {
  const { lang, t } = useI18n();
  const { state } = nearby;
  if (state.status === 'idle') return null;

  return (
    <section className="mx-auto mb-4 w-10/12 md:w-9/12 lg:w-6/12 font-secondary text-gray-800 dark:text-gray-100" aria-live="polite">
      {state.status === 'locating' && <p className="text-center text-sm text-gray-600 dark:text-gray-300">{t('nearby.locating')}</p>}

      {state.status === 'error' && (
        <p role="alert" className="text-center text-sm text-red-700 dark:text-red-300">
          {t(state.message)}
        </p>
      )}

      {state.status === 'loading' && (
        <div className="space-y-2" aria-hidden>
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-14 rounded-xl bg-white/70 dark:bg-gray-700/60 animate-pulse" />
          ))}
        </div>
      )}

      {state.status === 'done' && (
        <div>
          <h2 className="mb-2 px-1 font-display text-xl font-bold">{t('nearby.title')}</h2>
          {state.stops.length === 0 ? (
            <p className="text-sm text-gray-600 dark:text-gray-300">{t('nearby.none')}</p>
          ) : (
            <ul className="overflow-hidden rounded-xl bg-white dark:bg-gray-700 shadow-md divide-y divide-gray-100 dark:divide-gray-600">
              {state.stops.map((s) => (
                <li key={s.id}>
                  <Link
                    to={boardUrl({ stop: s.id, name: s.name, type: 'departure', limit: DEFAULT_LIMIT })}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-red-50 dark:hover:bg-gray-600 transition duration-150"
                  >
                    <span className="flex gap-1 text-blue-600 dark:text-blue-300">
                      {(s.modes ?? ['bus']).slice(0, 2).map((m) => (
                        <TransportIcon key={m} mode={m} className="w-5 fill-current" />
                      ))}
                    </span>
                    <span className="flex-1 font-semibold">{s.name}</span>
                    <span className="text-sm tabular-nums text-gray-500 dark:text-gray-300">{formatDistance(s.distance, lang)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
};

export default NearbyStops;

import { useEffect } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import RefreshIcon from '../images/refresh.svg?react';
import { fetchStationboard } from '../api/client';
import HomeButton from '../components/HomeButton';
import Map from '../components/Map';
import RefreshBar from '../components/RefreshBar';
import SearchFilter from '../components/SearchFilter';
import Situations from '../components/Situations';
import Trip from '../components/Trip';
import { useAsync } from '../hooks/useAsync';
import { useNow } from '../hooks/useNow';
import { useI18n } from '../i18n';
import { fromSearchParams, toSearchParams } from '../lib/boardQuery';

const Trips = () => {
  const [searchParams] = useSearchParams();
  const { lang, t } = useI18n();
  const now = useNow(15_000);
  const params = fromSearchParams(searchParams);
  const key = params ? `${lang}|${toSearchParams({ ...params, name: undefined }).toString()}` : null;

  const board = useAsync((signal) => fetchStationboard(params!, lang, signal), key);

  // No automatic refresh: it would spend API quota on boards nobody looks at. Users press refresh.
  const { reload } = board;

  useEffect(() => window.scrollTo(0, 0), [key]);

  if (!params) return <Navigate to="/" replace />;

  const data = board.data;
  const stationName = data?.station.name ?? params.name ?? '';
  const kind = params.type === 'departure' ? t('board.departures') : t('board.arrivals');
  const title = stationName ? `${stationName} | ${kind}` : kind;

  return (
    <div className="dark:text-gray-200 font-secondary w-full h-full rounded-2xl">
      <title>{`${title} – ${t('app.title')}`}</title>
      <HomeButton />
      {data?.station.coordinates ? (
        <Map title={title} label={stationName} position={[data.station.coordinates.latitude, data.station.coordinates.longitude]} />
      ) : (
        <div className="h-[30vh] rounded-b-[2em] bg-gray-200 dark:bg-gray-700 flex items-end p-5">
          <span className="font-display text-4xl md:text-6xl font-bold">{title}</span>
        </div>
      )}
      <SearchFilter key={key} params={params} onRefresh={reload} />
      {data && <RefreshBar updatedAt={board.updatedAt} loading={board.loading} onRefresh={reload} />}
      {data && <Situations situations={data.situations} />}

      {board.error ? (
        <div role="alert" className="mx-auto w-5/6 md:w-4/6 my-8 rounded-xl bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-200 p-6 text-center">
          <p className="font-bold text-lg">{t('board.error')}</p>
          <p className="mt-1 text-sm">{board.error.message}</p>
          <button onClick={reload} className="mt-4 rounded-lg bg-red-700 text-white px-4 py-2 font-bold hover:bg-red-600 cursor-pointer">
            {t('board.retry')}
          </button>
        </div>
      ) : !data ? (
        <div className="text-center my-12">
          <RefreshIcon className="w-24 mx-auto mb-4 animate-spin bg-green-600 dark:bg-green-700 p-3 rounded-full text-gray-100" />
          <span className="text-xl">{t('board.loading')}</span>
        </div>
      ) : data.events.length === 0 ? (
        <p className="text-center my-12 text-xl">{t(params.type === 'departure' ? 'board.empty.departure' : 'board.empty.arrival')}</p>
      ) : (
        <div className={`pb-10 transition-opacity ${board.loading ? 'opacity-60' : ''}`}>
          {data.events.map((event) => (
            <Trip
              key={event.id}
              event={event}
              type={data.type}
              now={now}
              live={!params.time}
              stationId={data.station.id}
              situations={data.situations.filter((s) => event.situationIds.includes(s.id))}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Trips;

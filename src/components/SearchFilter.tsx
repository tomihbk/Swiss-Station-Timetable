import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import type { BoardType } from '../api/types';
import { RESULT_OPTIONS, toSearchParams, type BoardParams } from '../lib/boardQuery';
import { useI18n } from '../i18n';
import { swissNow } from '../lib/time';
import ClockIcon from '../images/clock.svg?react';
import DirectionIcon from '../images/direction.svg?react';
import DocumentIcon from '../images/document.svg?react';
import SearchIcon from '../images/search.svg?react';

const fieldClass =
  'appearance-none bg-white dark:bg-gray-600 px-6 pr-16 rounded-lg text-sm border-2 border-transparent focus:border-blue-500 dark:focus:border-gray-200 outline-none w-full h-14 transition duration-300 cursor-pointer';
const iconClass = 'absolute right-0 top-0 text-gray-500 dark:text-gray-300 w-5 mt-4 mr-7 pointer-events-none';

interface SearchFilterProps {
  params: BoardParams;
  /** Called instead of navigating when nothing changed */
  onRefresh: () => void;
}

const SearchFilter = ({ params, onRefresh }: SearchFilterProps) => {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [time, setTime] = useState(params.time?.slice(11, 16) ?? swissNow().time);
  const [type, setType] = useState<BoardType>(params.type);
  const [limit, setLimit] = useState(params.limit);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const now = swissNow();
    const day = params.time?.slice(0, 10) ?? now.date;
    const isNow = day === now.date && time === now.time;
    const next = toSearchParams({ ...params, type, limit, time: isNow ? undefined : `${day}T${time}` });
    const current = toSearchParams(params);
    if (next.toString() === current.toString()) onRefresh();
    else navigate(`/trips?${next}`, { replace: true });
  };

  return (
    <form onSubmit={submit} className="lg:sticky lg:top-0 z-[500]">
      <div className="pt-2 mx-auto my-6 text-gray-800 dark:text-gray-50 drop-shadow-md w-10/12 font-secondary">
        <div className="flex flex-row flex-wrap justify-center gap-3 relative mb-6 mx-auto w-full lg:w-8/12">
          <div className="relative min-w-[250px]">
            <input type="time" aria-label={t('field.time')} value={time} className={fieldClass} onChange={(e) => setTime(e.currentTarget.value)} />
            <ClockIcon className={`${iconClass} stroke-current`} />
          </div>
          <div className="relative min-w-[250px]">
            <select aria-label={t('field.direction')} className={fieldClass} value={type} onChange={(e) => setType(e.currentTarget.value as BoardType)}>
              <option value="departure">{t('type.departure')}</option>
              <option value="arrival">{t('type.arrival')}</option>
            </select>
            <DirectionIcon className={`${iconClass} fill-current`} />
          </div>
          <div className="relative min-w-[250px]">
            <select aria-label={t('field.results')} className={fieldClass} value={limit} onChange={(e) => setLimit(Number(e.currentTarget.value))}>
              {RESULT_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {t('results.count', { n })}
                </option>
              ))}
            </select>
            <DocumentIcon className={`${iconClass} stroke-current`} />
          </div>
          <div className="relative flex items-center justify-center">
            <button
              type="submit"
              aria-label={t('apply')}
              title={t('apply')}
              className="bg-green-600 dark:bg-green-700 p-3 rounded-full text-gray-100 hover:bg-green-500 cursor-pointer transition duration-300"
            >
              <SearchIcon className="w-7 fill-current" />
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default SearchFilter;

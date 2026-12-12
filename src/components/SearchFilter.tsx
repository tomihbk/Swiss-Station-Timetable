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

// Phones: one compact row without icons. Larger screens: the roomy fields with icons.
const fieldClass =
  'appearance-none bg-white dark:bg-gray-600 px-3 md:px-6 md:pr-16 rounded-lg text-xs md:text-sm border-2 border-transparent focus:border-blue-500 dark:focus:border-gray-200 outline-none w-full h-11 md:h-14 transition duration-300 cursor-pointer';
const iconClass = 'hidden md:block absolute right-0 top-0 text-gray-500 dark:text-gray-300 w-5 mt-4 mr-7 pointer-events-none';
const cellClass = 'relative min-w-0 flex-1 md:max-w-[250px]';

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
    <form onSubmit={submit} className="lg:sticky lg:top-0 z-[500] lg:bg-gray-100/85 lg:dark:bg-gray-800/85 lg:backdrop-blur-sm">
      <div className="pt-2 mx-auto my-4 md:my-6 lg:my-0 lg:py-3 text-gray-800 dark:text-gray-50 drop-shadow-md w-11/12 md:w-10/12 font-secondary">
        <div className="flex flex-row justify-center gap-2 md:gap-3 relative md:mb-6 lg:mb-0 mx-auto w-full lg:w-9/12">
          <div className={cellClass}>
            <input type="time" aria-label={t('field.time')} value={time} className={fieldClass} onChange={(e) => setTime(e.currentTarget.value)} />
            <ClockIcon className={`${iconClass} stroke-current`} />
          </div>
          <div className={cellClass}>
            <select aria-label={t('field.direction')} className={fieldClass} value={type} onChange={(e) => setType(e.currentTarget.value as BoardType)}>
              <option value="departure">{t('type.departure')}</option>
              <option value="arrival">{t('type.arrival')}</option>
            </select>
            <DirectionIcon className={`${iconClass} fill-current`} />
          </div>
          <div className={cellClass}>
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
              className="bg-green-600 dark:bg-green-700 p-2.5 md:p-3 rounded-full text-gray-100 hover:bg-green-500 cursor-pointer transition duration-300"
            >
              <SearchIcon className="w-6 md:w-7 fill-current" />
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default SearchFilter;

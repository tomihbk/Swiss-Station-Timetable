import { useId, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import type { BoardType, Station } from '../api/types';
import { useStationSearch } from '../hooks/useStationSearch';
import { useI18n } from '../i18n';
import { DEFAULT_LIMIT, RESULT_OPTIONS, toSearchParams } from '../lib/boardQuery';
import { swissNow } from '../lib/time';
import SearchIcon from '../images/search.svg?react';
import CalendarIcon from '../images/calendar.svg?react';
import ClockIcon from '../images/clock.svg?react';
import DirectionIcon from '../images/direction.svg?react';
import DocumentIcon from '../images/document.svg?react';

const fieldClass =
  'appearance-none bg-white dark:bg-gray-600 px-6 pr-16 rounded-lg text-sm border-2 border-transparent focus:border-blue-500 dark:focus:border-gray-200 outline-none w-full h-20 transition duration-300 cursor-pointer';
const iconClass = 'absolute right-0 top-0 text-gray-500 dark:text-gray-300 w-5 mt-7 mr-7 pointer-events-none';

/** `accessory` sits inside the search field on the right, e.g. the "use my location" button. */
const SearchForm = ({ accessory }: { accessory?: ReactNode }) => {
  const navigate = useNavigate();
  const { t } = useI18n();
  const listId = useId();
  const initial = swissNow();

  const [text, setText] = useState('');
  const [station, setStation] = useState<Station>();
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [date, setDate] = useState(initial.date);
  const [time, setTime] = useState(initial.time);
  const [type, setType] = useState<BoardType>('departure');
  const [limit, setLimit] = useState(String(DEFAULT_LIMIT));

  const search = useStationSearch(station ? '' : text);
  const results = open ? (search.data ?? []) : [];

  const pick = (s: Station) => {
    setStation(s);
    setText(s.name);
    setOpen(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!results.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlight((h) => (h + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => (h - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      pick(results[highlight]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const chosen = station ?? search.data?.[0];
    if (!chosen) return;
    const now = swissNow();
    const isNow = date === now.date && time === now.time;
    navigate(
      `/trips?${toSearchParams({ stop: chosen.id, name: chosen.name, type, limit: Number(limit), time: isNow ? undefined : `${date}T${time}` })}`,
    );
  };

  return (
    <form onSubmit={submit}>
      <div className="flex flex-col pt-2 mx-auto my-12 text-gray-800 dark:text-gray-50 drop-shadow-md w-10/12 md:w-9/12 lg:w-10/12 font-secondary">
        <div className="relative mb-6 mx-auto w-full lg:w-6/12">
          <input
            className="bg-white dark:bg-gray-600 pl-14 pr-20 rounded-lg text-base border-2 border-transparent focus:border-blue-500 dark:focus:border-gray-200 outline-none w-full h-20 transition duration-300"
            type="search"
            aria-label={t('search.label')}
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-activedescendant={results.length ? `${listId}-${highlight}` : undefined}
            required
            value={text}
            placeholder={t('search.placeholder')}
            onChange={(e) => {
              setText(e.currentTarget.value);
              setStation(undefined);
              setOpen(true);
              setHighlight(0);
            }}
            onKeyDown={onKeyDown}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            autoComplete="off"
          />
          <SearchIcon
            className={`pointer-events-none absolute left-5 top-10 -translate-y-1/2 w-5 text-gray-500 dark:text-gray-300 ${search.loading ? 'animate-pulse' : ''}`}
          />
          {accessory && <div className="absolute right-3 top-10 -translate-y-1/2">{accessory}</div>}

          {results.length > 0 && (
            <ul
              id={listId}
              role="listbox"
              aria-label={t('search.results')}
              className="absolute top-full mt-2 z-30 w-full max-h-96 overflow-auto hide-scrollbar bg-white dark:bg-gray-600 rounded-xl p-2"
            >
              {results.map((s, i) => (
                <li
                  id={`${listId}-${i}`}
                  key={s.id}
                  role="option"
                  aria-selected={i === highlight}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(s)}
                  onMouseEnter={() => setHighlight(i)}
                  className={`cursor-pointer p-4 rounded-lg transition duration-150 ${
                    i === highlight ? 'bg-blue-100 text-blue-700 dark:bg-gray-500 dark:text-gray-50' : ''
                  }`}
                >
                  {s.name}
                </li>
              ))}
            </ul>
          )}
          {open && !search.loading && text.trim().length >= 2 && search.data?.length === 0 && (
            <p className="absolute top-full mt-2 w-full rounded-xl bg-white dark:bg-gray-600 p-4 text-center text-sm">{t('search.none')}</p>
          )}
          {search.error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{t('search.unavailable', { message: search.error.message })}</p>}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-4 w-full mx-auto lg:w-6/12">
          <div className="relative">
            <input type="date" aria-label={t('field.date')} value={date} required className={fieldClass} onChange={(e) => setDate(e.currentTarget.value)} />
            <CalendarIcon className={`${iconClass} stroke-current`} />
          </div>
          <div className="relative">
            <input type="time" aria-label={t('field.time')} value={time} required className={fieldClass} onChange={(e) => setTime(e.currentTarget.value)} />
            <ClockIcon className={`${iconClass} stroke-current`} />
          </div>
          <div className="relative">
            <select required aria-label={t('field.direction')} className={fieldClass} value={type} onChange={(e) => setType(e.currentTarget.value as BoardType)}>
              <option value="departure">{t('type.departure')}</option>
              <option value="arrival">{t('type.arrival')}</option>
            </select>
            <DirectionIcon className={`${iconClass} fill-current`} />
          </div>
          <div className="relative">
            <select required aria-label={t('field.results')} className={fieldClass} value={limit} onChange={(e) => setLimit(e.currentTarget.value)}>
              {RESULT_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {t('results.count', { n })}
                </option>
              ))}
            </select>
            <DocumentIcon className={`${iconClass} stroke-current`} />
          </div>
          <div className="relative md:col-span-2 mt-2">
            <button
              type="submit"
              className="bg-green-600 dark:bg-green-700 px-6 rounded-lg text-gray-100 font-bold hover:bg-green-500 cursor-pointer w-full h-12 transition duration-300"
            >
              {t('search.submit')}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default SearchForm;

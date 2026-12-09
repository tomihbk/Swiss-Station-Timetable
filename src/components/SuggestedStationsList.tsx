import { useNavigate } from 'react-router';
import { BaselSBB, Bern, Geneve, Lausanne, ZurichHB } from '../images/main-stations';
import { DEFAULT_LIMIT, toSearchParams } from '../lib/boardQuery';
import SuggestedStation from './SuggestedStation';

const STATIONS = [
  { id: '8507000', name: 'Bern', imageUrl: Bern },
  { id: '8500010', name: 'Basel SBB', imageUrl: BaselSBB },
  { id: '8501008', name: 'Genève', imageUrl: Geneve },
  { id: '8501120', name: 'Lausanne', imageUrl: Lausanne },
  { id: '8503000', name: 'Zürich HB', imageUrl: ZurichHB },
];

const SuggestedStationsList = () => {
  const navigate = useNavigate();
  return (
    <div className="relative flex flex-wrap justify-center z-10 dark:opacity-90">
      {STATIONS.map((s) => (
        <SuggestedStation
          key={s.id}
          title={s.name}
          imageUrl={s.imageUrl}
          onClick={() => navigate(`/trips?${toSearchParams({ stop: s.id, name: s.name, type: 'departure', limit: DEFAULT_LIMIT })}`)}
        />
      ))}
    </div>
  );
};

export default SuggestedStationsList;

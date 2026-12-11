import NearbyStops, { LocateButton, useNearbyStops } from '../components/NearbyStops';
import SearchForm from '../components/SearchForm';
import SuggestedStationsList from '../components/SuggestedStationsList';
import { useI18n } from '../i18n';

const Home = () => {
  const { t } = useI18n();
  const nearby = useNearbyStops();
  return (
    <main className="home-bg flex-1 w-full min-h-screen flex flex-col justify-center pt-20 pb-12 md:py-12">
      <title>{t('app.title')}</title>
      <h1 className="text-red-700 dark:text-red-600 font-display font-black text-5xl md:text-6xl text-center px-4">
        {t('app.title')}
      </h1>
      <p className="text-gray-600 text-lg text-center mt-4 font-secondary dark:text-gray-300 mx-2">
        {t('home.subtitle')}
      </p>
      <div className="mt-15 relative z-20">
        <SearchForm accessory={<LocateButton nearby={nearby} />} />
      </div>
      <div className="relative z-10">
        <NearbyStops nearby={nearby} />
      </div>
      <div className="mt-10 relative z-10">
        <SuggestedStationsList />
      </div>
    </main>
  );
};

export default Home;

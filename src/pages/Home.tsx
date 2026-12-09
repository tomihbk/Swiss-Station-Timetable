import SearchForm from '../components/SearchForm';
import SuggestedStationsList from '../components/SuggestedStationsList';

const Home = () => {
  return (
    <main>
      <title>Swiss Station Timetable</title>
      <h1 className="text-red-700 dark:text-red-600 font-display font-black text-5xl md:text-6xl text-center mt-16 md:mt-8 px-4">
        Swiss Station Timetable
      </h1>
      <p className="text-gray-600 text-lg text-center mt-4 font-secondary dark:text-gray-300 mx-2">
        Click on the suggested stations or use the search bar
      </p>
      <div className="mt-15 relative z-20">
        <SearchForm />
      </div>
      <div className="mt-10 relative z-10">
        <SuggestedStationsList />
      </div>
    </main>
  );
};

export default Home;

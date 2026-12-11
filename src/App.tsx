import { BrowserRouter, Route, Routes } from 'react-router';
import LanguageSwitcher from './components/LanguageSwitcher';
import ToggleTheme from './components/ToggleTheme';
import { I18nProvider } from './i18n';
import Home from './pages/Home';
import Trips from './pages/Trips';

function App() {
  return (
    <I18nProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col justify-center bg-gray-100 dark:bg-gray-800 transition duration-500">
          <div className="absolute z-[999] right-0 top-0 m-3 flex items-center gap-2">
            <LanguageSwitcher />
            <ToggleTheme />
          </div>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/trips" element={<Trips />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </div>
      </BrowserRouter>
    </I18nProvider>
  );
}

export default App;

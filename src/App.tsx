import { BrowserRouter, Route, Routes } from 'react-router';
import ToggleTheme from './components/ToggleTheme';
import Home from './pages/Home';
import Trips from './pages/Trips';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col justify-center bg-gray-100 dark:bg-gray-800 transition duration-500">
        <ToggleTheme />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/trips" element={<Trips />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;

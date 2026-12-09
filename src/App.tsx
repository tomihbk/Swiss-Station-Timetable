import Home from "./pages/Home";
import Trips from "./pages/Trips";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ToggleTheme from "./components/ToggleTheme";
import { Helmet } from "react-helmet-async";

function App(): React.ReactElement {
  return (
    <Router>
      <Helmet>
      </Helmet>
      <div className="min-h-screen flex flex-col justify-center bg-gray-100 dark:bg-gray-800 transition duration-500" >
        <ToggleTheme />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/trips" element={<Trips />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

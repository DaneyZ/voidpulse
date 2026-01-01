import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Release from './pages/Release';
import ReleaseConfirm from './pages/ReleaseConfirm';
import Poll from './pages/Poll';
import Consensus from './pages/Consensus';
import Privacy from './pages/Privacy';
import Stats from './pages/Stats';
import DevTools from './pages/DevTools';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/release" element={<Release />} />
        <Route path="/released" element={<ReleaseConfirm />} />
        <Route path="/poll" element={<Poll />} />
        <Route path="/consensus" element={<Consensus />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/stats" element={<Stats />} />
        <Route path="/dev-tools" element={<DevTools />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;


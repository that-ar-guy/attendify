import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { ClipboardList } from 'lucide-react';
import Home from './pages/Home';
import CreateAttendance from './pages/CreateAttendance';
import ViewAttendance from './pages/ViewAttendance';

function App() {
  return (
    <Router>
      <div className="app-container">
        <nav>
          <Link to="/" className="logo text-gradient">
            <ClipboardList size={28} />
            Attendify
          </Link>
        </nav>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={<CreateAttendance />} />
          <Route path="/view" element={<ViewAttendance />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

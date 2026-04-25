import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { ClipboardList, Settings } from 'lucide-react';
import Home from './pages/Home';
import CreateAttendance from './pages/CreateAttendance';
import ViewAttendance from './pages/ViewAttendance';
import Setup from './pages/Setup';

function AppContent() {
  const [configLoaded, setConfigLoaded] = useState(false);
  const [hasConfig, setHasConfig] = useState(false);
  const location = useLocation();

  useEffect(() => {
    fetch('http://localhost:5000/api/config')
      .then(res => res.json())
      .then(data => {
        if (data.classes && data.classes.length > 0 && data.subjects && data.subjects.length > 0) {
          setHasConfig(true);
        } else {
          setHasConfig(false);
        }
        setConfigLoaded(true);
      })
      .catch(err => {
        console.error(err);
        setConfigLoaded(true); // Always render even if errors so we can debug
      });
  }, [location.pathname]);

  if (!configLoaded) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'var(--text-muted)' }}>Loading application...</div>;
  }

  // Redirect to setup if no config
  if (!hasConfig && location.pathname !== '/setup') {
    return <Navigate to="/setup" replace />;
  }

  return (
    <div className="app-container">
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/" className="logo text-gradient">
          <ClipboardList size={28} />
          Attendify
        </Link>
        {hasConfig && (
          <Link to="/setup" className="btn btn-secondary" style={{ padding: '0.6rem', borderRadius: '50%' }} title="Settings">
            <Settings size={20} />
          </Link>
        )}
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create" element={<CreateAttendance />} />
        <Route path="/view" element={<ViewAttendance />} />
        <Route path="/setup" element={<Setup />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;

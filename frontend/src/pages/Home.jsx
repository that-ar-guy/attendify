import { Link } from 'react-router-dom';
import { PlusCircle, History } from 'lucide-react';

export default function Home() {
  return (
    <div className="glass-card animate-fade-in" style={{ textAlign: 'center', marginTop: '2rem' }}>
      <h1 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Welcome to Attendify</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '3rem', fontSize: '1.2rem' }}>
        The smarter way to track and manage student attendance.
      </p>
      
      <div className="grid-2" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <Link to="/create" className="btn" style={{ padding: '2rem', flexDirection: 'column', gap: '1rem' }}>
          <PlusCircle size={48} />
          Create New Attendance
        </Link>
        <Link to="/view" className="btn btn-secondary" style={{ padding: '2rem', flexDirection: 'column', gap: '1rem' }}>
          <History size={48} />
          View Previous Attendance
        </Link>
      </div>
    </div>
  );
}

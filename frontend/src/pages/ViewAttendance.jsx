import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Users } from 'lucide-react';

export default function ViewAttendance() {
  const [attendances, setAttendances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttendances = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/attendance');
        if (res.ok) {
          const data = await res.json();
          setAttendances(data.attendances);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAttendances();
  }, []);

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem', gap: '1rem' }}>
        <Link to="/" className="btn btn-secondary" style={{ padding: '0.5rem' }}>
          <ArrowLeft size={24} />
        </Link>
        <h2 className="text-gradient">Previous Records</h2>
      </div>

      {loading ? (
        <p>Loading records...</p>
      ) : attendances.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <Users size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h3>No Attendance Records Found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Create a new attendance record to see it here.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {attendances.map((record, i) => {
            const presents = Object.values(record.attendanceData || {}).filter(v => v !== false).length;
            const absents = Object.values(record.attendanceData || {}).filter(v => v === false).length;
            
            return (
              <div key={i} className="glass-card" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ marginBottom: '0.5rem' }}>{record.className} - {record.subject}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    Date: {record.date} | Period: {record.period}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: 'var(--success)', fontWeight: 'bold' }}>{presents} Present</div>
                  <div style={{ color: 'var(--danger)', fontWeight: 'bold' }}>{absents} Absent</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

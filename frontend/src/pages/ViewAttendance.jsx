import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Users, Edit2, Save, X, Trash2 } from 'lucide-react';

export default function ViewAttendance() {
  const [attendances, setAttendances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState(null);

  useEffect(() => {
    fetchAttendances();
  }, []);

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



  const getRollNumbers = (record) => {
    return Object.keys(record.attendanceData || {}).sort((a,b) => {
      const numA = parseInt(a);
      const numB = parseInt(b);
      if (!isNaN(numA) && !isNaN(numB)) {
        return numA - numB;
      }
      return a.localeCompare(b);
    });
  };

  const startEdit = (record) => {
    setEditingId(record.id);
    setEditFormData(JSON.parse(JSON.stringify(record))); // Deep copy
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditFormData(null);
  };

  const toggleAttendance = (roll) => {
    setEditFormData(prev => ({
      ...prev,
      attendanceData: {
        ...prev.attendanceData,
        [roll]: !prev.attendanceData[roll]
      }
    }));
  };

  const saveEdit = async () => {
    try {
      // If the record doesn't have an ID (old records before we added UUIDs), we cant update it easily via REST
      // But we just added UUIDs, so any new record will have them.
      if (!editFormData.id) {
        alert('This record does not have an ID. Cannot update old records.');
        return;
      }
      const res = await fetch(`http://localhost:5000/api/attendance/${editFormData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData)
      });
      if (res.ok) {
        const data = await res.json();
        setAttendances(prev => prev.map(a => a.id === data.data.id ? data.data : a));
        setEditingId(null);
        setEditFormData(null);
      } else {
        alert('Failed to update attendance.');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating. Make sure Flask backend is running.');
    }
  };

  const deleteAttendance = async (id) => {
    if (!confirm('Are you sure you want to delete this attendance record?')) return;
    
    try {
      const res = await fetch(`http://localhost:5000/api/attendance/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setAttendances(prev => prev.filter(a => a.id !== id));
      } else {
        alert('Failed to delete attendance.');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting. Make sure Flask backend is running.');
    }
  };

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
            const isEditing = editingId === record.id;
            const currentData = isEditing ? editFormData.attendanceData : record.attendanceData;
            const presents = Object.values(currentData || {}).filter(v => v !== false).length;
            const absents = Object.values(currentData || {}).filter(v => v === false).length;
            const hasId = !!record.id;
            
            return (
              <div key={record.id || i} className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <h3 style={{ marginBottom: '0.5rem' }}>{record.className} - {record.subject}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      Date: {record.date} | Period: {record.period}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <div style={{ color: 'var(--success)', fontWeight: 'bold' }}>{presents} Present</div>
                      <div style={{ color: 'var(--danger)', fontWeight: 'bold' }}>{absents} Absent</div>
                    </div>
                    {isEditing ? (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-secondary" onClick={cancelEdit} style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem' }}><X size={16} /> Cancel</button>
                        <button className="btn" onClick={saveEdit} style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem' }}><Save size={16} /> Save</button>
                      </div>
                    ) : hasId ? (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-secondary" onClick={() => startEdit(record)} style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem' }}>
                          <Edit2 size={16} /> Edit
                        </button>
                        <button className="btn btn-secondary" onClick={() => deleteAttendance(record.id)} style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem', color: 'var(--danger)', borderColor: 'rgba(255, 50, 50, 0.3)' }}>
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                    ) : (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>(Old record, non-editable)</div>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div className="animate-fade-in" style={{ marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem' }}>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                      Click on a roll number to toggle Present/Absent.
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))', gap: '0.5rem', maxHeight: '400px', overflowY: 'auto', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
                      {(() => {
                        const rolls = getRollNumbers(editFormData);
                        return rolls.map(roll => (
                          <button
                            key={roll}
                            onClick={() => toggleAttendance(roll)}
                            style={{
                              padding: '0.5rem',
                              border: 'none',
                              borderRadius: '4px',
                              background: editFormData.attendanceData[roll] ? 'var(--success)' : 'var(--danger)',
                              color: 'white',
                              cursor: 'pointer',
                              fontWeight: 'bold',
                              transition: 'background 0.2s'
                            }}
                          >
                            {roll}
                          </button>
                        ));
                      })()}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

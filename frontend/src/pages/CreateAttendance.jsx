import { useState, useEffect } from 'react';
import { ChevronRight, ChevronLeft, Check, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function CreateAttendance() {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const [config, setConfig] = useState({ classes: [], subjects: [] });
  
  const [formData, setFormData] = useState({
    className: '',
    date: new Date().toISOString().split('T')[0],
    period: '',
    subject: '',
    totalStudents: 60,
    attendanceData: {} // mapping roll num to status boolean
  });

  useEffect(() => {
    fetch('http://localhost:5000/api/config')
      .then(r => r.json())
      .then(d => {
        setConfig({ classes: d.classes || [], subjects: d.subjects || [] });
        setFormData(prev => {
          let initialClass = '';
          let initialStudents = 60;
          if (d.classes && d.classes.length > 0) {
             initialClass = `${d.classes[0].year} Year ${d.classes[0].name}`;
             initialStudents = d.classes[0].students;
          }
          return {
            ...prev,
            className: prev.className || initialClass,
            totalStudents: prev.className ? prev.totalStudents : initialStudents,
            subject: prev.subject || (d.subjects && d.subjects[0]) || ''
          };
        });
      })
      .catch(console.error);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updated = { ...prev, [name]: value };
      if (name === 'className') {
         const matchingClass = config.classes.find(c => `${c.year} Year ${c.name}` === value);
         if (matchingClass) {
             updated.totalStudents = matchingClass.students;
         }
      }
      return updated;
    });
  };

  const getRollNumbers = () => {
    let rolls = [];
    const numStudents = parseInt(formData.totalStudents) || 1;
    for (let i = 1; i <= numStudents; i++) {
        rolls.push(String(i));
    }
    return rolls;
  };

  const toggleAttendance = (roll) => {
    setFormData(prev => ({
      ...prev,
      attendanceData: {
        ...prev.attendanceData,
        [roll]: !prev.attendanceData[roll]
      }
    }));
  };

  // Default all to absent
  const initializeAttendance = () => {
    const rolls = getRollNumbers();
    const initData = {};
    rolls.forEach(r => initData[r] = false);
    setFormData(prev => ({ ...prev, attendanceData: initData }));
  };

  const nextStep = () => {
    if (step === 1) {
      initializeAttendance();
    }
    setStep(step + 1);
  };

  const submitAttendance = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        alert('Attendance Saved Successfully!');
        navigate('/');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving. Make sure Flask backend is running.');
    }
  };

  return (
    <div className="glass-card animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Create New Attendance</h2>
      
      <div className="step-indicator">
        <div className={`step-dot ${step >= 1 ? 'active' : ''}`}></div>
        <div className={`step-dot ${step >= 2 ? 'active' : ''}`}></div>
      </div>

      {step === 1 && (
        <div className="animate-fade-in">
          <h3>Step 1: Class Details</h3>
          <div className="grid-2" style={{ marginTop: '1.5rem' }}>
            <div className="form-group">
              <label>Class Name</label>
              <select name="className" className="input-field" value={formData.className} onChange={handleChange}>
                {config.classes.map((c, i) => {
                  const val = `${c.year} Year ${c.name}`;
                  return <option key={i} value={val}>{val}</option>;
                })}
              </select>
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" name="date" className="input-field" value={formData.date} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Period</label>
              <input type="text" name="period" className="input-field" value={formData.period} onChange={handleChange} placeholder="e.g., 2" />
            </div>
            <div className="form-group">
              <label>Subject</label>
              <select name="subject" className="input-field" value={formData.subject} onChange={handleChange}>
                {config.subjects.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="animate-fade-in">
          <h3>Step 2: Mark Attendance</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', marginTop: '1rem' }}>
            Click on a roll number to toggle Present/Absent. (Green = Present, Red = Absent)
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))', gap: '0.5rem', maxHeight: '400px', overflowY: 'auto', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
            {getRollNumbers().map(roll => (
                <button
                  key={roll}
                  onClick={() => toggleAttendance(roll)}
                  style={{
                    padding: '0.5rem',
                    border: 'none',
                    borderRadius: '4px',
                    background: formData.attendanceData[roll] ? 'var(--success)' : 'var(--danger)',
                    color: 'white',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    transition: 'background 0.2s'
                  }}
                >
                  {roll}
                </button>
            ))}
          </div>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
             <div style={{color: 'var(--success)'}}>Present: {Object.values(formData.attendanceData).filter(v => v === true).length}</div>
             <div style={{color: 'var(--danger)'}}>Absent: {Object.values(formData.attendanceData).filter(v => !v).length}</div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
        {step > 1 ? (
          <button className="btn btn-secondary" onClick={() => setStep(step - 1)}>
            <ChevronLeft size={20} /> Back
          </button>
        ) : <div></div>}
        
        {step < 2 ? (
          <button className="btn" onClick={nextStep}>
             Mark Attendance <ChevronRight size={20} />
          </button>
        ) : (
          <button className="btn" onClick={submitAttendance}>
            <Save size={20} /> Save Attendance
          </button>
        )}
      </div>
    </div>
  );
}

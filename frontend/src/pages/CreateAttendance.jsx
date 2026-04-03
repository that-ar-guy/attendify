import { useState } from 'react';
import { ChevronRight, ChevronLeft, Check, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function CreateAttendance() {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    className: '',
    date: new Date().toISOString().split('T')[0],
    period: '',
    subject: '',
    initialRoll: '16102101',
    totalStudents: 60,
    attendanceData: {} // mapping roll num to status boolean
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const getCommonPrefix = (strings) => {
    if (!strings || strings.length === 0) return '';
    let prefix = String(strings[0]);
    for (let i = 1; i < strings.length; i++) {
      while (String(strings[i]).indexOf(prefix) !== 0) {
        prefix = prefix.substring(0, prefix.length - 1);
        if (prefix === '') return '';
      }
    }
    return prefix;
  };

  const getRollNumbers = () => {
    let rolls = [];
    const initialRollStr = String(formData.initialRoll);
    const isNumeric = /^\d+$/.test(initialRollStr);
    const numStudents = parseInt(formData.totalStudents) || 1;
    
    if (isNumeric) {
      const initialNum = BigInt(initialRollStr);
      const padLen = initialRollStr.length;
      for (let i = 0; i < numStudents; i++) {
        rolls.push(String(initialNum + BigInt(i)).padStart(padLen, '0'));
      }
    } else {
      const initialNum = parseInt(initialRollStr) || 1;
      for (let i = 0; i < numStudents; i++) {
         rolls.push(String(initialNum + i));
      }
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
    if (step === 2) {
      initializeAttendance();
    }
    setStep(step + 1);
  };

  const submitAttendance = async () => {
    // In a real app we'd POST to Flask here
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
        <div className={`step-dot ${step >= 3 ? 'active' : ''}`}></div>
      </div>

      {step === 1 && (
        <div className="animate-fade-in">
          <h3>Step 1: Class Details</h3>
          <div className="grid-2" style={{ marginTop: '1.5rem' }}>
            <div className="form-group">
              <label>Class Name</label>
              <input type="text" name="className" className="input-field" value={formData.className} onChange={handleChange} placeholder="e.g., CS 101" />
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
              <input type="text" name="subject" className="input-field" value={formData.subject} onChange={handleChange} placeholder="e.g., Mathematics" />
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="animate-fade-in">
          <h3>Step 2: Roll Number Configuration</h3>
          <div className="grid-2" style={{ marginTop: '1.5rem' }}>
            <div className="form-group">
              <label>Initial Roll Number</label>
              <input type="text" name="initialRoll" className="input-field" value={formData.initialRoll} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Total Students</label>
              <input type="number" name="totalStudents" className="input-field" value={formData.totalStudents} onChange={handleChange} />
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="animate-fade-in">
          <h3>Step 3: Mark Attendance</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', marginTop: '1rem' }}>
            Click on a roll number to toggle Present/Absent. (Green = Present, Red = Absent)
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))', gap: '0.5rem', maxHeight: '400px', overflowY: 'auto', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
            {(() => {
              const rolls = getRollNumbers();
              const prefix = getCommonPrefix(rolls);
              return rolls.map(roll => (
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
                  {roll.substring(prefix.length) || roll}
                </button>
              ));
            })()}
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
        
        {step < 3 ? (
          <button className="btn" onClick={nextStep}>
            Continue <ChevronRight size={20} />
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

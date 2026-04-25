import { useState, useEffect } from 'react';
import { Plus, X, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Setup() {
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  
  const [baseClass, setBaseClass] = useState('');
  const [numberOfYears, setNumberOfYears] = useState(4);
  const [defaultStudents, setDefaultStudents] = useState(60);

  const [newSubject, setNewSubject] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    // Try fetching existing in case we're editing
    fetch('http://localhost:5000/api/config')
      .then(r => r.json())
      .then(d => {
        if (d.classes) setClasses(d.classes);
        if (d.subjects) setSubjects(d.subjects);
      })
      .catch(console.error);
  }, []);

  const getOrdinal = (n) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  const addClasses = () => {
    if (!baseClass) return;
    const numYears = parseInt(numberOfYears) || 1;
    const students = parseInt(defaultStudents) || 1;
    
    const newEntries = [];
    for (let i = 1; i <= numYears; i++) {
        // Only add if not strictly matching already
        const yearLabel = `${getOrdinal(i)}`;
        const exists = classes.some(c => c.name === baseClass && c.year === yearLabel);
        if (!exists) {
            newEntries.push({
                name: baseClass,
                year: yearLabel,
                students: students
            });
        }
    }
    
    if (newEntries.length > 0) {
        setClasses([...classes, ...newEntries]);
    }
    setBaseClass('');
  };

  const updateClassCapacity = (index, value) => {
    const newVal = parseInt(value) || 0;
    const updated = [...classes];
    updated[index].students = newVal;
    setClasses(updated);
  };

  const addSubject = () => {
    if (newSubject && !subjects.includes(newSubject)) {
      setSubjects([...subjects, newSubject]);
      setNewSubject('');
    }
  };

  const removeClass = (index) => {
    const updated = [...classes];
    updated.splice(index, 1);
    setClasses(updated);
  };

  const removeSubject = (s) => setSubjects(subjects.filter(x => x !== s));

  const handleSave = async () => {
    if (classes.length === 0 || subjects.length === 0) {
      alert("Please add at least one class and one subject.");
      return;
    }
    
    try {
      const res = await fetch('http://localhost:5000/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classes, subjects })
      });
      if (res.ok) {
        alert("Configuration saved!");
        // Reloading completely to allow App.jsx to pick up new state easily
        window.location.href = '/'; 
      }
    } catch(err) {
      console.error(err);
      alert("Failed to save config.");
    }
  };

  return (
    <div className="glass-card animate-fade-in" style={{ maxWidth: '800px', margin: '2rem auto' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--primary)' }}>Teacher Profile Setup</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', textAlign: 'center' }}>
        Please define the branches and subjects you teach. These act as dropdown selections when taking attendance.
      </p>

      <div style={{ marginBottom: '2.5rem' }}>
        <h3>Classes</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>Enter a branch name and the number of years it exists for to auto-generate the classes.</p>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '0.5rem', marginTop: '0.5rem', alignItems: 'end' }}>
          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>Base Name</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. CSE, Mechanical" 
              value={baseClass} 
              onChange={(e) => setBaseClass(e.target.value)} 
              onKeyDown={(e) => e.key === 'Enter' && addClasses()}
            />
          </div>
          <div>
             <label style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>Years</label>
             <input type="number" className="input-field" value={numberOfYears} min="1" max="10" onChange={(e)=>setNumberOfYears(e.target.value)} />
          </div>
          <div>
             <label style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>Students / yr</label>
             <input type="number" className="input-field" value={defaultStudents} min="1" onChange={(e)=>setDefaultStudents(e.target.value)} />
          </div>
          <button className="btn" onClick={addClasses} style={{ height: '42px' }}><Plus size={20} /></button>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1.5rem' }}>
          {classes.map((c, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.05)', padding: '0.5rem 1rem', borderRadius: '8px' }}>
              <div style={{ fontWeight: 'bold' }}>{c.year} Year {c.name}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Students:</label>
                  <input type="number" value={c.students} onChange={(e) => updateClassCapacity(i, e.target.value)} style={{ width: '60px', padding: '0.2rem', borderRadius: '4px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }} />
                </div>
                <X size={18} style={{ cursor: 'pointer', color: 'var(--danger)' }} onClick={() => removeClass(i)} />
              </div>
            </div>
          ))}
          {classes.length === 0 && <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No classes constructed yet.</span>}
        </div>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <h3>Subjects</h3>
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
          <input 
            type="text" 
            className="input-field" 
            placeholder="e.g. Mathematics, Programming" 
            value={newSubject} 
            onChange={(e) => setNewSubject(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addSubject()} 
          />
          <button className="btn" onClick={addSubject}><Plus size={20} /></button>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
          {subjects.map(s => (
            <div key={s} style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.1)', padding: '0.4rem 0.8rem', borderRadius: '20px', fontSize: '0.9rem' }}>
              {s}
              <X size={14} style={{ marginLeft: '0.5rem', cursor: 'pointer', color: 'var(--danger)' }} onClick={() => removeSubject(s)} />
            </div>
          ))}
          {subjects.length === 0 && <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No subjects added yet.</span>}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
        <button className="btn" onClick={handleSave} style={{ gap: '0.5rem' }}>
          <Save size={20} /> Save Configuration
        </button>
      </div>
    </div>
  );
}

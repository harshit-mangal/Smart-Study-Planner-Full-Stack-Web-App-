import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { Plus, Trash2 } from 'lucide-react';

const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState({ name: '', deadline: '', difficulty: 5, estimatedHours: '' });
  const [loading, setLoading] = useState(true);

  const fetchSubjects = async () => {
    try {
      const res = await api.get('/subjects');
      setSubjects(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/subjects', form);
      setForm({ name: '', deadline: '', difficulty: 5, estimatedHours: '' });
      fetchSubjects();
    } catch (error) {
      console.error(error);
    }
  };

  const deleteSubject = async (id) => {
    try {
      await api.delete(`/subjects/${id}`);
      fetchSubjects();
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <div className="text-center mt-2">Loading Subjects...</div>;

  return (
    <div className="grid grid-cols-2">
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 className="mb-2">Add New Subject</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Subject Name</label>
            <input type="text" className="form-control" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Deadline</label>
            <input type="date" className="form-control" value={form.deadline} onChange={e => setForm({...form, deadline: e.target.value})} required />
          </div>
          <div className="form-group flex gap-2">
            <div style={{ flex: 1 }}>
              <label>Difficulty (1-10)</label>
              <input type="number" min="1" max="10" className="form-control" value={form.difficulty} onChange={e => setForm({...form, difficulty: e.target.value})} required />
            </div>
            <div style={{ flex: 1 }}>
              <label>Estimated Hours</label>
              <input type="number" step="0.5" min="0.5" className="form-control" value={form.estimatedHours} onChange={e => setForm({...form, estimatedHours: e.target.value})} required />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            <Plus size={18} /> Add Subject
          </button>
        </form>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', maxHeight: '500px', overflowY: 'auto' }}>
        <h2 className="mb-2">Your Subjects</h2>
        {subjects.length === 0 ? (
          <p className="text-muted">No subjects added yet.</p>
        ) : (
          <div className="flex flex-col gap-1">
            {subjects.map(sub => (
              <div key={sub.id} className="glass-panel flex justify-between items-center" style={{ padding: '1rem', borderLeft: `4px solid var(--primary)` }}>
                <div>
                  <h4 style={{ margin: '0 0 0.25rem 0' }}>{sub.name}</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Deadline: {new Date(sub.deadline).toLocaleDateString()} • {sub.estimatedHours}h Total
                  </p>
                </div>
                <button onClick={() => deleteSubject(sub.id)} className="btn btn-danger" style={{ padding: '0.5rem' }}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Subjects;

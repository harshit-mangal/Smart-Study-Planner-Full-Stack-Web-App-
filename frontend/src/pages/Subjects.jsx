import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { Plus, Trash2, Edit2, X, Check } from 'lucide-react';

const TEMPLATES = [
  { name: 'Mathematics', difficulty: 7, estimatedHours: 20, daysFromNow: 14 },
  { name: 'Physics', difficulty: 8, estimatedHours: 25, daysFromNow: 21 },
  { name: 'English Literature', difficulty: 5, estimatedHours: 15, daysFromNow: 10 },
  { name: 'Computer Science', difficulty: 6, estimatedHours: 30, daysFromNow: 28 },
];

const defaultForm = { name: '', deadline: '', difficulty: 5, estimatedHours: '' };

const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState(null);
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
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSubjects();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/subjects/${editingId}`, form);
        setEditingId(null);
      } else {
        await api.post('/subjects', form);
      }
      setForm(defaultForm);
      fetchSubjects();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving subject');
    }
  };

  const startEdit = (sub) => {
    setEditingId(sub.id);
    setForm({
      name: sub.name,
      deadline: sub.deadline?.split('T')[0] || sub.deadline,
      difficulty: sub.difficulty,
      estimatedHours: sub.estimatedHours,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(defaultForm);
  };

  const applyTemplate = (tpl) => {
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + tpl.daysFromNow);
    setForm({
      name: tpl.name,
      deadline: deadline.toISOString().split('T')[0],
      difficulty: tpl.difficulty,
      estimatedHours: tpl.estimatedHours,
    });
  };

  const deleteSubject = async (id) => {
    if (!window.confirm('Delete this subject and its sessions?')) return;
    try {
      await api.delete(`/subjects/${id}`);
      fetchSubjects();
    } catch (error) {
      console.error(error);
    }
  };

  const getProgress = (sub) =>
    sub.estimatedHours > 0 ? Math.min(100, (sub.completedHours / sub.estimatedHours) * 100) : 0;

  const getDaysLeft = (deadline) => {
    const days = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    if (days < 0) return { text: `${Math.abs(days)}d overdue`, urgent: true };
    if (days === 0) return { text: 'Due today', urgent: true };
    if (days <= 3) return { text: `${days}d left`, urgent: true };
    return { text: `${days}d left`, urgent: false };
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header mb-2">
        <div>
          <h2>Subjects</h2>
          <p className="text-muted">Add courses, exams, or any learning goal</p>
        </div>
      </div>

      <div className="grid grid-cols-2">
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 className="mb-2">{editingId ? 'Edit Subject' : 'Add New Subject'}</h3>

          {!editingId && (
            <div className="template-chips mb-2">
              <span className="text-muted" style={{ fontSize: '0.85rem' }}>Quick add:</span>
              {TEMPLATES.map((tpl) => (
                <button key={tpl.name} type="button" className="chip" onClick={() => applyTemplate(tpl)}>
                  {tpl.name}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Subject Name</label>
              <input
                type="text"
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Calculus, AWS Certification"
                required
              />
            </div>
            <div className="form-group">
              <label>Deadline</label>
              <input
                type="date"
                className="form-control"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
            <div className="form-group flex gap-2">
              <div style={{ flex: 1 }}>
                <label>Difficulty (1–10)</label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  className="form-control range-input"
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                />
                <span className="text-muted" style={{ fontSize: '0.85rem' }}>{form.difficulty}/10</span>
              </div>
              <div style={{ flex: 1 }}>
                <label>Estimated Hours</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  className="form-control"
                  value={form.estimatedHours}
                  onChange={(e) => setForm({ ...form, estimatedHours: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="flex gap-1">
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                {editingId ? <><Check size={18} /> Update</> : <><Plus size={18} /> Add Subject</>}
              </button>
              {editingId && (
                <button type="button" onClick={cancelEdit} className="btn btn-secondary">
                  <X size={18} />
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="glass-panel" style={{ padding: '2rem', maxHeight: '600px', overflowY: 'auto' }}>
          <h3 className="mb-2">Your Subjects ({subjects.length})</h3>
          {subjects.length === 0 ? (
            <p className="text-muted">No subjects yet. Use a quick-add template or create your own.</p>
          ) : (
            <div className="flex flex-col gap-1">
              {subjects.map((sub) => {
                const days = getDaysLeft(sub.deadline);
                const progress = getProgress(sub);
                return (
                  <div key={sub.id} className="subject-card glass-panel">
                    <div className="flex justify-between items-start">
                      <div style={{ flex: 1 }}>
                        <h4>{sub.name}</h4>
                        <p className="text-muted" style={{ fontSize: '0.85rem' }}>
                          Difficulty {sub.difficulty}/10 &bull; {sub.completedHours}/{sub.estimatedHours}h
                        </p>
                        <span className={`deadline-badge ${days.urgent ? 'deadline-badge--urgent' : ''}`}>
                          {days.text}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => startEdit(sub)} className="btn btn-secondary btn-sm">
                          <Edit2 size={14} />
                        </button>
                        <button onClick={() => deleteSubject(sub.id)} className="btn btn-danger btn-sm">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="progress-bar mt-1">
                      <div className="progress-fill" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Subjects;

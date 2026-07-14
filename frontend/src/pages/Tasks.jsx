import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { Plus, Trash2, ArrowRight, ArrowLeft } from 'lucide-react';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    try {
      const res = await api.get('/tasks');
      setTasks(res.data);
    } catch (error) {
      console.error('Failed to fetch tasks', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTasks();
  }, []);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const res = await api.post('/tasks', { title, description });
      setTasks([...tasks, res.data]);
      setTitle('');
      setDescription('');
    } catch (error) {
      console.error('Failed to create task', error);
    }
  };

  const updateTaskStatus = async (id, newStatus) => {
    try {
      await api.put(`/tasks/${id}`, { status: newStatus });
      setTasks(tasks.map((t) => (t.id === id ? { ...t, status: newStatus } : t)));
    } catch (error) {
      console.error('Failed to update task', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(tasks.filter((t) => t.id !== id));
    } catch (error) {
      console.error('Failed to delete task', error);
    }
  };

  const getTasksByStatus = (status) => tasks.filter((t) => t.status === status);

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
          <h1>Task Board</h1>
          <p className="text-muted">Track assignments, readings, and to-dos alongside your study plan</p>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <h3>Add New Task</h3>
        <form onSubmit={handleCreateTask} className="flex gap-2" style={{ marginTop: '1rem', alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            <input
              type="text"
              className="form-control mb-2"
              placeholder="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <input
              type="text"
              className="form-control"
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ height: 'fit-content' }}>
            <Plus size={18} /> Add
          </button>
        </form>
      </div>

      <div className="kanban-board">
        {[
          { key: 'todo', label: 'To Do', color: 'var(--text-main)' },
          { key: 'in_progress', label: 'In Progress', color: 'var(--secondary)' },
          { key: 'done', label: 'Done', color: 'var(--success)' },
        ].map(({ key, label, color }) => (
          <div key={key} className="kanban-column">
            <div className="kanban-column-title">
              <span style={{ color }}>{label}</span>
              <span className="kanban-count">{getTasksByStatus(key).length}</span>
            </div>
            {getTasksByStatus(key).map((task) => (
              <div key={task.id} className={`task-card task-card--${key}`}>
                <h4 style={key === 'done' ? { textDecoration: 'line-through' } : {}}>{task.title}</h4>
                {task.description && (
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    {task.description}
                  </p>
                )}
                <div className="flex justify-between items-center" style={{ marginTop: '1rem' }}>
                  {key === 'todo' && (
                    <>
                      <button onClick={() => handleDelete(task.id)} className="btn btn-danger btn-sm">
                        <Trash2 size={14} />
                      </button>
                      <button onClick={() => updateTaskStatus(task.id, 'in_progress')} className="btn btn-primary btn-sm">
                        Start <ArrowRight size={14} />
                      </button>
                    </>
                  )}
                  {key === 'in_progress' && (
                    <>
                      <button onClick={() => updateTaskStatus(task.id, 'todo')} className="btn btn-secondary btn-sm">
                        <ArrowLeft size={14} /> Back
                      </button>
                      <button onClick={() => updateTaskStatus(task.id, 'done')} className="btn btn-primary btn-sm" style={{ background: 'var(--success)' }}>
                        Done <ArrowRight size={14} />
                      </button>
                    </>
                  )}
                  {key === 'done' && (
                    <>
                      <button onClick={() => updateTaskStatus(task.id, 'in_progress')} className="btn btn-secondary btn-sm">
                        <ArrowLeft size={14} /> Reopen
                      </button>
                      <button onClick={() => handleDelete(task.id)} className="btn btn-danger btn-sm">
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Tasks;

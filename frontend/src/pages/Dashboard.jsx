import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Calendar, Clock, BookOpen, Sparkles } from 'lucide-react';

const Dashboard = () => {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoursPerDay, setHoursPerDay] = useState(4);

  const fetchSchedule = async () => {
    try {
      const res = await api.get('/ai/schedule');
      setSchedule(res.data);
    } catch (error) {
      console.error('Error fetching schedule', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, []);

  const generateSchedule = async () => {
    setLoading(true);
    try {
      await api.post('/ai/generate', { hoursPerDay });
      await fetchSchedule();
    } catch (error) {
      alert(error.response?.data?.message || 'Error generating schedule');
      setLoading(false);
    }
  };

  const markComplete = async (id) => {
    try {
      await api.put(`/ai/session/${id}/complete`);
      fetchSchedule();
    } catch (error) {
      console.error('Error marking complete', error);
    }
  };

  // Group data for chart (total allocated hours per subject)
  const chartDataMap = {};
  schedule.forEach(session => {
    if (!chartDataMap[session.Subject.name]) {
      chartDataMap[session.Subject.name] = 0;
    }
    chartDataMap[session.Subject.name] += session.allocatedHours;
  });

  const chartData = Object.keys(chartDataMap).map(key => ({
    name: key,
    hours: chartDataMap[key]
  }));

  const colors = ['#8b5cf6', '#3b82f6', '#ec4899', '#10b981', '#f59e0b'];

  if (loading) return <div className="text-center mt-2">Loading Dashboard...</div>;

  return (
    <div className="dashboard">
      <div className="flex justify-between items-center mb-2">
        <h2>Your Study Overview</h2>
        <div className="flex gap-1 items-center">
          <input 
            type="number" 
            value={hoursPerDay} 
            onChange={(e) => setHoursPerDay(e.target.value)} 
            className="form-control" 
            style={{ width: '80px', padding: '0.5rem' }} 
            min="1" 
            max="24"
          />
          <button onClick={generateSchedule} className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
            <Sparkles size={16} /> AI Optimize
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 mb-2">
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div className="flex items-center gap-1 mb-2">
            <BookOpen className="text-primary" />
            <h3 style={{ margin: 0 }}>Total Sessions</h3>
          </div>
          <h1>{schedule.length}</h1>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div className="flex items-center gap-1 mb-2">
            <Calendar className="text-secondary" />
            <h3 style={{ margin: 0 }}>Completed</h3>
          </div>
          <h1>{schedule.filter(s => s.completed).length}</h1>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div className="flex items-center gap-1 mb-2">
            <Clock className="text-accent" />
            <h3 style={{ margin: 0 }}>Hours Planned</h3>
          </div>
          <h1>{schedule.reduce((acc, curr) => acc + curr.allocatedHours, 0).toFixed(1)}h</h1>
        </div>
      </div>

      <div className="grid grid-cols-2">
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 className="mb-2">Hours per Subject</h3>
          {chartData.length > 0 ? (
            <div style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" stroke="var(--text-muted)" />
                  <YAxis stroke="var(--text-muted)" />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }} />
                  <Bar dataKey="hours" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-muted">No data available. Generate a schedule first.</p>
          )}
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', maxHeight: '400px', overflowY: 'auto' }}>
          <h3 className="mb-2">Upcoming Schedule</h3>
          {schedule.length === 0 ? (
            <p className="text-muted">Your schedule is empty. Click AI Optimize to generate one.</p>
          ) : (
            <div className="flex flex-col gap-1">
              {schedule.map(session => (
                <div key={session.id} className="glass-panel flex justify-between items-center" style={{ padding: '1rem', opacity: session.completed ? 0.5 : 1 }}>
                  <div>
                    <h4 style={{ margin: '0 0 0.25rem 0' }}>{session.Subject.name}</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {session.date} • {session.allocatedHours} hours
                    </p>
                  </div>
                  {!session.completed ? (
                    <button onClick={() => markComplete(session.id)} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                      Mark Done
                    </button>
                  ) : (
                    <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>Done</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

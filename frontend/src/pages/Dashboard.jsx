import React, { useState, useEffect } from 'react';
import api from '../api/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import {
  Calendar,
  Clock,
  BookOpen,
  Sparkles,
  AlertTriangle,
  Lightbulb,
  CheckCircle,
  Target,
} from 'lucide-react';

const insightIcons = {
  warning: AlertTriangle,
  tip: Lightbulb,
  success: CheckCircle,
  info: Target,
};

const insightColors = {
  warning: 'var(--danger)',
  tip: 'var(--secondary)',
  success: 'var(--success)',
  info: 'var(--primary)',
};

const localDate = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const Dashboard = () => {
  const [schedule, setSchedule] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [hoursPerDay, setHoursPerDay] = useState(4);

  const fetchData = async () => {
    try {
      const [scheduleRes, statsRes] = await Promise.all([
        api.get('/ai/schedule'),
        api.get('/stats/dashboard'),
      ]);
      setSchedule(scheduleRes.data);
      setStats(statsRes.data);
      if (statsRes.data.preferences?.hoursPerDay) {
        setHoursPerDay(statsRes.data.preferences.hoursPerDay);
      }
    } catch (error) {
      console.error('Error fetching dashboard', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, []);

  const generateSchedule = async () => {
    setGenerating(true);
    try {
      await api.post('/ai/generate', { hoursPerDay: Number(hoursPerDay) });
      await fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error generating schedule');
    } finally {
      setGenerating(false);
    }
  };

  const markComplete = async (id) => {
    try {
      await api.put(`/ai/session/${id}/complete`);
      fetchData();
    } catch (error) {
      console.error('Error marking complete', error);
    }
  };

  const chartDataMap = {};
  schedule.forEach((session) => {
    const name = session.Subject?.name || 'Unknown';
    chartDataMap[name] = (chartDataMap[name] || 0) + session.allocatedHours;
  });

  const chartData = Object.entries(chartDataMap).map(([name, hours]) => ({ name, hours }));
  const colors = ['#8b5cf6', '#3b82f6', '#ec4899', '#10b981', '#f59e0b', '#06b6d4'];

  const today = localDate();
  const todaySessions = schedule.filter((s) => s.date === today);
  const upcoming = schedule.filter((s) => !s.completed).slice(0, 8);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h2>Your Study Overview</h2>
          <p className="text-muted">AI-optimized plan based on your deadlines and difficulty</p>
        </div>
        <div className="flex gap-1 items-center">
          <label className="sr-only" htmlFor="hours-per-day">Hours per day</label>
          <input
            id="hours-per-day"
            type="number"
            value={hoursPerDay}
            onChange={(e) => setHoursPerDay(e.target.value)}
            className="form-control"
            style={{ width: '80px', padding: '0.5rem' }}
            min="1"
            max="16"
            title="Hours you can study per day"
          />
          <button
            onClick={generateSchedule}
            className="btn btn-primary"
            style={{ padding: '0.5rem 1rem' }}
            disabled={generating}
          >
            <Sparkles size={16} /> {generating ? 'Optimizing...' : 'AI Optimize'}
          </button>
        </div>
      </div>

      {stats?.insights?.length > 0 && (
        <div className="insights-grid mb-2">
          {stats.insights.map((insight, i) => {
            const Icon = insightIcons[insight.type] || Lightbulb;
            return (
              <div key={i} className="insight-card glass-panel" style={{ borderLeftColor: insightColors[insight.type] }}>
                <Icon size={18} style={{ color: insightColors[insight.type], flexShrink: 0 }} />
                <p>{insight.message}</p>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-4 mb-2">
        <div className="stat-card glass-panel">
          <BookOpen className="text-primary" size={20} />
          <div>
            <span className="stat-label">Subjects</span>
            <h1>{stats?.totalSubjects || 0}</h1>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <Calendar className="text-secondary" size={20} />
          <div>
            <span className="stat-label">Completed</span>
            <h1>{stats?.completedSessions || 0}/{stats?.totalSessions || 0}</h1>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <Clock className="text-accent" size={20} />
          <div>
            <span className="stat-label">Today's Plan</span>
            <h1>{stats?.todayHours?.toFixed(1) || 0}h</h1>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <Target className="text-success" size={20} />
          <div>
            <span className="stat-label">Overall Progress</span>
            <h1>{stats?.progressPercent || 0}%</h1>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 mb-2">
        <div className="glass-panel chart-panel">
          <h3>Hours per Subject</h3>
          {chartData.length > 0 ? (
            <div style={{ height: '280px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }} />
                  <Bar dataKey="hours" radius={[4, 4, 0, 0]}>
                    {chartData.map((_, index) => (
                      <Cell key={index} fill={colors[index % colors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-muted empty-chart">Add subjects and generate a schedule to see charts.</p>
          )}
        </div>

        <div className="glass-panel chart-panel">
          <h3>7-Day Study Plan</h3>
          {stats?.weeklyPlan?.some((d) => d.planned > 0) ? (
            <div style={{ height: '280px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.weeklyPlan}>
                  <XAxis
                    dataKey="date"
                    stroke="var(--text-muted)"
                    fontSize={11}
                    tickFormatter={(d) => new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short' })}
                  />
                  <YAxis stroke="var(--text-muted)" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                    labelFormatter={(d) => new Date(d + 'T12:00:00').toLocaleDateString()}
                  />
                  <Bar dataKey="planned" name="Planned" fill="var(--primary)" radius={[4, 4, 0, 0]} opacity={0.7} />
                  <Bar dataKey="completed" name="Completed" fill="var(--success)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-muted empty-chart">Your weekly plan will appear here after optimization.</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2">
        <div className="glass-panel chart-panel">
          <h3>Subject Progress</h3>
          {stats?.subjectProgress?.length > 0 ? (
            <div className="progress-list">
              {stats.subjectProgress.map((sub) => (
                <div key={sub.id} className="progress-item">
                  <div className="flex justify-between items-center mb-1">
                    <span>{sub.name}</span>
                    <span className="text-muted" style={{ fontSize: '0.85rem' }}>
                      {sub.completedHours}/{sub.estimatedHours}h
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${Math.min(100, sub.progress)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted">No subjects yet. Head to Subjects to add some.</p>
          )}
        </div>

        <div className="glass-panel chart-panel schedule-panel">
          <h3>
            {todaySessions.length > 0 ? "Today's Sessions" : 'Upcoming Schedule'}
          </h3>
          {(todaySessions.length > 0 ? todaySessions : upcoming).length === 0 ? (
            <p className="text-muted">
              Your schedule is empty. Add subjects, then click <strong>AI Optimize</strong>.
            </p>
          ) : (
            <div className="session-list">
              {(todaySessions.length > 0 ? todaySessions : upcoming).map((session) => (
                <div
                  key={session.id}
                  className={`session-item ${session.completed ? 'session-item--done' : ''}`}
                >
                  <div>
                    <h4>{session.Subject?.name}</h4>
                    <p className="text-muted">
                      {session.date} &bull; {session.allocatedHours}h
                    </p>
                  </div>
                  {!session.completed ? (
                    <button
                      onClick={() => markComplete(session.id)}
                      className="btn btn-secondary btn-sm"
                    >
                      Done
                    </button>
                  ) : (
                    <span className="badge-success">Done</span>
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

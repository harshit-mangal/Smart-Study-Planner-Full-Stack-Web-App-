import React, { useState, useEffect, useContext } from 'react';
import api from '../api/api';
import { AuthContext } from '../context/AuthContext';
import { Settings as SettingsIcon, Save, User } from 'lucide-react';

const Settings = () => {
  const { user, updateUser } = useContext(AuthContext);
  const [form, setForm] = useState({
    name: '',
    hoursPerDay: 4,
    maxSessionHours: 2,
    skipWeekends: false,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm({
        name: user.name || '',
        hoursPerDay: user.hoursPerDay ?? 4,
        maxSessionHours: user.maxSessionHours ?? 2,
        skipWeekends: user.skipWeekends ?? false,
      });
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await api.put('/auth/preferences', {
        ...form,
        hoursPerDay: Number(form.hoursPerDay),
        maxSessionHours: Number(form.maxSessionHours),
      });
      updateUser(res.data);
      setMessage('Settings saved! Regenerate your schedule to apply changes.');
    } catch {
      setMessage('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <div>
          <h2><SettingsIcon size={24} /> Settings</h2>
          <p className="text-muted">Customize how the AI builds your study plan</p>
        </div>
      </div>

      <div className="grid grid-cols-2">
        <form onSubmit={handleSave} className="glass-panel" style={{ padding: '2rem' }}>
          <h3 className="mb-2">Study Preferences</h3>

          {user?.isGuest && (
            <div className="guest-banner mb-2">
              You're using a guest account. <a href="/register">Create an account</a> to save your data permanently.
            </div>
          )}

          <div className="form-group">
            <label>Display Name</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: '2.8rem' }}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Hours you can study per day</label>
            <input
              type="number"
              min="1"
              max="16"
              step="0.5"
              className="form-control"
              value={form.hoursPerDay}
              onChange={(e) => setForm({ ...form, hoursPerDay: e.target.value })}
            />
            <small className="text-muted">Used by AI to spread sessions across days</small>
          </div>

          <div className="form-group">
            <label>Max hours per session</label>
            <input
              type="number"
              min="0.5"
              max="4"
              step="0.5"
              className="form-control"
              value={form.maxSessionHours}
              onChange={(e) => setForm({ ...form, maxSessionHours: e.target.value })}
            />
            <small className="text-muted">Breaks long study blocks into focused chunks</small>
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={form.skipWeekends}
                onChange={(e) => setForm({ ...form, skipWeekends: e.target.checked })}
              />
              Skip weekends when scheduling
            </label>
          </div>

          {message && (
            <p className="settings-message" style={{ color: message.includes('Failed') ? 'var(--danger)' : 'var(--success)' }}>
              {message}
            </p>
          )}

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={18} /> {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </form>

        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 className="mb-2">How the AI Works</h3>
          <div className="ai-explainer">
            <p><strong>Priority Score</strong> = (Difficulty × Remaining Hours × Urgency) ÷ Days Left</p>
            <ul>
              <li>Harder subjects with less time get scheduled first</li>
              <li>Overdue deadlines get 2.5× urgency boost</li>
              <li>Sessions are split into {form.maxSessionHours}h chunks for focus</li>
              <li>Your daily limit of {form.hoursPerDay}h is respected</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;

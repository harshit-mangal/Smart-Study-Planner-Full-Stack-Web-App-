import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/api';
import { Mail, Key, Lock, ArrowRight, CheckCircle } from 'lucide-react';

const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data.message);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await api.post('/auth/reset-password', { email, otp, newPassword });
      setMessage(res.data.message);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="glass-panel" style={{ width: '100%', maxWidth: '420px', padding: '2.5rem 2rem' }}>
        <div className="text-center mb-2">
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Password Reset</h2>
          <p style={{ color: 'var(--text-muted)' }}>
            {step === 1 ? "Enter your email to receive an OTP." : "Enter the OTP sent to your email."}
          </p>
        </div>

        {error && <div className="glass-panel text-center mb-2" style={{ borderColor: 'var(--danger)', color: 'var(--danger)', padding: '0.75rem', fontSize: '0.9rem' }}>{error}</div>}
        {message && <div className="glass-panel text-center mb-2" style={{ borderColor: 'var(--success)', color: 'var(--success)', padding: '0.75rem', fontSize: '0.9rem' }}>{message}</div>}

        {step === 1 ? (
          <form onSubmit={handleSendOtp} style={{ marginTop: '1.5rem' }}>
            <div className="form-group" style={{ marginBottom: '2rem' }}>
              <label>Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="email" 
                  className="form-control" 
                  style={{ paddingLeft: '2.8rem' }}
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  placeholder="you@example.com"
                  required 
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }} disabled={loading}>
              {loading ? 'Sending...' : <><ArrowRight size={18} /> Send OTP</>}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} style={{ marginTop: '1.5rem' }}>
            <div className="form-group">
              <label>OTP Code</label>
              <div style={{ position: 'relative' }}>
                <Key size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  className="form-control" 
                  style={{ paddingLeft: '2.8rem', letterSpacing: '2px' }}
                  value={otp} 
                  onChange={(e) => setOtp(e.target.value)} 
                  placeholder="123456"
                  required 
                />
              </div>
            </div>
            <div className="form-group" style={{ marginBottom: '2rem' }}>
              <label>New Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="password" 
                  className="form-control" 
                  style={{ paddingLeft: '2.8rem' }}
                  value={newPassword} 
                  onChange={(e) => setNewPassword(e.target.value)} 
                  placeholder="••••••••"
                  required 
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }} disabled={loading}>
              {loading ? 'Resetting...' : <><CheckCircle size={18} /> Reset Password</>}
            </button>
          </form>
        )}

        <div className="text-center mt-2" style={{ marginTop: '2rem' }}>
          <Link to="/login" style={{ color: 'var(--text-muted)', fontSize: '0.9rem', transition: 'color 0.2s' }}>Back to Login</Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;

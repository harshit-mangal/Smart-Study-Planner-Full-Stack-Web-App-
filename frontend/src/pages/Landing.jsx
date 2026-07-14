import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  BookOpen,
  Sparkles,
  Calendar,
  BarChart3,
  User,
  LogIn,
  UserPlus,
  Zap,
} from 'lucide-react';

const features = [
  {
    icon: Sparkles,
    title: 'AI-Powered Scheduling',
    desc: 'Smart priority algorithm balances difficulty, deadlines, and your available hours.',
  },
  {
    icon: Calendar,
    title: 'Deadline Tracking',
    desc: 'Never miss an exam — subjects are ranked by urgency automatically.',
  },
  {
    icon: BarChart3,
    title: 'Progress Dashboard',
    desc: 'Visual charts and insights keep you motivated and on track.',
  },
];

const Landing = () => {
  const { loginAsGuest } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);

  const handleGuest = async () => {
    setLoading(true);
    try {
      await loginAsGuest();
      navigate('/');
    } catch {
      setLoading(false);
    }
  };

  return (
    <div className="landing">
      <div className="landing-hero">
        <div className="landing-badge">
          <Zap size={14} /> Free for students, professionals & lifelong learners
        </div>
        <h1>
          Study smarter with <span className="gradient-text">AI recommendations</span>
        </h1>
        <p className="landing-subtitle">
          Add your subjects, set deadlines, and get an optimized daily study plan.
          Track progress with charts — no account required to start.
        </p>

        <div className="landing-actions">
          <button onClick={handleGuest} className="btn btn-primary" disabled={loading}>
            <User size={18} /> {loading ? 'Starting...' : 'Try Free — No Sign Up'}
          </button>
          <Link to="/register" className="btn btn-secondary">
            <UserPlus size={18} /> Create Account
          </Link>
          <Link to="/login" className="btn btn-secondary">
            <LogIn size={18} /> Sign In
          </Link>
        </div>
      </div>

      <div className="landing-features">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <div key={feature.title} className="glass-panel landing-feature-card">
              <Icon className="text-primary" size={28} />
              <h3>{feature.title}</h3>
              <p>{feature.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="landing-steps glass-panel">
        <h2>Get started in 3 steps</h2>
        <ol>
          <li>
            <BookOpen size={18} /> Add subjects with deadlines and difficulty
          </li>
          <li>
            <Sparkles size={18} /> Click <strong>AI Optimize</strong> to generate your schedule
          </li>
          <li>
            <BarChart3 size={18} /> Mark sessions done and watch your progress grow
          </li>
        </ol>
      </div>
    </div>
  );
};

export default Landing;

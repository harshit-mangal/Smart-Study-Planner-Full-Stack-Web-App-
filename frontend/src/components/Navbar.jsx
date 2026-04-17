import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, LogOut, LayoutDashboard, ListTodo } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <BookOpen className="text-primary" />
        Smart Planner
      </Link>
      
      <div className="nav-links">
        {user ? (
          <>
            <Link to="/" className="nav-link flex items-center gap-1">
              <LayoutDashboard size={18} /> Dashboard
            </Link>
            <Link to="/subjects" className="nav-link flex items-center gap-1">
              <ListTodo size={18} /> Subjects
            </Link>
            <button onClick={handleLogout} className="btn btn-secondary flex items-center gap-1" style={{ padding: '0.4rem 0.8rem' }}>
              <LogOut size={16} /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/register" className="btn btn-primary">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

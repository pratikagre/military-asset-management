import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom';
import { Shield, LayoutDashboard, ShoppingCart, ArrowRightLeft, ClipboardList, LogOut } from 'lucide-react';
import api from './api';
import Dashboard from './components/Dashboard';
import Purchases from './components/Purchases';
import Transfers from './components/Transfers';
import Assignments from './components/Assignments';

const Login = ({ setAuth }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', { username, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setAuth(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1><Shield size={32} color="#3b82f6" /> Military Asset</h1>
        <p style={{marginBottom: '2rem', color: 'var(--text-secondary)'}}>Military Asset Management System</p>
        {error && <div style={{color: '#ef4444', marginBottom: '1rem'}}>{error}</div>}
        <form className="auth-form" onSubmit={handleLogin}>
          <div className="form-group">
            <label>Username</label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn-primary">Authenticate Securely</button>
        </form>
      </div>
    </div>
  );
};

const PrivateRoute = ({ children, isAuth }) => {
  return isAuth ? children : <Navigate to="/login" />;
};

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return <div style={{padding: '2rem', color: 'white'}}>
        <h1>Runtime Error Detected</h1>
        <pre style={{color: 'red'}}>{this.state.error?.toString()}</pre>
        <pre>{this.state.error?.stack}</pre>
      </div>;
    }
    return this.props.children;
  }
}

const Layout = ({ children, setAuth }) => {
  const user = JSON.parse(localStorage.getItem('user')) || {};
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuth(false);
    navigate('/login');
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <Shield size={24} color="#3b82f6" /> MAM System
        </div>
        <nav className="nav-links">
          <NavLink to="/" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`} end>
            <LayoutDashboard size={20} /> Dashboard
          </NavLink>
          {(user.role === 'Admin' || user.role === 'Logistics Officer' || user.role === 'Base Commander') && (
            <NavLink to="/purchases" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
              <ShoppingCart size={20} /> Purchases
            </NavLink>
          )}
          {(user.role === 'Admin' || user.role === 'Base Commander' || user.role === 'Logistics Officer') && (
            <NavLink to="/transfers" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
              <ArrowRightLeft size={20} /> Transfers
            </NavLink>
          )}
          <NavLink to="/assignments" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
            <ClipboardList size={20} /> Assignments
          </NavLink>
        </nav>
        <div className="user-profile">
          <div className="name">{user.username || 'System Admin'}</div>
          <div className="role">{user.role || 'Admin'} • {user.base || 'All'}</div>
          <button onClick={handleLogout} className="logout-btn"><LogOut size={16} style={{marginRight: '0.5rem', verticalAlign: 'middle'}}/> Logout</button>
        </div>
      </aside>
      <main className="main-content">
        <header className="topbar">
          <h2>Secure Intelligence Terminal</h2>
          <div style={{color: '#334155', fontWeight: 600}}>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
        </header>
        <div className="page-content">
          <ErrorBoundary>
            {children}
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
};

function App() {
  const [isAuth, setIsAuth] = useState(!!localStorage.getItem('token'));

  return (
    <ErrorBoundary>
      <Router>
      <Routes>
        <Route path="/login" element={!isAuth ? <Login setAuth={setIsAuth} /> : <Navigate to="/" />} />
        
        <Route path="/" element={<PrivateRoute isAuth={isAuth}><Layout setAuth={setIsAuth}><Dashboard /></Layout></PrivateRoute>} />
        <Route path="/purchases" element={<PrivateRoute isAuth={isAuth}><Layout setAuth={setIsAuth}><Purchases /></Layout></PrivateRoute>} />
        <Route path="/transfers" element={<PrivateRoute isAuth={isAuth}><Layout setAuth={setIsAuth}><Transfers /></Layout></PrivateRoute>} />
        <Route path="/assignments" element={<PrivateRoute isAuth={isAuth}><Layout setAuth={setIsAuth}><Assignments /></Layout></PrivateRoute>} />
      </Routes>
    </Router>
    </ErrorBoundary>
  );
}

export default App;

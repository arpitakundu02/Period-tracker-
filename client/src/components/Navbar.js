import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext, ThemeContext } from '../App';
import '../styles/Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo" onClick={closeMobileMenu}>
          <div className="logo-icon">
            <i className="fas fa-spa"></i>
          </div>
          <span>Bloom</span>
        </Link>

        <ul className={`nav-menu ${mobileMenuOpen ? 'active' : ''}`}>
          {user ? (
            <>
              <li>
                <Link to="/dashboard" className="nav-link" onClick={closeMobileMenu}>
                  <i className="fas fa-th-large"></i> Dashboard
                </Link>
              </li>
              <li>
                <Link to="/period" className="nav-link" onClick={closeMobileMenu}>
                  <i className="fas fa-tint"></i> Period
                </Link>
              </li>
              <li>
                <Link to="/phases" className="nav-link" onClick={closeMobileMenu}>
                  <i className="fas fa-moon"></i> Phases
                </Link>
              </li>
              <li>
                <Link to="/pcod" className="nav-link" onClick={closeMobileMenu}>
                  <i className="fas fa-heart"></i> PCOD/PCOS
                </Link>
              </li>
              <li>
                <Link to="/calendar" className="nav-link" onClick={closeMobileMenu}>
                  <i className="fas fa-calendar"></i> Calendar
                </Link>
              </li>
              <li>
                <Link to="/insights" className="nav-link" onClick={closeMobileMenu}>
                  <i className="fas fa-chart-pie"></i> Insights
                </Link>
              </li>
              {user.role === 'admin' && (
                <li>
                  <Link to="/admin" className="nav-link admin-link" onClick={closeMobileMenu}>
                    <i className="fas fa-shield-alt"></i> Admin
                  </Link>
                </li>
              )}
            </>
          ) : (
            <>
              <li>
                <Link to="/" className="nav-link" onClick={closeMobileMenu}>
                  Home
                </Link>
              </li>
              <li>
                <a href="#features" className="nav-link" onClick={closeMobileMenu}>
                  Features
                </a>
              </li>
              <li>
                <a href="#about" className="nav-link" onClick={closeMobileMenu}>
                  About
                </a>
              </li>
              <li>
                <Link to="/contact" className="nav-link" onClick={closeMobileMenu}>
                  Contact
                </Link>
              </li>
            </>
          )}
        </ul>

        <div className="nav-right">
          <button className="theme-toggle" onClick={toggleTheme} title="Toggle theme">
            <i className={`fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
          </button>

          {user ? (
            <div className="user-menu">
              <button className="btn-primary" onClick={handleLogout}>
                <i className="fas fa-sign-out-alt"></i> Logout
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn-secondary">
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Get Started
              </Link>
            </div>
          )}

          <button 
            className="mobile-toggle" 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <i className={`fas ${mobileMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

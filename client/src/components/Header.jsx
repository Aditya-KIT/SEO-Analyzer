import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart2, Menu, X } from 'lucide-react';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Analyze', to: '/analyze' },
    { label: 'Report', to: '/report' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setMenuOpen(false);
    window.location.href = '/login';
  };

  const isLoggedIn = !!localStorage.getItem('token');

  return (
    <header
      className={`header ${scrolled ? 'header--scrolled' : ''}`}
      id="main-header"
    >
      <div className="header__inner">
        {/* Logo */}
        <Link to="/" className="header__logo" id="logo-link">
          <span className="header__logo-icon">
            <BarChart2 size={22} strokeWidth={2.5} />
          </span>
          <div className="header__logo-text">
            <span className="header__site-name">Website Analyzer</span>
            <span className="header__tagline">Grow your website</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="header__nav" aria-label="Main navigation">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`header__nav-link ${location.pathname === link.to ? 'header__nav-link--active' : ''}`}
            >
              {link.label}
            </Link>
          ))}
          {isLoggedIn ? (
            <button onClick={handleLogout} className="header__nav-link" style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 'inherit' }}>
              Logout
            </button>
          ) : (
            <>
              <Link to="/login" className="header__nav-link">Login</Link>
              <Link to="/register" className="header__cta" id="header-cta-btn">
                Register
              </Link>
            </>
          )}
        </nav>

        {/* Mobile Toggle */}
        <button
          className="header__mobile-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          id="mobile-menu-toggle"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="header__mobile-menu">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`header__mobile-link ${location.pathname === link.to ? 'header__mobile-link--active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          {isLoggedIn ? (
            <button onClick={handleLogout} className="header__mobile-link" style={{ background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', fontSize: 'inherit' }}>
              Logout
            </button>
          ) : (
            <>
              <Link to="/login" className="header__mobile-link" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" className="header__mobile-cta" onClick={() => setMenuOpen(false)}>Register</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './admin.css';

export default function LayoutAdmin({ children, titulo }) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <div className="admin-wrapper">

      <aside className={`admin-sidebar ${collapsed ? 'collapsed' : ''}`}>
        <Link to="/panel" className="sidebar-brand">
          <span className="sidebar-brand-icon">🍳</span>
          <span className="sidebar-brand-text">
            El Bajadón
            <span className="sidebar-brand-sub">Panel Admin</span>
          </span>
        </Link>

        <nav className="sidebar-nav">
          <div className="sidebar-heading">Principal</div>

          <Link to="/panel" className={`sidebar-link ${isActive('/panel') ? 'active' : ''}`}>
            <i className="fas fa-gauge-high"></i>
            <span className="sidebar-link-text">Dashboard</span>
          </Link>

          <div className="sidebar-heading">Gestión</div>

          <Link to="/listarmesa" className={`sidebar-link ${isActive('/listarmesa') ? 'active' : ''}`}>
            <i className="fas fa-utensils"></i>
            <span className="sidebar-link-text">Mesas</span>
          </Link>

          <Link to="/horarios" className={`sidebar-link ${isActive('/horarios') ? 'active' : ''}`}>
            <i className="fas fa-clock"></i>
            <span className="sidebar-link-text">Horarios</span>
          </Link>

          <Link to="/gestionarmenu" className={`sidebar-link ${isActive('/gestionarmenu') ? 'active' : ''}`}>
            <i className="fas fa-book-open"></i>
            <span className="sidebar-link-text">Menú</span>
          </Link>

          <Link to="/clientes" className={`sidebar-link ${isActive('/clientes') ? 'active' : ''}`}>
            <i className="fas fa-users"></i>
            <span className="sidebar-link-text">Clientes</span>
          </Link>

          <Link to="/gestionarreservas" className={`sidebar-link ${isActive('/gestionarreservas') ? 'active' : ''}`}>
            <i className="fas fa-calendar-check"></i>
            <span className="sidebar-link-text">Reservas</span>
          </Link>

          <div className="sidebar-heading">Análisis</div>

          <Link to="/reportes" className={`sidebar-link ${isActive('/reportes') ? 'active' : ''}`}>
            <i className="fas fa-chart-column"></i>
            <span className="sidebar-link-text">Reportes</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <i className="fas fa-user-circle me-2"></i>
          Administrador
        </div>
      </aside>

      <div style={{ flex: 1 }}>
        <header className={`admin-topbar ${collapsed ? 'collapsed' : ''}`}>
          <button className="topbar-toggle" onClick={() => setCollapsed(!collapsed)}>
            <i className="fas fa-bars"></i>
          </button>
          <span className="topbar-title">{titulo}</span>
          <div className="topbar-user">
            <span className="d-none d-md-inline text-muted small">
              {JSON.parse(sessionStorage.getItem('usuario') || '{}').nombre || 'Admin'}
            </span>
            <div className="topbar-avatar">
              {(JSON.parse(sessionStorage.getItem('usuario') || '{}').nombre || 'AD').slice(0,2).toUpperCase()}
            </div>
            <a href="/login"
              className="btn btn-sm btn-outline-secondary ms-2"
              onClick={() => { sessionStorage.removeItem('token'); sessionStorage.removeItem('usuario'); }}>
              <i className="fas fa-sign-out-alt"></i>
            </a>
          </div>
        </header>

        <main className={`admin-content ${collapsed ? 'collapsed' : ''}`}>
          {children}
        </main>
      </div>

    </div>
  );
}

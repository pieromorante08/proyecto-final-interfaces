import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles.css';

export default function Navegacion() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container">
        <nav className="d-flex align-items-center justify-content-between">

          <Link to="/" className="brand text-decoration-none">
            <img src="/img/El Bajadón Logo Oficial.png" alt="El Bajadón" />
          </Link>

          <div className={`nav-links ${open ? 'nav-open' : ''}`}>
            <Link to="/"        className={isActive('/')         ? 'active-link' : ''} onClick={() => setOpen(false)}>Inicio</Link>
            <Link to="/historia" className={isActive('/historia') ? 'active-link' : ''} onClick={() => setOpen(false)}>Historia</Link>
            <Link to="/carta"   className={isActive('/carta')    ? 'active-link' : ''} onClick={() => setOpen(false)}>Carta</Link>
            <a href="tel:+5112470000" className="phone">✆ +51 (1) 247-0000</a>
            <Link to="/reserva" className="btn btn-reservar ms-2" onClick={() => setOpen(false)}>Reservar mesa</Link>
          </div>

          <button className="burger d-lg-none border-0 bg-transparent p-2" onClick={() => setOpen(!open)} aria-label="Menú">
            <span></span>
            <span></span>
            <span></span>
          </button>

        </nav>
      </div>
    </header>
  );
}

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './styles.css';

const API_BASE = 'http://localhost:8012/admin_restaurant/public/api';

export default function Footer() {
  const [horarios, setHorarios] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE}/horarios-publicos`)
      .then(r => r.json())
      .then(data => setHorarios(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  // Agrupar horarios por turno para mostrarlos ordenados
  const activos  = horarios.filter(h => h.turno !== 'Cerrado');
  const cerrados = horarios.filter(h => h.turno === 'Cerrado');
  const turnos = [...new Set(activos.map(h => h.turno).filter(Boolean))];

  return (
    <footer className="site-footer pt-5 pb-3">
      <div className="container">
        <div className="row gy-4">

          <div className="col-lg-4 col-md-12">
            <p className="footer-brand mb-2">El Bajadón</p>
            <p className="footer-text mb-3">
              Homenaje sensorial a la cocina criolla tradicional limeña en el corazón histórico
              de Barranco. Respeto al fogón, al insumo y a la tertulia de antaño.
            </p>
          </div>

          <div className="col-lg-2 col-md-4 col-6">
            <p className="footer-title">Enlaces rápidos</p>
            <ul className="list-unstyled footer-links">
              <li><Link to="/">Inicio</Link></li>
              <li><Link to="/historia">Nuestra Tradición</Link></li>
              <li><Link to="/carta">Carta &amp; Vinos</Link></li>
              <li><Link to="/reserva">Reservaciones</Link></li>
              <li><a href="#!">Salones Privados</a></li>
            </ul>
          </div>

          <div className="col-lg-3 col-md-4 col-6">
            <p className="footer-title">Ubicación &amp; Contacto</p>
            <p className="footer-text">
              Bajada de Baños 342,<br />
              Barranco, Lima 15063 - Perú<br /><br />
              T: +51 (1) 247-0000<br />
              E: reservas@elbajadon.pe
            </p>
          </div>

          <div className="col-lg-3 col-md-4 col-12">
            <p className="footer-title">Atención</p>
            <p className="footer-text">
              {horarios.length === 0 ? (
                <>
                  Almuerzo y cena<br />
                  <span className="footer-text muted">Consulta disponibilidad al reservar.</span>
                </>
              ) : (
                <>
                  {turnos.length > 0 ? turnos.join(' · ') : 'Atención según disponibilidad'}
                  {cerrados.length > 0 && (
                    <>
                      <br />
                      <span className="footer-text muted">
                        Cerrado: {cerrados.map(h => h.dia).join(', ')}.
                      </span>
                    </>
                  )}
                </>
              )}
            </p>
          </div>

        </div>

        <hr className="footer-line" />

        <div className="d-flex flex-wrap justify-content-between align-items-center footer-bottom">
          <span>© 2026 El Bajadón Restaurante Criollo. Todos los derechos reservados. Barranco, Lima.</span>
          <div className="mt-2 mt-md-0">
            <a href="#!">Términos &amp; Condiciones</a>
            <a href="#!">Política de Privacidad</a>
            <a href="#!">Libro de Reclamaciones</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import 'bootstrap/dist/css/bootstrap.min.css';

const API_BASE = 'http://localhost:8012/admin_restaurant/public/api';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm]       = useState({ email: '', password: '' });
  const [cargando, setCargando] = useState(false);
  const [verPass, setVerPass]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);

    try {
      const response = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Guardar token y datos del usuario en sessionStorage
        sessionStorage.setItem('token',   data.token);
        sessionStorage.setItem('usuario', JSON.stringify(data.usuario));
        navigate('/panel');
      } else {
        Swal.fire({
          icon:  'error',
          title: 'Acceso denegado',
          text:  data.message || 'Credenciales incorrectas',
        });
      }
    } catch {
      Swal.fire({
        icon:  'error',
        title: 'Error de conexión',
        text:  'No se pudo conectar con el servidor. Verifica que XAMPP esté activo.',
      });
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="bg-light min-vh-100 d-flex flex-column">
      <div className="flex-grow-1">
        <main>
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-lg-5">
                <div className="card shadow-lg border-0 rounded-4 mt-5">

                  <div className="card-header bg-dark text-white py-3 text-center">
                    <div className="fs-4 mb-1">🍳</div>
                    <h4 className="fw-bold mb-0">El Bajadón</h4>
                    <small className="text-white-50">Panel Administrativo</small>
                  </div>

                  <div className="card-body p-4">
                    <form onSubmit={handleSubmit}>
                      <div className="form-floating mb-3">
                        <input
                          className="form-control"
                          id="inputEmail"
                          type="email"
                          placeholder="admin@elbajadon.com"
                          value={form.email}
                          onChange={e => setForm({ ...form, email: e.target.value })}
                          required
                        />
                        <label htmlFor="inputEmail">Correo electrónico</label>
                      </div>

                      <div className="form-floating mb-3 position-relative">
                        <input
                          className="form-control"
                          id="inputPassword"
                          type={verPass ? 'text' : 'password'}
                          placeholder="Contraseña"
                          value={form.password}
                          onChange={e => setForm({ ...form, password: e.target.value })}
                          required
                        />
                        <label htmlFor="inputPassword">Contraseña</label>
                        <button
                          type="button"
                          className="btn btn-sm position-absolute end-0 top-50 translate-middle-y me-2 text-muted"
                          style={{ zIndex: 10, background: 'none', border: 'none' }}
                          onClick={() => setVerPass(!verPass)}
                          tabIndex={-1}>
                          <i className={`fas ${verPass ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                        </button>
                      </div>

                      <button
                        type="submit"
                        className="btn btn-dark w-100 py-2 fw-bold mt-2"
                        disabled={cargando}>
                        {cargando
                          ? <><i className="fas fa-spinner fa-spin me-2"></i>Verificando...</>
                          : 'Ingresar al Panel'}
                      </button>
                    </form>

                    <div className="mt-3 p-2 bg-light rounded small text-muted">
                      <i className="fas fa-info-circle me-1"></i>
                      <strong>Demo:</strong> admin@elbajadon.com / admin123
                    </div>
                  </div>

                  <div className="card-footer text-center py-3">
                    <small className="text-muted">
                      ¿Eres cliente? <a href="/" className="text-decoration-none">Volver al sitio</a>
                    </small>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      <footer className="py-3 bg-white border-top mt-auto">
        <div className="container text-center">
          <small className="text-muted">© 2026 El Bajadón · Panel Administrativo</small>
        </div>
      </footer>
    </div>
  );
}

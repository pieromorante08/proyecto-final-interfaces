import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import LayoutAdmin from './LayoutAdmin';
import ConfirmModal from './ConfirmModal';

const API_BASE = 'http://localhost:8012/admin_restaurant/public/api';

const CATEGORIAS = ['Principal', 'Entrada', 'Combo', 'Bebida', 'Postre'];

const platoVacio = { nombreplato: '', categoria: 'Principal', estadoplato: 1 };

const badgeEstado    = (e) => e === 1 ? 'success' : 'secondary';
const badgeCategoria = (c) => ({ Principal: 'primary', Entrada: 'info', Combo: 'warning', Bebida: 'secondary', Postre: 'danger' }[c] ?? 'dark');

export const GestionarMenu = () => {
  const [platos, setPlatos]           = useState([]);
  const [loading, setLoading]         = useState(true);
  const [filtro, setFiltro]           = useState('');
  const [modalAbierto, setModal]      = useState(false);
  const [platoActual, setPlatoActual] = useState(platoVacio);
  const [esNuevo, setEsNuevo]         = useState(false);
  const [confirmarId, setConfirmar]   = useState(null);
  const [guardando, setGuardando]     = useState(false);

  // Cargar platos desde la API
  useEffect(() => {
    fetch(`${API_BASE}/listarplatos`)
      .then(res => res.json())
      .then(data => {
        setPlatos(data);
        setLoading(false);
      })
      .catch(() => {
        Swal.fire('Error', 'No se pudo conectar con el servidor', 'error');
        setLoading(false);
      });
  }, []);

  const abrirNuevo = () => {
    setPlatoActual({ ...platoVacio });
    setEsNuevo(true);
    setModal(true);
  };

  const abrirEditar = (plato) => {
    setPlatoActual({ ...plato });
    setEsNuevo(false);
    setModal(true);
  };

  const cerrar = () => setModal(false);

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);

    try {
      if (esNuevo) {
        // POST - crear plato
        const response = await fetch(`${API_BASE}/saveplatos`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombreplato: platoActual.nombreplato,
            categoria: platoActual.categoria,
          }),
        });
        const result = await response.json();

        if (response.ok) {
          setPlatos(prev => [...prev, result.data]);
          Swal.fire({ icon: 'success', title: 'Éxito', text: result.message || 'Plato registrado correctamente' });
          cerrar();
        } else if (response.status === 422) {
          const errores = Object.values(result.errors || {}).flat().join('\n');
          Swal.fire({ icon: 'error', title: 'Error de validación', text: errores });
        } else {
          Swal.fire({ icon: 'error', title: 'Error', text: result.message || 'No se pudo registrar el plato' });
        }

      } else {
        // PUT - editar plato
        const response = await fetch(`${API_BASE}/platos/${platoActual.idplato}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombreplato: platoActual.nombreplato,
            categoria: platoActual.categoria,
          }),
        });
        const result = await response.json();

        if (response.ok) {
          setPlatos(prev => prev.map(p => p.idplato === platoActual.idplato ? { ...p, ...platoActual } : p));
          Swal.fire({ icon: 'success', title: 'Éxito', text: result.message || 'Plato actualizado correctamente' });
          cerrar();
        } else {
          Swal.fire({ icon: 'error', title: 'Error', text: result.message || 'No se pudo actualizar el plato' });
        }
      }
    } catch {
      Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo conectar con el servidor' });
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/platos/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();

      if (response.ok) {
        setPlatos(prev => prev.filter(p => p.idplato !== id));
        Swal.fire('Eliminado', data.message || 'Plato eliminado correctamente', 'success');
      } else {
        Swal.fire('Error', data.message || 'No se pudo eliminar el plato', 'error');
      }
    } catch {
      Swal.fire('Error', 'No se pudo conectar con el servidor', 'error');
    }
    setConfirmar(null);
  };

  const toggleEstado = (id) => {
    setPlatos(prev => prev.map(p =>
      p.idplato === id ? { ...p, estadoplato: p.estadoplato === 1 ? 0 : 1 } : p
    ));
  };

  const platosFiltrados = platos.filter(p =>
    (p.nombreplato || '').toLowerCase().includes(filtro.toLowerCase()) ||
    (p.categoria || '').toLowerCase().includes(filtro.toLowerCase())
  );

  if (loading) return (
    <LayoutAdmin titulo="Gestionar Menú">
      <p className="text-muted">Cargando platos...</p>
    </LayoutAdmin>
  );

  return (
    <LayoutAdmin titulo="Gestionar Menú">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0">Lista de Platos</h4>
        <button className="btn btn-primary btn-sm" onClick={abrirNuevo}>
          <i className="fas fa-plus me-1"></i> Nuevo Plato
        </button>
      </div>

      {/* Buscador */}
      <div className="mb-3" style={{ maxWidth: 320 }}>
        <input type="search" className="form-control form-control-sm"
          placeholder="Buscar por nombre o categoría..."
          value={filtro}
          onChange={e => setFiltro(e.target.value)} />
      </div>

      <div className="card border-0 shadow-sm rounded-3">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-dark">
                <tr>
                  <th className="ps-3">#</th>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {platosFiltrados.map((p, index) => (
                  <tr key={p.idplato}>
                    <td className="ps-3 text-muted">{index + 1}</td>
                    <td className="fw-semibold">{p.nombreplato}</td>
                    <td><span className={`badge bg-${badgeCategoria(p.categoria)}`}>{p.categoria}</span></td>
                    <td>
                      <div className="form-check form-switch mb-0">
                        <input className="form-check-input" type="checkbox"
                          checked={p.estadoplato === 1}
                          onChange={() => toggleEstado(p.idplato)} />
                        <label className={`form-check-label small text-${badgeEstado(p.estadoplato)}`}>
                          {p.estadoplato === 1 ? 'Activo' : 'Inactivo'}
                        </label>
                      </div>
                    </td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-1" onClick={() => abrirEditar(p)}>
                        <i className="fas fa-pen"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setConfirmar(p.idplato)}>
                        <i className="fas fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
                {platosFiltrados.length === 0 && (
                  <tr><td colSpan="5" className="text-center text-muted py-4">No se encontraron platos.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal crear / editar */}
      {modalAbierto && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-3">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">{esNuevo ? 'Nuevo Plato' : 'Editar Plato'}</h5>
                <button className="btn-close" onClick={cerrar}></button>
              </div>
              <form onSubmit={guardar}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label fw-semibold">Nombre del plato</label>
                      <input type="text" className="form-control" required
                        maxLength="100"
                        placeholder="Ej: Lomo Saltado al Pisco"
                        value={platoActual.nombreplato}
                        onChange={e => setPlatoActual({ ...platoActual, nombreplato: e.target.value })} />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold">Categoría</label>
                      <select className="form-select" value={platoActual.categoria}
                        onChange={e => setPlatoActual({ ...platoActual, categoria: e.target.value })}>
                        {CATEGORIAS.map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={cerrar}>Cancelar</button>
                  <button type="submit" className="btn btn-primary px-4" disabled={guardando}>
                    {guardando ? 'Guardando...' : 'Guardar Plato'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal confirmar eliminación */}
      {confirmarId && (
        <ConfirmModal
          mensaje="¿Eliminar este plato del menú?"
          onConfirm={() => eliminar(confirmarId)}
          onCancel={() => setConfirmar(null)}
        />
      )}
    </LayoutAdmin>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import Swal from 'sweetalert2';
import LayoutAdmin from './LayoutAdmin';
import ConfirmModal from './ConfirmModal';

const API_BASE = 'http://localhost:8012/admin_restaurant/public/api';

const clienteVacio = { dni: '', nombres: '', telefono: '', correo: '' };

export const GestionarClientes = () => {
  const [clientes,      setClientes]      = useState([]);
  const [reservas,      setReservas]      = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [loadingReservas, setLoadingReservas] = useState(true);
  const [filtro,        setFiltro]        = useState('');
  const [modalAbierto,  setModal]         = useState(false);
  const [clienteActual, setClienteActual] = useState(clienteVacio);
  const [esNuevo,       setEsNuevo]       = useState(false);
  const [confirmarId,   setConfirmar]     = useState(null);
  const [guardando,     setGuardando]     = useState(false);

  // Cargar clientes
  useEffect(() => {
    fetch(`${API_BASE}/clientes`)
      .then(r => r.json())
      .then(data => { setClientes(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => { Swal.fire('Error', 'No se pudo conectar con el servidor', 'error'); setLoading(false); });
  }, []);

  const cargarReservas = useCallback((silencioso = false) => {
    fetch(`${API_BASE}/listareservas`)
      .then(response => {
        if (!response.ok) throw new Error('No se pudieron cargar las reservas');
        return response.json();
      })
      .then(data => setReservas(Array.isArray(data) ? data : []))
      .catch(() => {
        if (!silencioso) {
          Swal.fire('Error', 'No se pudieron cargar los contactos de las reservas', 'error');
        }
      })
      .finally(() => {
        if (!silencioso) setLoadingReservas(false);
      });
  }, []);

  useEffect(() => {
    cargarReservas();
    const intervalo = window.setInterval(() => cargarReservas(true), 15000);
    return () => window.clearInterval(intervalo);
  }, [cargarReservas]);

  const abrirNuevo = () => {
    setClienteActual({ ...clienteVacio });
    setEsNuevo(true);
    setModal(true);
  };

  const abrirEditar = (c) => {
    setClienteActual({ ...c });
    setEsNuevo(false);
    setModal(true);
  };

  const cerrar = () => setModal(false);

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      if (esNuevo) {
        const response = await fetch(`${API_BASE}/saveclientes`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(clienteActual),
        });
        const result = await response.json();
        if (response.ok) {
          setClientes(prev => [...prev, result.data]);
          Swal.fire({ icon: 'success', title: 'Éxito', text: result.message });
          cerrar();
        } else if (response.status === 422) {
          const errores = Object.values(result.errors || {}).flat().join('\n');
          Swal.fire({ icon: 'error', title: 'Error de validación', text: errores });
        } else {
          Swal.fire({ icon: 'error', title: 'Error', text: result.message || 'No se pudo registrar' });
        }
      } else {
        const response = await fetch(`${API_BASE}/clientes/${clienteActual.idcliente}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(clienteActual),
        });
        const result = await response.json();
        if (response.ok) {
          setClientes(prev => prev.map(c => c.idcliente === clienteActual.idcliente ? { ...c, ...clienteActual } : c));
          Swal.fire({ icon: 'success', title: 'Éxito', text: result.message });
          cerrar();
        } else {
          Swal.fire({ icon: 'error', title: 'Error', text: result.message || 'No se pudo actualizar' });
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
      const response = await fetch(`${API_BASE}/clientes/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();
      if (response.ok) {
        if (data.borrado_logico) {
          // Marcar como inactivo visualmente
          setClientes(prev => prev.map(c =>
            c.idcliente === id ? { ...c, estadocliente: 0 } : c
          ));
          Swal.fire('Inactivado', data.message, 'info');
        } else {
          setClientes(prev => prev.filter(c => c.idcliente !== id));
          Swal.fire('Eliminado', data.message || 'Cliente eliminado correctamente', 'success');
        }
      } else {
        Swal.fire('Error', data.message || 'No se pudo eliminar', 'error');
      }
    } catch {
      Swal.fire('Error', 'No se pudo conectar con el servidor', 'error');
    }
    setConfirmar(null);
  };

  const clientesFiltrados = clientes.filter(c =>
    (c.nombres  || '').toLowerCase().includes(filtro.toLowerCase()) ||
    (c.dni      || '').toLowerCase().includes(filtro.toLowerCase()) ||
    (c.telefono || '').toLowerCase().includes(filtro.toLowerCase()) ||
    (c.correo   || '').toLowerCase().includes(filtro.toLowerCase())
  );

  if (loading) return (
    <LayoutAdmin titulo="Gestionar Clientes">
      <p className="text-muted">Cargando clientes...</p>
    </LayoutAdmin>
  );

  return (
    <LayoutAdmin titulo="Gestionar Clientes">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0">Lista de Clientes</h4>
        <button className="btn btn-primary btn-sm" onClick={abrirNuevo}>
          <i className="fas fa-plus me-1"></i> Nuevo Cliente
        </button>
      </div>

      {/* Buscador */}
      <div className="mb-3" style={{ maxWidth: 360 }}>
        <input type="search" className="form-control form-control-sm"
          placeholder="Buscar por nombre, DNI, teléfono o correo..."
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
                  <th>DNI</th>
                  <th>Nombres</th>
                  <th>Teléfono</th>
                  <th>Correo</th>
                  <th>Fecha registro</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {clientesFiltrados.length > 0 ? clientesFiltrados.map((c, index) => (
                  <tr key={c.idcliente} className={c.estadocliente === 0 ? 'table-secondary' : ''}>
                    <td className="ps-3 text-muted">{index + 1}</td>
                    <td>{c.dni}</td>
                    <td className="fw-semibold">
                      {c.nombres}
                      {c.estadocliente === 0 && (
                        <span className="badge bg-secondary ms-2" style={{ fontSize:'0.7rem' }}>Inactivo</span>
                      )}
                    </td>
                    <td>{c.telefono}</td>
                    <td>{c.correo}</td>
                    <td>{c.fechasistema}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-1" onClick={() => abrirEditar(c)}>
                        <i className="fas fa-pen"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setConfirmar(c.idcliente)}>
                        <i className="fas fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="7" className="text-center text-muted py-4">No se encontraron clientes.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center mt-5 mb-3">
        <div>
          <h5 className="fw-bold mb-1">Titulares de reservas</h5>
          <small className="text-muted">Datos enviados por clientes al solicitar una mesa; se actualizan automáticamente.</small>
        </div>
        <span className="badge bg-primary">{reservas.length} reservas</span>
      </div>
      <div className="card border-0 shadow-sm rounded-3">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-dark">
                <tr>
                  <th className="ps-3">Titular</th>
                  <th>Teléfono</th>
                  <th>Correo</th>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Personas</th>
                  <th>Zona</th>
                  <th>Celebración</th>
                  <th>Notas</th>
                </tr>
              </thead>
              <tbody>
                {loadingReservas ? (
                  <tr><td colSpan="9" className="text-center text-muted py-4">Cargando reservas...</td></tr>
                ) : reservas.length > 0 ? reservas.map(r => (
                  <tr key={r.idreserva}>
                    <td className="ps-3 fw-semibold">{r.nombre_titular || '—'}</td>
                    <td>{r.telefono_titular || '—'}</td>
                    <td>{r.correo_titular || '—'}</td>
                    <td>{r.fechareserva || '—'}</td>
                    <td>{r.horainicio || '—'}</td>
                    <td>{r.cantidadpersonas ?? '—'}</td>
                    <td className="text-capitalize">{r.zona || '—'}</td>
                    <td>{r.celebracion || '—'}</td>
                    <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {r.notas || '—'}
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="9" className="text-center text-muted py-4">Aún no hay reservas registradas.</td></tr>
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
                <h5 className="modal-title fw-bold">
                  {esNuevo ? 'Nuevo Cliente' : 'Editar Cliente'}
                </h5>
                <button className="btn-close" onClick={cerrar}></button>
              </div>
              <form onSubmit={guardar}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label fw-semibold">DNI</label>
                      <input type="text" className="form-control" required maxLength="8"
                        placeholder="Ej: 41322161"
                        value={clienteActual.dni}
                        onChange={e => setClienteActual({ ...clienteActual, dni: e.target.value })} />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold">Nombres y apellidos</label>
                      <input type="text" className="form-control" required maxLength="200"
                        placeholder="Ej: Carlos Ruiz Mendoza"
                        value={clienteActual.nombres}
                        onChange={e => setClienteActual({ ...clienteActual, nombres: e.target.value })} />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold">Teléfono</label>
                      <input type="text" className="form-control" required maxLength="20"
                        placeholder="Ej: 987001001"
                        value={clienteActual.telefono}
                        onChange={e => setClienteActual({ ...clienteActual, telefono: e.target.value })} />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold">Correo electrónico</label>
                      <input type="email" className="form-control" required maxLength="100"
                        placeholder="Ej: cliente@gmail.com"
                        value={clienteActual.correo}
                        onChange={e => setClienteActual({ ...clienteActual, correo: e.target.value })} />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={cerrar}>Cancelar</button>
                  <button type="submit" className="btn btn-primary px-4" disabled={guardando}>
                    {guardando ? 'Guardando...' : 'Guardar Cliente'}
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
          mensaje="¿Eliminar este cliente?"
          onConfirm={() => eliminar(confirmarId)}
          onCancel={() => setConfirmar(null)}
        />
      )}
    </LayoutAdmin>
  );
};

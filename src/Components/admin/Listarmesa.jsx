import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import LayoutAdmin from './LayoutAdmin';
import ConfirmModal from './ConfirmModal';

const API_BASE = 'http://localhost:8012/admin_restaurant/public/api';

const mesaVacia = { nombremessa: '', cantidadsillas: '', estadouso: 1, ubicacionmesa: '', descripcionmesa: '', codigoinventario: '' };

const badgeColor = (estado) => ({
  Disponible: 'success', Ocupada: 'danger', Reservada: 'warning', Mantenimiento: 'secondary'
}[estado] ?? 'primary');

const mapEstado = (estadouso) => {
  const mapa = { 1: 'Disponible', 2: 'Ocupada', 3: 'Reservada', 0: 'Mantenimiento' };
  return mapa[estadouso] ?? 'Disponible';
};

const mapEstadoInverso = (label) => {
  const mapa = { Disponible: 1, Ocupada: 2, Reservada: 3, Mantenimiento: 0 };
  return mapa[label] ?? 1;
};

export const Listarmesa = () => {
  const [mesas, setMesas]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [modalAbierto, setModal]    = useState(false);
  const [mesaActual, setMesaActual] = useState(mesaVacia);
  const [esNueva, setEsNueva]       = useState(false);
  const [confirmarId, setConfirmar] = useState(null);
  const [guardando, setGuardando]   = useState(false);

  const cargarMesas = () => {
    fetch(`${API_BASE}/mesas`)
      .then(res => res.json())
      .then(data => {
        setMesas(data);
        setLoading(false);
      })
      .catch(() => {
        Swal.fire('Error', 'No se pudo conectar con el servidor', 'error');
        setLoading(false);
      });
  };

  useEffect(() => { cargarMesas(); }, []);

  const abrirNueva = () => {
    setMesaActual({ ...mesaVacia });
    setEsNueva(true);
    setModal(true);
  };

  const abrirEditar = (mesa) => {
    setMesaActual({ ...mesa });
    setEsNueva(false);
    setModal(true);
  };

  const cerrar = () => setModal(false);

  const guardar = async () => {
    if (!mesaActual.nombremessa || !mesaActual.cantidadsillas || !mesaActual.ubicacionmesa) return;
    setGuardando(true);

    try {
      if (esNueva) {
        const response = await fetch(`${API_BASE}/savemesas`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            codigoinventario: mesaActual.codigoinventario || `INV-${Date.now()}`.slice(-10),
            nombremessa:      mesaActual.nombremessa,
            descripcionmesa:  mesaActual.descripcionmesa || mesaActual.nombremessa,
            ubicacionmesa:    mesaActual.ubicacionmesa,
            cantidadsillas:   mesaActual.cantidadsillas,
          }),
        });
        const result = await response.json();

        if (response.ok) {
          setMesas(prev => [...prev, result.data]);
          Swal.fire({ icon: 'success', title: 'Éxito', text: result.message });
          cerrar();
        } else if (response.status === 422) {
          const errores = Object.values(result.errors || {}).flat().join('\n');
          Swal.fire({ icon: 'error', title: 'Error de validación', text: errores });
        } else {
          Swal.fire({ icon: 'error', title: 'Error', text: result.message || 'No se pudo registrar la mesa' });
        }

      } else {
        const response = await fetch(`${API_BASE}/mesas/${mesaActual.idmesa}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombremessa:     mesaActual.nombremessa,
            descripcionmesa: mesaActual.descripcionmesa || mesaActual.nombremessa,
            ubicacionmesa:   mesaActual.ubicacionmesa,
            cantidadsillas:  mesaActual.cantidadsillas,
            estadouso:       mesaActual.estadouso,
          }),
        });
        const result = await response.json();

        if (response.ok) {
          setMesas(prev => prev.map(m => m.idmesa === mesaActual.idmesa ? { ...m, ...mesaActual } : m));
          Swal.fire({ icon: 'success', title: 'Éxito', text: result.message });
          cerrar();
        } else {
          Swal.fire({ icon: 'error', title: 'Error', text: result.message || 'No se pudo actualizar la mesa' });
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
      const response = await fetch(`${API_BASE}/mesas/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();

      if (response.ok) {
        setMesas(prev => prev.filter(m => m.idmesa !== id));
        Swal.fire('Eliminado', data.message || 'Mesa eliminada correctamente', 'success');
      } else if (response.status === 409) {
        Swal.fire({
          icon: 'warning',
          title: 'No se puede eliminar',
          text: data.message,
        });
      } else {
        Swal.fire('Error', data.message || 'No se pudo eliminar la mesa', 'error');
      }
    } catch {
      Swal.fire('Error', 'No se pudo conectar con el servidor', 'error');
    }
    setConfirmar(null);
  };

  return (
    <LayoutAdmin titulo="Gestionar Mesas">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0">Lista de Mesas</h4>
        <button className="btn btn-primary btn-sm" onClick={abrirNueva}>
          <i className="fas fa-plus me-1"></i> Nueva Mesa
        </button>
      </div>

      {loading ? (
        <p className="text-muted">Cargando mesas...</p>
      ) : (
        <div className="card border-0 shadow-sm rounded-3">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-dark">
                  <tr>
                    <th className="ps-3">#</th>
                    <th>N° Mesa</th>
                    <th>Capacidad</th>
                    <th>Ubicación</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {mesas.map((mesa, index) => (
                    <tr key={mesa.idmesa}>
                      <td className="ps-3 text-muted">{index + 1}</td>
                      <td className="fw-semibold">{mesa.nombremessa}</td>
                      <td>{mesa.cantidadsillas} pers.</td>
                      <td>{mesa.ubicacionmesa}</td>
                      <td><span className={`badge bg-${badgeColor(mapEstado(mesa.estadouso))}`}>{mapEstado(mesa.estadouso)}</span></td>
                      <td>
                        <button className="btn btn-sm btn-outline-primary me-1" onClick={() => abrirEditar(mesa)}>
                          <i className="fas fa-pen"></i>
                        </button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => setConfirmar(mesa.idmesa)}>
                          <i className="fas fa-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {mesas.length === 0 && (
                    <tr><td colSpan="6" className="text-center text-muted py-4">No hay mesas registradas.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal crear / editar */}
      {modalAbierto && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-3">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">{esNueva ? 'Nueva Mesa' : 'Editar Mesa'}</h5>
                <button className="btn-close" onClick={cerrar}></button>
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-6">
                    <label className="form-label fw-semibold">Nombre Mesa</label>
                    <input type="text" className="form-control" maxLength="10"
                      placeholder="Ej: Mesa 11"
                      value={mesaActual.nombremessa}
                      onChange={e => setMesaActual({ ...mesaActual, nombremessa: e.target.value })} />
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold">Capacidad (personas)</label>
                    <input type="number" className="form-control" min="1" max="20"
                      value={mesaActual.cantidadsillas}
                      onChange={e => setMesaActual({ ...mesaActual, cantidadsillas: e.target.value })} />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold">Ubicación</label>
                    <input type="text" className="form-control" maxLength="100"
                      placeholder="Ej: Terraza criolla - lado izquierdo"
                      value={mesaActual.ubicacionmesa}
                      onChange={e => setMesaActual({ ...mesaActual, ubicacionmesa: e.target.value })} />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold">Descripción</label>
                    <input type="text" className="form-control" maxLength="150"
                      placeholder="Ej: Mesa de madera con sillas tapizadas"
                      value={mesaActual.descripcionmesa}
                      onChange={e => setMesaActual({ ...mesaActual, descripcionmesa: e.target.value })} />
                  </div>
                  {!esNueva && (
                    <div className="col-12">
                      <label className="form-label fw-semibold">Estado</label>
                      <select className="form-select"
                        value={mapEstado(mesaActual.estadouso)}
                        onChange={e => setMesaActual({ ...mesaActual, estadouso: mapEstadoInverso(e.target.value) })}>
                        <option>Disponible</option>
                        <option>Ocupada</option>
                        <option>Reservada</option>
                        <option>Mantenimiento</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={cerrar}>Cancelar</button>
                <button className="btn btn-primary" onClick={guardar} disabled={guardando}>
                  {guardando ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmarId && (
        <ConfirmModal
          mensaje="¿Eliminar esta mesa?"
          onConfirm={() => eliminar(confirmarId)}
          onCancel={() => setConfirmar(null)}
        />
      )}
    </LayoutAdmin>
  );
};

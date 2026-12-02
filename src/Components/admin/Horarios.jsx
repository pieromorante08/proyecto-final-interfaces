import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import LayoutAdmin from './LayoutAdmin';
import ConfirmModal from './ConfirmModal';

const API_BASE = 'http://localhost:8012/admin_restaurant/public/api';

const DIAS = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];

const horarioVacio = { dia: '', apertura: '', cierre: '', turno: 'Almuerzo y Cena' };

const badgeColor = (turno) => ({
  'Almuerzo y Cena': 'success',
  'Solo Almuerzo':   'warning',
  'Cerrado':         'danger',
}[turno] ?? 'secondary');

export const Horarios = () => {
  const [horarios, setHorarios]           = useState([]);
  const [loading, setLoading]             = useState(true);
  const [modalAbierto, setModal]          = useState(false);
  const [horarioActual, setHorarioActual] = useState(horarioVacio);
  const [esNuevo, setEsNuevo]             = useState(false);
  const [confirmarId, setConfirmar]       = useState(null);
  const [guardando, setGuardando]         = useState(false);

  // Cargar horarios desde la API
  useEffect(() => {
    fetch(`${API_BASE}/horarios`)
      .then(res => res.json())
      .then(data => {
        setHorarios(data);
        setLoading(false);
      })
      .catch(() => {
        Swal.fire('Error', 'No se pudo conectar con el servidor', 'error');
        setLoading(false);
      });
  }, []);

  const abrirNuevo = () => {
    setHorarioActual({ ...horarioVacio, id: Date.now() });
    setEsNuevo(true);
    setModal(true);
  };

  const abrirEditar = (h) => {
    setHorarioActual({ ...h });
    setEsNuevo(false);
    setModal(true);
  };

  const cerrar = () => setModal(false);

  const guardar = async () => {
    if (!horarioActual.dia) return;
    setGuardando(true);

    try {
      if (esNuevo) {
        const response = await fetch(`${API_BASE}/savehorarios`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            dia:      horarioActual.dia,
            apertura: horarioActual.apertura || '--:--',
            cierre:   horarioActual.cierre   || '--:--',
            turno:    horarioActual.turno,
          }),
        });
        const result = await response.json();

        if (response.ok) {
          setHorarios(prev => [...prev, result.data]);
          Swal.fire({ icon: 'success', title: 'Éxito', text: result.message });
          cerrar();
        } else {
          Swal.fire({ icon: 'error', title: 'Error', text: result.message || 'No se pudo registrar' });
        }

      } else {
        const response = await fetch(`${API_BASE}/horarios/${horarioActual.idhorario}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            dia:      horarioActual.dia,
            apertura: horarioActual.apertura || '--:--',
            cierre:   horarioActual.cierre   || '--:--',
            turno:    horarioActual.turno,
          }),
        });
        const result = await response.json();

        if (response.ok) {
          setHorarios(prev => prev.map(h => h.idhorario === horarioActual.idhorario ? { ...h, ...horarioActual } : h));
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
      const response = await fetch(`${API_BASE}/horarios/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();

      if (response.ok) {
        setHorarios(prev => prev.filter(h => h.idhorario !== id));
        Swal.fire('Eliminado', data.message || 'Horario eliminado correctamente', 'success');
      } else {
        Swal.fire('Error', data.message || 'No se pudo eliminar', 'error');
      }
    } catch {
      Swal.fire('Error', 'No se pudo conectar con el servidor', 'error');
    }
    setConfirmar(null);
  };

  if (loading) return (
    <LayoutAdmin titulo="Gestionar Horarios">
      <p className="text-muted">Cargando horarios...</p>
    </LayoutAdmin>
  );

  return (
    <LayoutAdmin titulo="Gestionar Horarios">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0">Horarios del Restaurante</h4>
        <button className="btn btn-primary btn-sm" onClick={abrirNuevo}>
          <i className="fas fa-plus me-1"></i> Nuevo Horario
        </button>
      </div>

      <div className="card border-0 shadow-sm rounded-3">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-dark">
                <tr>
                  <th className="ps-3">#</th>
                  <th>Día</th>
                  <th>Apertura</th>
                  <th>Cierre</th>
                  <th>Turno</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {horarios.map((h, index) => (
                  <tr key={h.idhorario}>
                    <td className="ps-3 text-muted">{index + 1}</td>
                    <td className="fw-semibold">{h.dia}</td>
                    <td>{h.apertura}</td>
                    <td>{h.cierre}</td>
                    <td><span className={`badge bg-${badgeColor(h.turno)}`}>{h.turno}</span></td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-1" onClick={() => abrirEditar(h)}>
                        <i className="fas fa-pen"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setConfirmar(h.idhorario)}>
                        <i className="fas fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
                {horarios.length === 0 && (
                  <tr><td colSpan="6" className="text-center text-muted py-4">No hay horarios registrados.</td></tr>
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
                <h5 className="modal-title fw-bold">{esNuevo ? 'Nuevo Horario' : 'Editar Horario'}</h5>
                <button className="btn-close" onClick={cerrar}></button>
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label fw-semibold">Día</label>
                    <select className="form-select" value={horarioActual.dia}
                      onChange={e => setHorarioActual({ ...horarioActual, dia: e.target.value })}>
                      <option value="">Selecciona un día</option>
                      {DIAS.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold">Apertura</label>
                    <input type="time" className="form-control"
                      value={horarioActual.apertura === '--:--' ? '' : horarioActual.apertura}
                      onChange={e => setHorarioActual({ ...horarioActual, apertura: e.target.value })} />
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold">Cierre</label>
                    <input type="time" className="form-control"
                      value={horarioActual.cierre === '--:--' ? '' : horarioActual.cierre}
                      onChange={e => setHorarioActual({ ...horarioActual, cierre: e.target.value })} />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold">Turno</label>
                    <select className="form-select" value={horarioActual.turno}
                      onChange={e => setHorarioActual({ ...horarioActual, turno: e.target.value })}>
                      <option>Almuerzo y Cena</option>
                      <option>Solo Almuerzo</option>
                      <option>Cerrado</option>
                    </select>
                  </div>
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
          mensaje="¿Eliminar este horario?"
          onConfirm={() => eliminar(confirmarId)}
          onCancel={() => setConfirmar(null)}
        />
      )}
    </LayoutAdmin>
  );
};

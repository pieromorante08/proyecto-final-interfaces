import React, { useState, useEffect, useCallback } from 'react';
import Swal from 'sweetalert2';
import LayoutAdmin from './LayoutAdmin';
import ConfirmModal from './ConfirmModal';

const API_BASE = 'http://localhost:8012/admin_restaurant/public/api';

const LABEL_ESTADO = { 1:'Pendiente', 2:'Confirmada', 3:'Entregada', 4:'Cancelada', 5:'No-show' };
const BADGE_ESTADO = { 1:'warning',   2:'info',       3:'success',   4:'danger',    5:'secondary' };
const PREFIJO_ZONA = {
  huarique: 'Salón Huarique',
  terraza: 'Terraza Criolla',
  barra: 'Barra Pisquera',
};

const fechaActual = new Date();
const hoy = `${fechaActual.getFullYear()}-${String(fechaActual.getMonth() + 1).padStart(2, '0')}-${String(fechaActual.getDate()).padStart(2, '0')}`;
const inicioMes = hoy.slice(0,8) + '01';

const reservaVacia = {
  nombre_titular:   '',
  telefono_titular: '',
  correo_titular:   '',
  fechareserva:     hoy,
  horainicio:       '12:30 PM',
  cantidadpersonas: 2,
  zona:             'huarique',
  celebracion:      '',
  notas:            '',
  estadoreserva:    1,
  monto_por_persona: 40,
};

export const GestionarReservas = () => {
  const [reservas,      setReservas]      = useState([]);
  const [mesas,         setMesas]         = useState([]);
  const [errorMesas,    setErrorMesas]    = useState('');
  const [total,         setTotal]         = useState(0);
  const [pagina,        setPagina]        = useState(1);
  const [totalPags,     setTotalPags]     = useState(1);
  const [loading,       setLoading]       = useState(true);
  const [filtroInicio,  setFiltroInicio]  = useState(inicioMes);
  const [filtroFin,     setFiltroFin]     = useState('');
  const [filtroEstado,  setFiltroEstado]  = useState('');
  const [modalAbierto,  setModal]         = useState(false);
  const [reservaActual, setReservaActual] = useState(reservaVacia);
  const [esNueva,       setEsNueva]       = useState(false);
  const [confirmarId,   setConfirmar]     = useState(null);
  const [guardando,     setGuardando]     = useState(false);

  const cargar = useCallback((pag, inicio, fin, estado, silencioso = false) => {
    if (!silencioso) setLoading(true);
    let url = `${API_BASE}/reservas?per_page=15&page=${pag}`;
    if (inicio) url += `&fecha_inicio=${inicio}`;
    if (fin)    url += `&fecha_fin=${fin}`;
    if (estado) url += `&estado=${estado}`;

    fetch(url)
      .then(r => r.json())
      .then(data => {
        setReservas(Array.isArray(data.data) ? data.data : []);
        setTotal(data.total ?? 0);
        setTotalPags(data.last_page ?? 1);
        if (!silencioso) setLoading(false);
      })
      .catch(() => {
        if (!silencioso) setLoading(false);
      });
  }, []);

  const cargarMesas = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/mesas`);
      if (!response.ok) throw new Error('No se pudieron cargar las mesas');
      const data = await response.json();
      setMesas(Array.isArray(data) ? data : []);
      setErrorMesas('');
    } catch {
      setErrorMesas('No se pudieron cargar las mesas. Vuelve a intentarlo más tarde.');
    }
  }, []);

  useEffect(() => {
    cargar(pagina, filtroInicio, filtroFin, filtroEstado);
    const intervalo = window.setInterval(
      () => cargar(pagina, filtroInicio, filtroFin, filtroEstado, true),
      15000
    );
    return () => window.clearInterval(intervalo);
  }, [pagina, filtroInicio, filtroFin, filtroEstado, cargar]);

  useEffect(() => {
    cargarMesas();
    const intervalo = window.setInterval(cargarMesas, 30000);
    return () => window.clearInterval(intervalo);
  }, [cargarMesas]);

  const aplicarFiltros = () => {
    if (pagina === 1) {
      cargar(1, filtroInicio, filtroFin, filtroEstado);
    } else {
      setPagina(1);
    }
  };

  const cambiarPagina = p => setPagina(p);

  const abrirNueva = () => {
    setReservaActual({ ...reservaVacia });
    setEsNueva(true);
    setModal(true);
  };

  const abrirEditar = (r) => {
    setReservaActual({ ...r });
    setEsNueva(false);
    setModal(true);
  };

  const cerrar = () => setModal(false);

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      if (esNueva) {
        const response = await fetch(`${API_BASE}/savereservas`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombre_titular:    reservaActual.nombre_titular,
            telefono_titular:  reservaActual.telefono_titular,
            correo_titular:    reservaActual.correo_titular,
            fechareserva:      reservaActual.fechareserva,
            horainicio:        reservaActual.horainicio,
            cantidadpersonas:  reservaActual.cantidadpersonas,
            zona:              reservaActual.zona,
            celebracion:       reservaActual.celebracion,
            notas:             reservaActual.notas,
            monto_por_persona: reservaActual.monto_por_persona,
          }),
        });
        const result = await response.json();
        if (response.ok) {
          Swal.fire({ icon:'success', title:'Éxito', text: result.message });
          cerrar();
          cargar(1, filtroInicio, filtroFin, filtroEstado);
        } else if (response.status === 422) {
          const errores = Object.values(result.errors || {}).flat().join('\n');
          Swal.fire({ icon:'error', title:'Error de validación', text: errores });
        } else {
          Swal.fire({ icon:'error', title:'Error', text: result.message || 'No se pudo registrar' });
        }
      } else {
        const response = await fetch(`${API_BASE}/reservas/${reservaActual.idreserva}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombre_titular:    reservaActual.nombre_titular,
            telefono_titular:  reservaActual.telefono_titular,
            correo_titular:    reservaActual.correo_titular,
            fechareserva:      reservaActual.fechareserva,
            horainicio:        reservaActual.horainicio,
            cantidadpersonas:  reservaActual.cantidadpersonas,
            zona:              reservaActual.zona,
            celebracion:       reservaActual.celebracion,
            notas:             reservaActual.notas,
            estadoreserva:     reservaActual.estadoreserva,
          }),
        });
        const result = await response.json();
        if (response.ok) {
          setReservas(prev => prev.map(r =>
            r.idreserva === reservaActual.idreserva ? { ...r, ...reservaActual } : r
          ));
          Swal.fire({ icon:'success', title:'Éxito', text: result.message });
          cerrar();
        } else {
          Swal.fire({ icon:'error', title:'Error', text: result.message || 'No se pudo actualizar' });
        }
      }
    } catch {
      Swal.fire({ icon:'error', title:'Error', text:'No se pudo conectar con el servidor' });
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/reservas/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();
      if (response.ok) {
        setReservas(prev => prev.filter(r => r.idreserva !== id));
        setTotal(prev => prev - 1);
        Swal.fire('Eliminado', data.message || 'Reserva eliminada', 'success');
      } else {
        Swal.fire('Error', data.message || 'No se pudo eliminar', 'error');
      }
    } catch {
      Swal.fire('Error', 'No se pudo conectar con el servidor', 'error');
    }
    setConfirmar(null);
  };

  const cambiarEstado = async (idreserva, nuevoEstado) => {
    try {
      const response = await fetch(`${API_BASE}/reservas/${idreserva}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estadoreserva: parseInt(nuevoEstado) }),
      });
      if (response.ok) {
        setReservas(prev => prev.map(r =>
          r.idreserva === idreserva ? { ...r, estadoreserva: parseInt(nuevoEstado) } : r
        ));
      }
    } catch { /* silencioso */ }
  };

  const cambiarMesa = async (reserva, mesaId) => {
    const mesaSeleccionada = mesas.find(m => String(m.idmesa) === mesaId);
    if (mesaSeleccionada && Number(mesaSeleccionada.cantidadsillas) < Number(reserva.cantidadpersonas)) {
      Swal.fire('Capacidad insuficiente', 'La mesa seleccionada no tiene suficientes sillas para esta reserva.', 'warning');
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/reservas/${reserva.idreserva}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mesa: mesaId ? Number(mesaId) : null }),
      });
      const result = await response.json();
      if (!response.ok) {
        Swal.fire('Error', result.message || 'No se pudo asignar la mesa.', 'error');
        return;
      }

      setReservas(prev => prev.map(r => r.idreserva === reserva.idreserva
        ? { ...r, mesa: mesaId ? Number(mesaId) : null, nombremessa: mesaSeleccionada?.nombremessa ?? null }
        : r
      ));
    } catch {
      Swal.fire('Error', 'No se pudo conectar con el servidor.', 'error');
    }
  };

  return (
    <LayoutAdmin titulo="Gestionar Reservas">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0">Lista de Reservas</h4>
        <button className="btn btn-primary btn-sm" onClick={abrirNueva}>
          <i className="fas fa-plus me-1"></i> Nueva Reserva
        </button>
      </div>
      {errorMesas && <div className="alert alert-danger py-2">{errorMesas}</div>}

      {/* Filtros */}
      <div className="row g-2 mb-3 align-items-end">
        <div className="col-auto">
          <label className="form-label small mb-1">Desde</label>
          <input type="date" className="form-control form-control-sm"
            value={filtroInicio}
            onChange={e => {
              setFiltroInicio(e.target.value);
              setPagina(1);
            }} />
        </div>
        <div className="col-auto">
          <label className="form-label small mb-1">Hasta</label>
          <input type="date" className="form-control form-control-sm"
            value={filtroFin}
            onChange={e => {
              setFiltroFin(e.target.value);
              setPagina(1);
            }} />
        </div>
        <div className="col-auto">
          <label className="form-label small mb-1">Estado</label>
          <select className="form-select form-select-sm"
            value={filtroEstado}
            onChange={e => {
              setFiltroEstado(e.target.value);
              setPagina(1);
            }}>
            <option value="">Todos</option>
            <option value="1">Pendiente</option>
            <option value="2">Confirmada</option>
            <option value="3">Entregada</option>
            <option value="4">Cancelada</option>
            <option value="5">No-show</option>
          </select>
        </div>
        <div className="col-auto">
          <button className="btn btn-primary btn-sm" onClick={aplicarFiltros}>
            <i className="fas fa-filter me-1"></i> Filtrar
          </button>
        </div>
        <div className="col-auto ms-auto">
          <small className="text-muted">{total} resultados</small>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-3">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="table-dark">
                <tr>
                  <th className="ps-3">#</th>
                  <th>Titular</th>
                  <th>Teléfono</th>
                  <th>Correo</th>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Pers.</th>
                  <th>Zona</th>
                  <th>Mesa</th>
                  <th>Celebración</th>
                  <th>Notas</th>
                  <th>Estado</th>
                  <th>Cambiar</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="14" className="text-center py-4 text-muted">
                    <i className="fas fa-spinner fa-spin me-2"></i>Cargando...
                  </td></tr>
                ) : reservas.length > 0 ? reservas.map((r, i) => (
                  <tr key={r.idreserva}>
                    <td className="ps-3 text-muted">{((pagina-1)*15)+i+1}</td>
                    <td className="fw-semibold">{r.nombre_titular}</td>
                    <td>{r.telefono_titular}</td>
                    <td>{r.correo_titular || '—'}</td>
                    <td>{r.fechareserva}</td>
                    <td>{r.horainicio}</td>
                    <td>{r.cantidadpersonas}</td>
                    <td className="text-capitalize">{r.zona || '—'}</td>
                    <td>
                      <select
                        className="form-select form-select-sm"
                        style={{ minWidth: 150 }}
                        value={r.mesa ?? ''}
                        aria-label={`Mesa para ${r.nombre_titular}`}
                        onChange={e => cambiarMesa(r, e.target.value)}>
                        <option value="">Sin asignar</option>
                        {mesas.filter(m => !PREFIJO_ZONA[r.zona]
                          || String(m.ubicacionmesa || '').startsWith(PREFIJO_ZONA[r.zona])).map(m => (
                          <option key={m.idmesa} value={m.idmesa}
                            disabled={Number(m.cantidadsillas) < Number(r.cantidadpersonas) && Number(r.mesa) !== Number(m.idmesa)}>
                            {m.nombremessa} ({m.cantidadsillas} pers.)
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{r.celebracion || '—'}</td>
                    <td style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {r.notas || '—'}
                    </td>
                    <td>
                      <span className={`badge bg-${BADGE_ESTADO[r.estadoreserva]??'secondary'}`}>
                        {LABEL_ESTADO[r.estadoreserva]??'—'}
                      </span>
                    </td>
                    <td>
                      <select className="form-select form-select-sm" style={{ minWidth:115 }}
                        value={r.estadoreserva}
                        onChange={e => cambiarEstado(r.idreserva, e.target.value)}>
                        <option value="1">Pendiente</option>
                        <option value="2">Confirmada</option>
                        <option value="3">Entregada</option>
                        <option value="4">Cancelada</option>
                        <option value="5">No-show</option>
                      </select>
                    </td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-1" onClick={() => abrirEditar(r)}>
                        <i className="fas fa-pen"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setConfirmar(r.idreserva)}>
                        <i className="fas fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="14" className="text-center text-muted py-4">
                    No hay reservas en este rango.
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Paginación */}
      {totalPags > 1 && (
        <div className="d-flex justify-content-between align-items-center mt-3">
          <button className="btn btn-sm btn-outline-secondary"
            disabled={pagina === 1} onClick={() => cambiarPagina(pagina - 1)}>
            <i className="fas fa-chevron-left me-1"></i> Anterior
          </button>
          <small className="text-muted">Página {pagina} de {totalPags}</small>
          <button className="btn btn-sm btn-outline-secondary"
            disabled={pagina === totalPags} onClick={() => cambiarPagina(pagina + 1)}>
            Siguiente <i className="fas fa-chevron-right ms-1"></i>
          </button>
        </div>
      )}

      {/* Modal crear / editar */}
      {modalAbierto && (
        <div className="modal d-block" style={{ background:'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content rounded-3">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  {esNueva ? 'Nueva Reserva' : 'Editar Reserva'}
                </h5>
                <button className="btn-close" onClick={cerrar}></button>
              </div>
              <form onSubmit={guardar}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Nombre titular</label>
                      <input type="text" className="form-control" required maxLength="200"
                        placeholder="Ej: Carlos Ruiz Mendoza"
                        value={reservaActual.nombre_titular}
                        onChange={e => setReservaActual({...reservaActual, nombre_titular: e.target.value})} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Teléfono (WhatsApp)</label>
                      <input type="text" className="form-control" required maxLength="20"
                        placeholder="Ej: 987001001"
                        value={reservaActual.telefono_titular}
                        onChange={e => setReservaActual({...reservaActual, telefono_titular: e.target.value})} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Correo</label>
                      <input type="email" className="form-control" maxLength="100"
                        placeholder="Ej: cliente@gmail.com"
                        value={reservaActual.correo_titular}
                        onChange={e => setReservaActual({...reservaActual, correo_titular: e.target.value})} />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label fw-semibold">Fecha</label>
                      <input type="date" className="form-control" required
                        value={reservaActual.fechareserva}
                        onChange={e => setReservaActual({...reservaActual, fechareserva: e.target.value})} />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label fw-semibold">Hora inicio</label>
                      <input type="text" className="form-control" required maxLength="20"
                        placeholder="Ej: 01:00 PM"
                        value={reservaActual.horainicio}
                        onChange={e => setReservaActual({...reservaActual, horainicio: e.target.value})} />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label fw-semibold">Personas</label>
                      <input type="number" className="form-control" required min="1" max="20"
                        value={reservaActual.cantidadpersonas}
                        onChange={e => setReservaActual({...reservaActual, cantidadpersonas: e.target.value})} />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label fw-semibold">Zona</label>
                      <select className="form-select"
                        value={reservaActual.zona}
                        onChange={e => setReservaActual({...reservaActual, zona: e.target.value})}>
                        <option value="huarique">Salón Huarique</option>
                        <option value="terraza">Terraza Criolla</option>
                        <option value="barra">Barra Pisquera</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Celebración</label>
                      <input type="text" className="form-control" maxLength="200"
                        placeholder="Ej: Cumpleaños, Aniversario"
                        value={reservaActual.celebracion}
                        onChange={e => setReservaActual({...reservaActual, celebracion: e.target.value})} />
                    </div>
                    {!esNueva && (
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Estado</label>
                        <select className="form-select"
                          value={reservaActual.estadoreserva}
                          onChange={e => setReservaActual({...reservaActual, estadoreserva: parseInt(e.target.value)})}>
                          <option value="1">Pendiente</option>
                          <option value="2">Confirmada</option>
                          <option value="3">Entregada</option>
                          <option value="4">Cancelada</option>
                          <option value="5">No-show</option>
                        </select>
                      </div>
                    )}
                    <div className="col-12">
                      <label className="form-label fw-semibold">Notas</label>
                      <textarea className="form-control" rows="2" maxLength="500"
                        placeholder="Restricciones alimentarias, preferencias de mesa..."
                        value={reservaActual.notas}
                        onChange={e => setReservaActual({...reservaActual, notas: e.target.value})} />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-semibold">S/ por persona</label>
                      <input type="number" className="form-control" min="0" step="0.50"
                        value={reservaActual.monto_por_persona}
                        onChange={e => setReservaActual({...reservaActual, monto_por_persona: e.target.value})} />
                    </div>
                    <div className="col-md-4 d-flex align-items-end">
                      <div className="p-2 bg-light rounded w-100 text-center">
                        <div className="small text-muted">Total</div>
                        <div className="fw-bold fs-5">
                          S/ {(parseFloat(reservaActual.monto_por_persona || 0) * parseInt(reservaActual.cantidadpersonas || 0)).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={cerrar}>Cancelar</button>
                  <button type="submit" className="btn btn-primary px-4" disabled={guardando}>
                    {guardando ? 'Guardando...' : 'Guardar Reserva'}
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
          mensaje="¿Eliminar esta reserva?"
          onConfirm={() => eliminar(confirmarId)}
          onCancel={() => setConfirmar(null)}
        />
      )}
    </LayoutAdmin>
  );
};

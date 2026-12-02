import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import LayoutAdmin from './LayoutAdmin';

const API_BASE = 'http://localhost:8012/admin_restaurant/public/api';

const LABEL_ESTADO = { 1:'Pendiente', 2:'Confirmada', 3:'Entregada', 4:'Cancelada', 5:'No-show' };
const BADGE_ESTADO = { 1:'warning',   2:'info',       3:'success',   4:'danger',    5:'secondary' };
const LABEL_MESA   = { 1:'Disponible', 2:'Ocupada', 3:'Reservada', 0:'Mantenimiento' };
const COLOR_MESA   = { 1:'success',    2:'danger',  3:'warning',   0:'secondary' };
const TEXT_MESA    = { 1:'text-white', 2:'text-white', 3:'text-dark', 0:'text-white' };
const DIAS         = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const DIAS_COMPLETOS = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];

const accesosRapidos = [
  { label:'Gestionar Mesas',    to:'/listarmesa',    icono:'fas fa-utensils'     },
  { label:'Gestionar Menú',     to:'/gestionarmenu', icono:'fas fa-book-open'    },
  { label:'Gestionar Horarios', to:'/horarios',      icono:'fas fa-clock'        },
  { label:'Ver Reportes',       to:'/reportes',      icono:'fas fa-chart-column' },
];

export const Panel = () => {
  const fechaActual = new Date();
  const hoy = `${fechaActual.getFullYear()}-${String(fechaActual.getMonth() + 1).padStart(2, '0')}-${String(fechaActual.getDate()).padStart(2, '0')}`;
  const diaHoy = DIAS_COMPLETOS[fechaActual.getDay()];

  const [resumen,   setResumen]   = useState(null);
  const [mesas,     setMesas]     = useState([]);
  const [horarios,  setHorarios]  = useState([]);
  const [reservas,  setReservas]  = useState([]);
  const [pagina,    setPagina]    = useState(1);
  const [totalPags, setTotalPags] = useState(1);
  const [loading,   setLoading]   = useState(true);
  const [loadingR,  setLoadingR]  = useState(false);
  const [actualizandoLunes, setActualizandoLunes] = useState(false);

  // ── Carga resumen + mesas ──
  const cargarResumen = useCallback(() => {
    Promise.all([
      fetch(`${API_BASE}/resumen-dia?fecha=${hoy}`).then(r => r.json()).catch(() => null),
      fetch(`${API_BASE}/mesas`).then(r => r.json()).catch(() => []),
      fetch(`${API_BASE}/horarios-publicos`).then(r => r.json()).catch(() => []),
    ]).then(([res, mes, hor]) => {
      setResumen(res);
      setMesas(Array.isArray(mes) ? mes : []);
      setHorarios(Array.isArray(hor) ? hor : []);
      setLoading(false);
    });
  }, [hoy]);

  useEffect(() => {
    cargarResumen();
    const intervalo = window.setInterval(cargarResumen, 15000);
    return () => window.clearInterval(intervalo);
  }, [cargarResumen]);

  // ── Reservas del día paginadas ──
  const cargarReservas = useCallback((pag, silencioso = false) => {
    if (!silencioso) setLoadingR(true);
    fetch(`${API_BASE}/reservas-hoy?fecha=${hoy}&per_page=5&page=${pag}`)
      .then(r => r.json())
      .then(data => {
        setReservas(Array.isArray(data.data) ? data.data : []);
        setTotalPags(data.last_page ?? 1);
        if (!silencioso) setLoadingR(false);
      })
      .catch(() => {
        if (!silencioso) setLoadingR(false);
      });
  }, [hoy]);

  useEffect(() => {
    cargarReservas(pagina);
    const intervalo = window.setInterval(() => cargarReservas(pagina, true), 15000);
    return () => window.clearInterval(intervalo);
  }, [pagina, cargarReservas]);

  const horarioLunes = horarios.find(h => h.dia === 'Lunes');
  const horarioMartes = horarios.find(h => h.dia === 'Martes');
  const lunesHabilitado = Boolean(horarioLunes && horarioLunes.turno !== 'Cerrado');

  const cambiarAtencionLunes = async () => {
    if (!lunesHabilitado && (!horarioMartes || horarioMartes.turno === 'Cerrado')) {
      Swal.fire('Horario no configurado', 'Configura primero el horario del martes para usarlo como referencia para los lunes.', 'warning');
      return;
    }

    const horario = lunesHabilitado
      ? { dia: 'Lunes', apertura: '--:--', cierre: '--:--', turno: 'Cerrado' }
      : {
          dia: 'Lunes',
          apertura: horarioMartes.apertura,
          cierre: horarioMartes.cierre,
          turno: horarioMartes.turno,
        };

    setActualizandoLunes(true);
    try {
      const response = await fetch(
        horarioLunes ? `${API_BASE}/horarios/${horarioLunes.idhorario}` : `${API_BASE}/savehorarios`,
        {
          method: horarioLunes ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(horario),
        }
      );
      const data = await response.json();

      if (!response.ok) {
        Swal.fire('Error', data.message || 'No se pudo actualizar la atención del lunes.', 'error');
        return;
      }

      const horarioGuardado = { ...(horarioLunes || data.data || {}), ...horario };
      setHorarios(prev => [
        ...prev.filter(h => h.dia !== 'Lunes'),
        horarioGuardado,
      ]);
      Swal.fire({
        icon: 'success',
        title: lunesHabilitado ? 'Atención deshabilitada' : 'Atención habilitada',
        text: lunesHabilitado
          ? 'El restaurante permanecerá cerrado los lunes.'
          : 'La atención de los lunes usará el horario configurado para el martes.',
      });
    } catch {
      Swal.fire('Error', 'No se pudo conectar con el servidor.', 'error');
    } finally {
      setActualizandoLunes(false);
    }
  };

  // ── Cambiar estado de reserva ──
  const cambiarEstado = async (idreserva, nuevoEstado) => {
    try {
      const response = await fetch(`${API_BASE}/reservas/${idreserva}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estadoreserva: parseInt(nuevoEstado) }),
      });
      const data = await response.json();
      if (response.ok) {
        setReservas(prev => prev.map(r =>
          r.idreserva === idreserva ? { ...r, estadoreserva: parseInt(nuevoEstado) } : r
        ));
        cargarResumen();
        Swal.fire({
          icon: 'success',
          title: 'Estado actualizado',
          text: `Reserva marcada como ${LABEL_ESTADO[nuevoEstado]}`,
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        Swal.fire('Error', data.message || 'No se pudo actualizar', 'error');
      }
    } catch {
      Swal.fire('Error', 'No se pudo conectar con el servidor', 'error');
    }
  };

  // ── Barras semana ──
  const barras = DIAS.map((dia, i) => {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() - fecha.getDay() + i);
    const key  = fecha.toISOString().split('T')[0];
    const item = resumen?.por_dia_semana?.[key];
    return { dia, total: item?.total ?? 0 };
  });
  const maxBarras = Math.max(...barras.map(b => b.total), 1);
  const horarioHoy = horarios.find(h => h.dia === diaHoy);
  const restauranteCerradoHoy = horarioHoy
    ? horarioHoy.turno === 'Cerrado'
    : fechaActual.getDay() === 1;

  if (loading) return (
    <LayoutAdmin titulo="Dashboard">
      <div className="text-center py-5 text-muted">
        <i className="fas fa-spinner fa-spin fa-2x mb-3 d-block"></i>
        Cargando dashboard...
      </div>
    </LayoutAdmin>
  );

  const kpis = [
    { label:'Reservas hoy',       valor: resumen?.total_dia ?? 0,
      icono:'fas fa-calendar-check', color:'success',
      sub: `${resumen?.pendientes ?? 0} pendientes` },
    { label:'Personas esperadas', valor: resumen?.personas_esperadas ?? 0,
      icono:'fas fa-users', color:'primary',
      sub: `${resumen?.confirmadas ?? 0} confirmadas` },
    { label:'Mesas ocupadas',     valor: `${resumen?.mesas_ocupadas ?? 0} / ${resumen?.total_mesas ?? 0}`,
      icono:'fas fa-utensils', color:'warning',
      sub: `${resumen?.mesas_reservadas ?? 0} reservadas` },
    { label:'Cancelaciones hoy',  valor: (resumen?.canceladas ?? 0) + (resumen?.no_shows ?? 0),
      icono:'fas fa-circle-xmark', color:'danger',
      sub: `${resumen?.no_shows ?? 0} no-shows` },
  ];

  return (
    <LayoutAdmin titulo="Dashboard">

      {/* KPIs */}
      <div className="row g-3 mb-4">
        {kpis.map(k => (
          <div key={k.label} className="col-6 col-xl-3">
            <div className={`card border-0 shadow-sm border-start border-4 border-${k.color}`}>
              <div className="card-body d-flex align-items-center gap-3 py-3">
                <div className={`rounded-circle bg-${k.color} bg-opacity-10 p-2`}
                  style={{ width:44, height:44, display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <i className={`${k.icono} text-${k.color}`}></i>
                </div>
                <div>
                  <div className="small text-muted">{k.label}</div>
                  <div className="fs-5 fw-bold">{k.valor}</div>
                  <div className="small text-muted">{k.sub}</div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3 mb-4">

        {/* Gráfico semana */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h6 className="mb-0 fw-semibold">Reservas de la semana</h6>
                  <small className="text-muted">
                    Almuerzo hoy: <strong>{resumen?.turno_almuerzo?.total ?? 0}</strong>
                    &nbsp;·&nbsp;
                    Cena: <strong>{resumen?.turno_cena?.total ?? 0}</strong>
                  </small>
                </div>
                <Link to="/reportes" className="btn btn-sm btn-outline-primary">Ver reportes</Link>
              </div>
              <div className="d-flex align-items-end gap-2" style={{ height:150, padding:'0 4px' }}>
                {barras.map(b => {
                  const esHoy = b.dia === DIAS[new Date().getDay()];
                  return (
                    <div key={b.dia} className="text-center flex-fill d-flex flex-column justify-content-end" style={{ height:'100%' }}>
                      <div style={{
                        height: `${Math.max((b.total / maxBarras) * 100, b.total > 0 ? 8 : 0)}%`,
                        background: esHoy
                          ? 'linear-gradient(180deg,#198754 0%,#75d6a1 100%)'
                          : 'linear-gradient(180deg,#0d6efd 0%,#6ea8fe 100%)',
                        borderRadius:'4px 4px 0 0', minHeight: b.total > 0 ? 6 : 2,
                        transition:'height 0.4s ease', position:'relative',
                      }}>
                        {b.total > 0 && (
                          <span style={{ position:'absolute', top:'-18px', left:'50%',
                            transform:'translateX(-50%)', fontSize:'0.65rem', fontWeight:700,
                            color: esHoy ? '#198754' : '#0d6efd' }}>{b.total}</span>
                        )}
                      </div>
                      <small className={`mt-1 ${esHoy ? 'fw-bold text-success' : 'text-muted'}`}
                        style={{ fontSize:'0.72rem' }}>{b.dia}</small>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Distribución hoy */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h6 className="mb-3 fw-semibold">Distribución de hoy</h6>
              <div className="d-flex gap-2 mb-3">
                {[
                  { label:'Almuerzo', data: resumen?.turno_almuerzo, color:'warning' },
                  { label:'Cena',     data: resumen?.turno_cena,     color:'primary' },
                ].map(t => (
                  <div key={t.label} className={`flex-fill text-center rounded-3 p-2 bg-${t.color} bg-opacity-10 border border-${t.color}`}>
                    <div className={`fw-bold fs-5 text-${t.color}`}>{t.data?.total ?? 0}</div>
                    <div className="small text-muted">{t.label}</div>
                    <div className="small text-muted">{t.data?.personas ?? 0} personas</div>
                  </div>
                ))}
              </div>
              <div className="small fw-semibold text-muted mb-2">Zonas solicitadas hoy</div>
              {resumen?.por_zona?.length > 0 ? (
                <ul className="list-group list-group-flush">
                  {resumen.por_zona.map(z => (
                    <li key={z.zona} className="list-group-item d-flex justify-content-between align-items-center px-0 py-1">
                      <span className="text-capitalize">{z.zona}</span>
                      <span className="badge bg-primary rounded-pill">{z.total}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted small mb-0">Sin reservas hoy</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">

        {/* Reservas de hoy con cambio de estado */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white d-flex justify-content-between align-items-center py-2">
              <span className="fw-semibold">
                Reservas de hoy
                <span className="text-muted fw-normal ms-2" style={{ fontSize:'0.82rem' }}>{hoy}</span>
              </span>
              <span className="badge bg-warning text-dark rounded-pill">
                {resumen?.pendientes ?? 0} pendientes
              </span>
            </div>
            <div className="table-responsive">
              {loadingR ? (
                <div className="text-center py-3 text-muted small">
                  <i className="fas fa-spinner fa-spin me-1"></i> Cargando...
                </div>
              ) : (
                <table className="table table-hover align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th>Titular</th>
                      <th>Mesa</th>
                      <th>Hora</th>
                      <th>Pers.</th>
                      <th>Zona</th>
                      <th>Estado</th>
                      <th>Cambiar estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservas.length > 0 ? reservas.map(r => (
                      <tr key={r.idreserva}>
                        <td>
                          <div className="fw-semibold">{r.nombre_titular}</div>
                          <div className="text-muted" style={{ fontSize:'0.75rem' }}>{r.telefono_titular}</div>
                        </td>
                        <td>{r.nombremessa ?? '—'}</td>
                        <td>{r.horainicio}</td>
                        <td>{r.cantidadpersonas}</td>
                        <td className="text-capitalize">{r.zona || '—'}</td>
                        <td>
                          <span className={`badge bg-${BADGE_ESTADO[r.estadoreserva] ?? 'secondary'}`}>
                            {LABEL_ESTADO[r.estadoreserva] ?? '—'}
                          </span>
                        </td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            style={{ minWidth: 125 }}
                            value={r.estadoreserva}
                            onChange={e => cambiarEstado(r.idreserva, e.target.value)}>
                            <option value="1">Pendiente</option>
                            <option value="2">Confirmada</option>
                            <option value="3">Entregada</option>
                            <option value="4">Cancelada</option>
                            <option value="5">No-show</option>
                          </select>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="7" className="text-center text-muted py-3">
                          No hay reservas para hoy
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
            {totalPags > 1 && (
              <div className="card-footer bg-white d-flex justify-content-between align-items-center py-2">
                <button className="btn btn-sm btn-outline-secondary"
                  disabled={pagina === 1} onClick={() => setPagina(p => p - 1)}>
                  <i className="fas fa-chevron-left me-1"></i> Anterior
                </button>
                <small className="text-muted">Página {pagina} de {totalPags}</small>
                <button className="btn btn-sm btn-outline-secondary"
                  disabled={pagina === totalPags} onClick={() => setPagina(p => p + 1)}>
                  Siguiente <i className="fas fa-chevron-right ms-1"></i>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Accesos rápidos */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white py-2">
              <span className="fw-semibold">Accesos rápidos</span>
            </div>
            <div className="card-body d-flex flex-column gap-2">
              {accesosRapidos.map(a => (
                <Link key={a.to} to={a.to}
                  className="btn btn-outline-secondary text-start d-flex align-items-center gap-2">
                  <i className={`${a.icono} text-primary`} style={{ width:18 }}></i>
                  {a.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Estado de mesas */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white d-flex justify-content-between align-items-center py-2">
          <span className="fw-semibold">Estado actual de mesas</span>
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className={`btn btn-sm ${lunesHabilitado ? 'btn-outline-danger' : 'btn-outline-success'}`}
              onClick={cambiarAtencionLunes}
              disabled={actualizandoLunes}
            >
              {actualizandoLunes
                ? 'Actualizando...'
                : lunesHabilitado
                  ? 'Deshabilitar atención lunes'
                  : 'Habilitar atención lunes'}
            </button>
            {restauranteCerradoHoy ? (
              <span className="badge bg-secondary">Cerrado hoy</span>
            ) : (
              <div className="d-flex gap-2">
                <span className="badge bg-success">Disponible</span>
                <span className="badge bg-danger">Ocupada</span>
                <span className="badge bg-warning text-dark">Reservada</span>
                <span className="badge bg-secondary">Mantenimiento</span>
              </div>
            )}
          </div>
        </div>
        <div className="card-body">
          {restauranteCerradoHoy ? (
            <p className="text-muted text-center mb-0">
              <i className="fas fa-door-closed me-2"></i>
              No hay atención programada para hoy ({diaHoy.toLowerCase()}). Los estados mostrados corresponden al último registro operativo.
            </p>
          ) : mesas.length === 0 ? (
            <p className="text-muted text-center mb-0">No hay mesas registradas</p>
          ) : (
            <div className="row g-2">
              {mesas.map(m => (
                <div key={m.idmesa} className="col-4 col-md-2">
                  <div className={`rounded-3 p-2 text-center bg-${COLOR_MESA[m.estadouso] ?? 'secondary'} ${TEXT_MESA[m.estadouso] ?? 'text-white'}`}
                    style={{ fontSize:'0.8rem', fontWeight:600 }}>
                    {m.nombremessa}<br />
                    <small style={{ fontWeight:400, opacity:0.85 }}>
                      {LABEL_MESA[m.estadouso] ?? '—'}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

    </LayoutAdmin>
  );
};

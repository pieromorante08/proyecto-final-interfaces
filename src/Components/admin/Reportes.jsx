import React, { useState, useEffect, useCallback } from 'react';
import LayoutAdmin from './LayoutAdmin';

const API_BASE = 'http://localhost:8012/admin_restaurant/public/api';

const LABEL_ESTADO = { 1:'Pendiente', 2:'Confirmada', 3:'Entregada', 4:'Cancelada', 5:'No-show' };
const BADGE_ESTADO = { 1:'warning',   2:'info',       3:'success',   4:'danger',    5:'secondary' };
const BADGE_MESA   = { 1:'success', 2:'danger', 3:'warning', 0:'secondary' };
const LABEL_MESA   = { 1:'Disponible', 2:'Ocupada', 3:'Reservada', 0:'Mantenimiento' };
const BADGE_PLATO  = e => e === 1 ? 'success' : 'secondary';

const TABS = ['Reservas','Clientes','Platos','Mesas'];

const fechaActual = new Date();
const hoy = `${fechaActual.getFullYear()}-${String(fechaActual.getMonth() + 1).padStart(2, '0')}-${String(fechaActual.getDate()).padStart(2, '0')}`;
const inicioMes = hoy.slice(0,8) + '01';

export const Reportes = () => {
  const [tab, setTab] = useState('Reservas');

  // ── Reservas ──
  const [reservas,     setReservas]     = useState([]);
  const [totalRes,     setTotalRes]     = useState(0);
  const [paginaRes,    setPaginaRes]    = useState(1);
  const [totalPagsRes, setTotalPagsRes] = useState(1);
  const [filtroInicio, setFiltroInicio] = useState(inicioMes);
  const [filtroFin,    setFiltroFin]    = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [loadingRes,   setLoadingRes]   = useState(false);

  // ── Clientes ──
  const [clientes,     setClientes]     = useState([]);
  const [loadingCli,   setLoadingCli]   = useState(false);

  // ── Platos ──
  const [platos,       setPlatos]       = useState([]);
  const [loadingPla,   setLoadingPla]   = useState(false);

  // ── Mesas ──
  const [mesas,        setMesas]        = useState([]);
  const [loadingMes,   setLoadingMes]   = useState(false);

  // ── Backup ──
  const [backups,       setBackups]      = useState([]);
  const [loadingBack,   setLoadingBack]  = useState(false);
  const [generando,     setGenerando]    = useState(false);

  // ── Exportar CSV ──
  const exportar = (tipo) => {
    let url = `${API_BASE}/export/${tipo}`;
    if (tipo === 'reservas') {
      const params = new URLSearchParams();
      if (filtroInicio) params.set('fecha_inicio', filtroInicio);
      if (filtroFin) params.set('fecha_fin', filtroFin);
      if (filtroEstado) params.set('estado', filtroEstado);
      const query = params.toString();
      if (query) url += `?${query}`;
    }
    window.open(url, '_blank');
  };

  // ── Generar backup ──
  const generarBackup = async () => {
    setGenerando(true);
    try {
      const r = await fetch(`${API_BASE}/backup/generar`);
      const d = await r.json();
      if (d.success) {
        alert(`✓ Backup generado: ${d.archivo} (${d.tamaño_kb} KB)`);
        cargarBackups();
      } else {
        alert('Error: ' + d.message);
      }
    } catch { alert('No se pudo conectar con el servidor'); }
    finally { setGenerando(false); }
  };

  const cargarBackups = useCallback(() => {
    setLoadingBack(true);
    fetch(`${API_BASE}/backup/listar`)
      .then(r => r.json())
      .then(d => { setBackups(d.backups ?? []); setLoadingBack(false); })
      .catch(() => setLoadingBack(false));
  }, []);

  const descargarBackup = (archivo) => {
    window.open(`${API_BASE}/backup/descargar/${archivo}`, '_blank');
  };

  const eliminarBackup = async (archivo) => {
    if (!window.confirm(`¿Eliminar ${archivo}?`)) return;
    await fetch(`${API_BASE}/backup/eliminar/${archivo}`, { method: 'DELETE' });
    cargarBackups();
  };

  // ── Carga reservas ──
  const cargarReservas = useCallback((pag, inicio, fin, estado, silencioso = false) => {
    if (!silencioso) setLoadingRes(true);
    let url = `${API_BASE}/reservas?per_page=15&page=${pag}`;
    if (inicio) url += `&fecha_inicio=${inicio}`;
    if (fin)    url += `&fecha_fin=${fin}`;
    if (estado) url += `&estado=${estado}`;

    fetch(url)
      .then(r => r.json())
      .then(data => {
        setReservas(Array.isArray(data.data) ? data.data : []);
        setTotalRes(data.total ?? 0);
        setTotalPagsRes(data.last_page ?? 1);
        if (!silencioso) setLoadingRes(false);
      })
      .catch(() => {
        if (!silencioso) setLoadingRes(false);
      });
  }, []);

  // ── Carga según tab activo ──
  useEffect(() => {
    if (tab === 'Clientes' && clientes.length === 0) {
      setLoadingCli(true);
      fetch(`${API_BASE}/clientes`).then(r=>r.json()).then(d=>{ setClientes(Array.isArray(d)?d:[]); setLoadingCli(false); }).catch(()=>setLoadingCli(false));
    }
    if (tab === 'Platos' && platos.length === 0) {
      setLoadingPla(true);
      fetch(`${API_BASE}/listarplatos`).then(r=>r.json()).then(d=>{ setPlatos(Array.isArray(d)?d:[]); setLoadingPla(false); }).catch(()=>setLoadingPla(false));
    }
    if (tab === 'Mesas' && mesas.length === 0) {
      setLoadingMes(true);
      fetch(`${API_BASE}/mesas`).then(r=>r.json()).then(d=>{ setMesas(Array.isArray(d)?d:[]); setLoadingMes(false); }).catch(()=>setLoadingMes(false));
    }
    if (tab === 'Backup') cargarBackups();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  useEffect(() => {
    if (tab === 'Reservas') {
      cargarReservas(paginaRes, filtroInicio, filtroFin, filtroEstado);
    }
  }, [tab, paginaRes, filtroInicio, filtroFin, filtroEstado, cargarReservas]);

  useEffect(() => {
    if (tab !== 'Reservas') return undefined;
    const intervalo = window.setInterval(
      () => cargarReservas(paginaRes, filtroInicio, filtroFin, filtroEstado, true),
      15000
    );
    return () => window.clearInterval(intervalo);
  }, [tab, paginaRes, filtroInicio, filtroFin, filtroEstado, cargarReservas]);

  const cambiarEstadoReporte = async (idreserva, nuevoEstado) => {
    try {
      const response = await fetch(`${API_BASE}/reservas/${idreserva}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estadoreserva: parseInt(nuevoEstado) }),
      });
      if (response.ok) {
        setReservas(prev => prev.map(r =>
          r.idreserva === idreserva
            ? { ...r, estadoreserva: parseInt(nuevoEstado) }
            : r
        ));
      }
    } catch { /* silencioso */ }
  };

  const cambiarPaginaRes = p => setPaginaRes(p);

  // ── KPIs rápidos de reservas ──
  const pendientes  = reservas.filter(r => r.estadoreserva === 1).length;
  const entregadas  = reservas.filter(r => r.estadoreserva === 3).length;
  const canceladas  = reservas.filter(r => r.estadoreserva === 4).length;

  return (
    <LayoutAdmin titulo="Reportes">
      <h4 className="fw-bold mb-4">Panel de Reportes</h4>

      {/* ── KPIs ── */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-6">
          <div className="card border-0 shadow-sm text-center py-3 h-100">
            <div className="fs-4 fw-bold text-primary">{totalRes}</div>
            <div className="small text-muted">Reservas en rango</div>
            <div className="small fw-semibold text-warning">{pendientes} pendientes</div>
          </div>
        </div>
        <div className="col-6 col-md-6">
          <div className="card border-0 shadow-sm text-center py-3 h-100">
            <div className="fs-4 fw-bold text-success">{entregadas}</div>
            <div className="small text-muted">Entregadas</div>
            <div className="small fw-semibold text-danger">{canceladas} canceladas</div>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="card border-0 shadow-sm rounded-3">
        <div className="card-header bg-white border-bottom px-3 pt-3 pb-0">
          <ul className="nav nav-tabs border-0 flex-nowrap" style={{ overflowX:'auto' }}>
            {TABS.map(t => (
              <li key={t} className="nav-item">
                <button
                  className={`nav-link ${tab===t ? 'active fw-semibold' : 'text-muted'}`}
                  onClick={() => setTab(t)}
                  style={{ whiteSpace:'nowrap', background:'none', border:'none' }}>
                  {t}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="card-body p-3">

          {/* ══ RESERVAS ══ */}
          {tab === 'Reservas' && (
            <>
              {/* Filtros */}
              <div className="row g-2 mb-3 align-items-end">
                <div className="col-auto">
                  <label className="form-label small mb-1">Desde</label>
                  <input type="date" className="form-control form-control-sm"
                    value={filtroInicio}
                    onChange={e => {
                      setFiltroInicio(e.target.value);
                      setPaginaRes(1);
                    }} />
                </div>
                <div className="col-auto">
                  <label className="form-label small mb-1">Hasta</label>
                  <input type="date" className="form-control form-control-sm"
                    value={filtroFin}
                    onChange={e => {
                      setFiltroFin(e.target.value);
                      setPaginaRes(1);
                    }} />
                </div>
                <div className="col-auto">
                  <label className="form-label small mb-1">Estado</label>
                  <select className="form-select form-select-sm"
                    value={filtroEstado}
                    onChange={e => {
                      setFiltroEstado(e.target.value);
                      setPaginaRes(1);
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
                  <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => cargarReservas(paginaRes, filtroInicio, filtroFin, filtroEstado)}
                    disabled={loadingRes}
                  >
                    <i className="fas fa-rotate me-1"></i> Actualizar
                  </button>
                </div>
                <div className="col-auto">
                  <button className="btn btn-success btn-sm" onClick={() => exportar('reservas')}>
                    <i className="fas fa-file-csv me-1"></i> Exportar CSV
                  </button>
                </div>
                <div className="col-auto ms-auto">
                  <small className="text-muted">{totalRes} resultados</small>
                </div>
              </div>

              {loadingRes ? (
                <div className="text-center py-4 text-muted">
                  <i className="fas fa-spinner fa-spin me-2"></i>Cargando...
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0 small">
                    <thead className="table-dark">
                      <tr>
                        <th>#</th>
                        <th>Titular</th>
                        <th>Teléfono</th>
                        <th>Correo</th>
                        <th>Mesa</th>
                        <th>Fecha</th>
                        <th>Hora</th>
                        <th>Pers.</th>
                        <th>Zona</th>
                        <th>Celebración</th>
                        <th>Notas</th>
                        <th>Estado</th>
                        <th>Cambiar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reservas.length > 0 ? reservas.map((r, i) => (
                        <tr key={r.idreserva}>
                          <td className="text-muted">{((paginaRes-1)*15)+i+1}</td>
                          <td className="fw-semibold">{r.nombre_titular || '—'}</td>
                          <td>{r.telefono_titular || '—'}</td>
                          <td>{r.correo_titular || '—'}</td>
                          <td>{r.nombremessa || '—'}</td>
                          <td>{r.fechareserva}</td>
                          <td>{r.horainicio}</td>
                          <td>{r.cantidadpersonas}</td>
                          <td className="text-capitalize">{r.zona || '—'}</td>
                          <td>{r.celebracion || '—'}</td>
                          <td style={{ maxWidth:120, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                            {r.notas || '—'}
                          </td>
                          <td>
                            <span className={`badge bg-${BADGE_ESTADO[r.estadoreserva]??'secondary'}`}>
                              {LABEL_ESTADO[r.estadoreserva]??'—'}
                            </span>
                          </td>
                          <td>
                            <select
                              className="form-select form-select-sm"
                              style={{ minWidth: 115 }}
                              value={r.estadoreserva}
                              onChange={e => cambiarEstadoReporte(r.idreserva, e.target.value)}>
                              <option value="1">Pendiente</option>
                              <option value="2">Confirmada</option>
                              <option value="3">Entregada</option>
                              <option value="4">Cancelada</option>
                              <option value="5">No-show</option>
                            </select>
                          </td>
                        </tr>
                      )) : (
                        <tr><td colSpan="13" className="text-center text-muted py-4">No hay reservas en este rango.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Paginación */}
              {totalPagsRes > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-3">
                  <button className="btn btn-sm btn-outline-secondary"
                    disabled={paginaRes === 1}
                    onClick={() => cambiarPaginaRes(paginaRes - 1)}>
                    <i className="fas fa-chevron-left me-1"></i> Anterior
                  </button>
                  <small className="text-muted">Página {paginaRes} de {totalPagsRes}</small>
                  <button className="btn btn-sm btn-outline-secondary"
                    disabled={paginaRes === totalPagsRes}
                    onClick={() => cambiarPaginaRes(paginaRes + 1)}>
                    Siguiente <i className="fas fa-chevron-right ms-1"></i>
                  </button>
                </div>
              )}
            </>
          )}

          {/* ══ CLIENTES ══ */}
          {tab === 'Clientes' && (
            loadingCli ? (
              <div className="text-center py-4 text-muted">
                <i className="fas fa-spinner fa-spin me-2"></i>Cargando...
              </div>
            ) : (
              <>
                <div className="d-flex justify-content-end mb-2">
                  <button className="btn btn-success btn-sm" onClick={() => exportar('clientes')}>
                    <i className="fas fa-file-csv me-1"></i> Exportar CSV
                  </button>
                </div>
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-dark">
                      <tr><th>#</th><th>DNI</th><th>Nombres</th><th>Teléfono</th><th>Correo</th><th>Fecha registro</th></tr>
                    </thead>
                    <tbody>
                      {clientes.length > 0 ? clientes.map((c,i) => (
                        <tr key={c.idcliente}>
                          <td>{i+1}</td><td>{c.dni}</td>
                          <td className="fw-semibold">{c.nombres}</td>
                          <td>{c.telefono}</td><td>{c.correo}</td><td>{c.fechasistema}</td>
                        </tr>
                      )) : (
                        <tr><td colSpan="6" className="text-center text-muted py-4">No hay clientes.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )
          )}

          {/* ══ PLATOS ══ */}
          {tab === 'Platos' && (
            loadingPla ? (
              <div className="text-center py-4 text-muted"><i className="fas fa-spinner fa-spin me-2"></i>Cargando...</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-dark">
                    <tr><th>#</th><th>Nombre</th><th>Categoría</th><th>Estado</th></tr>
                  </thead>
                  <tbody>
                    {platos.length > 0 ? platos.map((p,i) => (
                      <tr key={p.idplato}>
                        <td>{i+1}</td>
                        <td className="fw-semibold">{p.nombreplato}</td>
                        <td><span className="badge bg-secondary">{p.categoria}</span></td>
                        <td><span className={`badge bg-${BADGE_PLATO(p.estadoplato)}`}>{p.estadoplato===1?'Activo':'Inactivo'}</span></td>
                      </tr>
                    )) : (
                      <tr><td colSpan="4" className="text-center text-muted py-4">No hay platos.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )
          )}

          {/* ══ MESAS ══ */}
          {tab === 'Mesas' && (
            loadingMes ? (
              <div className="text-center py-4 text-muted"><i className="fas fa-spinner fa-spin me-2"></i>Cargando...</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-dark">
                    <tr><th>#</th><th>Mesa</th><th>Descripción</th><th>Ubicación</th><th>Capacidad</th><th>Estado</th></tr>
                  </thead>
                  <tbody>
                    {mesas.length > 0 ? mesas.map((m,i) => (
                      <tr key={m.idmesa}>
                        <td>{i+1}</td>
                        <td className="fw-semibold">{m.nombremessa}</td>
                        <td>{m.descripcionmesa}</td>
                        <td>{m.ubicacionmesa}</td>
                        <td>{m.cantidadsillas} pers.</td>
                        <td><span className={`badge bg-${BADGE_MESA[m.estadouso]??'secondary'}`}>{LABEL_MESA[m.estadouso]??'—'}</span></td>
                      </tr>
                    )) : (
                      <tr><td colSpan="6" className="text-center text-muted py-4">No hay mesas.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )
          )}

        </div>
      </div>
    </LayoutAdmin>
  );
};

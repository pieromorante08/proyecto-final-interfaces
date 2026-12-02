import React, { useState, useEffect, useMemo } from 'react';
import Swal from 'sweetalert2';
import Navegacion from './Navegacion';
import Footer from './Footer';
import './styles.css';

const API_BASE = 'http://localhost:8012/admin_restaurant/public/api';
const DIAS_SEMANA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const ALMUERZO_SEMANA = ['12:30','13:30','14:30','15:30'];
const ALMUERZO_DOMINGO = ['12:00','13:30','15:00','16:30'];
const HORARIO_CENA = ['19:00','20:30','21:30','22:30'];
const DURACION_RESERVA_MINUTOS = 90;
const LABEL_ESTADO_MESA = {
  reservada: 'Ya reservada',
  capacidad_insuficiente: 'Capacidad insuficiente',
  mantenimiento: 'Mantenimiento',
  no_disponible: 'No disponible',
};

const sumarMinutosHora = (hora, minutos) => {
  const [horaInicio, minutoInicio] = hora.split(':').map(Number);
  const total = (horaInicio * 60) + minutoInicio + minutos;
  const horaFin = Math.floor(total / 60) % 24;
  const minutoFin = total % 60;
  return `${String(horaFin).padStart(2, '0')}:${String(minutoFin).padStart(2, '0')}`;
};

const fechaLocal = fecha => {
  const year = fecha.getFullYear();
  const month = String(fecha.getMonth() + 1).padStart(2, '0');
  const day = String(fecha.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const diaEstaCerrado = (fecha, horarios) => {
  const horario = horarios.find(h => h.dia === DIAS_SEMANA[fecha.getDay()]);
  return horario ? horario.turno === 'Cerrado' : fecha.getDay() === 1;
};

export default function Reserva() {
  const [fecha, setFecha]         = useState(() => fechaLocal(new Date()));
  const [personas, setPersonas]   = useState('2');
  const [hora, setHora]           = useState('13:30');
  const [zona, setZona]           = useState('');
  const [mesaId, setMesaId]       = useState('');
  const [mesasZona, setMesasZona] = useState([]);
  const [cargandoMesas, setCargandoMesas] = useState(false);
  const [errorMesas, setErrorMesas] = useState('');
  const [revisionMesas, setRevisionMesas] = useState(0);
  const [mesaConfirmada, setMesaConfirmada] = useState('');
  const [celebra, setCelebra]     = useState([]);
  const [form, setForm]           = useState({ nombre: '', telefono: '', email: '', notas: '' });
  const [enviado, setEnviado]     = useState(false);
  const [horarios, setHorarios]   = useState([]);
  const [horariosCargados, setHorariosCargados] = useState(false);
  const [pagoAbierto, setPagoAbierto] = useState(false);
  const [procesandoPago, setProcesandoPago] = useState(false);
  const [metodoPago, setMetodoPago] = useState('Tarjeta de prueba');

  const fechaHoy = new Date();
  fechaHoy.setHours(0, 0, 0, 0);
  const hoyKey = fechaLocal(fechaHoy);
  const fechaMaxima = new Date(fechaHoy);
  fechaMaxima.setDate(fechaMaxima.getDate() + 3);
  const fechaMaximaKey = fechaLocal(fechaMaxima);
  const estaCerrado = date => diaEstaCerrado(date, horarios);
  const fechasRapidas = [];
  const fechaCandidata = new Date(fechaHoy);
  while (fechasRapidas.length < 4 && fechaCandidata <= fechaMaxima) {
    if (!estaCerrado(fechaCandidata)) {
      fechasRapidas.push({
        value: fechaLocal(fechaCandidata),
        date: new Date(fechaCandidata),
      });
    }
    fechaCandidata.setDate(fechaCandidata.getDate() + 1);
  }

  const toggleCelebra = v => setCelebra(p => p.includes(v) ? p.filter(x => x !== v) : [...p, v]);
  const handleChange  = e => setForm({ ...form, [e.target.name]: e.target.value });
  const PRECIO_POR_PERSONA = 40;
  const montoTotal = parseInt(personas || 0) * PRECIO_POR_PERSONA;
  const requiereDeposito = parseInt(personas || 0) >= 6;

  const handleSubmit = e => {
    e.preventDefault();
    if (!zona) {
      Swal.fire('Selecciona una zona', 'Elige el ambiente para continuar.', 'warning');
      return;
    }
    if (cargandoMesas || errorMesas) {
      Swal.fire('Mesas no disponibles', 'Espera a que se compruebe la disponibilidad de las mesas.', 'warning');
      return;
    }
    if (!mesaId) {
      Swal.fire('Selecciona una mesa', 'Elige un número de mesa disponible para continuar.', 'warning');
      return;
    }
    if (esDiaCerrado) {
      Swal.fire('Día no disponible', `No hay atención programada para el ${diaSeleccionado.toLowerCase()}.`, 'warning');
      return;
    }
    if (!horasDisponibles.includes(hora)) {
      Swal.fire('Horario no disponible', 'Reserva con un mínimo de 2 horas y un máximo de 3 días de anticipación.', 'warning');
      return;
    }
    setPagoAbierto(true);
  };

  const confirmarPagoSimulado = async () => {
    const referencia = `TEST-${Date.now()}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
    setProcesandoPago(true);

    try {
      const response = await fetch(`${API_BASE}/savereservas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre_titular:    form.nombre,
          telefono_titular:  form.telefono,
          correo_titular:    form.email,
          fechareserva:      fecha,
          horainicio:        formatoHora(hora),
          horafin:           formatoHora(sumarMinutosHora(hora, DURACION_RESERVA_MINUTOS)),
          cantidadpersonas:  parseInt(personas),
          zona:              zona,
          mesa:              mesaSeleccionada?.idmesa,
          celebracion:       celebra.join(', '),
          notas:             form.notas,
          monto_por_persona: PRECIO_POR_PERSONA,
          referencia_pago:   referencia,
          tipopago:          `${metodoPago} - entorno de prueba`,
        }),
      });
      const result = await response.json();

      if (response.ok) {
        setMesaConfirmada(mesaSeleccionada?.nombremessa || '');
        setEnviado(true);
        setPagoAbierto(false);
      } else {
        const detalleErrores = result.errors
          ? Object.values(result.errors).flat().join(' ')
          : result.message;
        if (response.status === 422 && result.errors?.mesa) {
          setMesaId('');
          setRevisionMesas(actual => actual + 1);
        }
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: detalleErrores || 'No se pudo registrar la reserva',
        });
      }
    } catch {
      Swal.fire({
        icon: 'error',
        title: 'Error de conexión',
        text: 'No se pudo conectar con el servidor',
      });
    } finally {
      setProcesandoPago(false);
    }
  };

  const cerrarPago = () => {
    if (procesandoPago) return;
    setPagoAbierto(false);
  };
  // Cargar horarios desde la API
  useEffect(() => {
    fetch(`${API_BASE}/horarios-publicos`)
      .then(r => r.json())
      .then(data => setHorarios(Array.isArray(data) ? data : []))
      .catch(() => {})
      .finally(() => setHorariosCargados(true));
  }, []);

  useEffect(() => {
    if (!horariosCargados) return;

    const siguienteFecha = new Date(`${hoyKey}T00:00:00`);
    for (let i = 0; i <= 3; i += 1) {
      if (!diaEstaCerrado(siguienteFecha, horarios)) {
        if (i > 0) setFecha(fechaLocal(siguienteFecha));
        return;
      }
      siguienteFecha.setDate(siguienteFecha.getDate() + 1);
    }
  }, [horariosCargados, horarios, hoyKey]);

  const fechaSeleccionada = fecha ? new Date(`${fecha}T00:00:00`) : null;
  const diaSeleccionado = fechaSeleccionada ? DIAS_SEMANA[fechaSeleccionada.getDay()] : '';
  const horarioSeleccionado = horarios.find(h => h.dia === diaSeleccionado);
  const esDomingo = fechaSeleccionada ? fechaSeleccionada.getDay() === 0 : false;
  const esDiaCerrado = fechaSeleccionada ? estaCerrado(fechaSeleccionada) : false;

  const horariosAlmuerzo = esDomingo ? ALMUERZO_DOMINGO : ALMUERZO_SEMANA;
  const horariosCena = HORARIO_CENA;
  const ahora = new Date();
  const plazoMinimoReserva = new Date(ahora.getTime() + (2 * 60 * 60 * 1000));
  const plazoMaximoReserva = new Date(ahora.getTime() + (3 * 24 * 60 * 60 * 1000));
  const horarioDentroPlazo = horario => {
    const fechaHora = new Date(`${fecha}T${horario}:00`);
    return fechaHora >= plazoMinimoReserva && fechaHora <= plazoMaximoReserva;
  };
  const almuerzosDisponibles = horariosAlmuerzo.filter(horarioDentroPlazo);
  const cenasDisponibles = horariosCena.filter(horarioDentroPlazo);
  const turnoSeleccionado = horarioSeleccionado ? horarioSeleccionado.turno : '';
  const incluyeCena = !esDomingo && turnoSeleccionado !== 'Solo Almuerzo';
  const horasDisponibles = useMemo(
    () => [...almuerzosDisponibles, ...(incluyeCena ? cenasDisponibles : [])],
    [almuerzosDisponibles, cenasDisponibles, incluyeCena]
  );

  useEffect(() => {
    if (horasDisponibles.length > 0 && !horasDisponibles.includes(hora)) {
      setHora(horasDisponibles[0]);
    } else if (horasDisponibles.length === 0 && hora) {
      setHora('');
    }
  }, [horasDisponibles, hora]);

  const formatoHora = t => {
    const [hora24, minutos] = t.split(':').map(Number);
    const periodo = hora24 < 12 ? 'AM' : 'PM';
    const hora12 = hora24 % 12 || 12;
    return `${String(hora12).padStart(2, '0')}:${String(minutos).padStart(2, '0')} ${periodo}`;
  };
  const fechaResumen = fecha
    ? new Date(`${fecha}T00:00:00`).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }).replace('.', '')
    : 'Por elegir';
  const esHoy = fecha === hoyKey;
  const fechaResumenCompleta = fecha
    ? `${esHoy ? 'Hoy' : new Date(`${fecha}T00:00:00`).toLocaleDateString('es-PE', { weekday: 'short' }).replace('.', '')}, ${fechaResumen}`
    : '—';

  const opPersonas = [
    { v:'1', label:'1', sub:'Solo'    },
    { v:'2', label:'2', sub:'Pareja'  },
    { v:'4', label:'4', sub:'Personas' },
    { v:'6', label:'6', sub:'Personas' },
    { v:'8', label:'8+', sub:'Familia'},
  ];

  const zonas = [
    { v:'huarique', label:'Salón Huarique', desc:'Acogedor, techos altos de madera y servicio formal criollo.', img:'/img/salon.png' },
    { v:'terraza',  label:'Terraza Criolla', desc:'Brisa marina, jardineras de orégano y luz natural de Barranco.', img:'/img/terraza-criolla.png' },
    { v:'barra',    label:'Barra Pisquera',  desc:'Cerca a los barmans, ideal para piqueos y chilcanos de autor.', img:'/img/barra.png' },
  ];

  const mesaSeleccionada = mesasZona.find(
    mesa => mesa.disponible && String(mesa.idmesa) === String(mesaId)
  );
  const hayMesasDisponibles = mesasZona.some(mesa => mesa.disponible);

  useEffect(() => {
    if (!zona || !fecha || !hora || !personas) {
      setMesasZona([]);
      setMesaId('');
      setCargandoMesas(false);
      setErrorMesas('');
      return undefined;
    }

    let cancelado = false;
    const controlador = new AbortController();
    const parametros = new URLSearchParams({
      fechareserva: fecha,
      horainicio: hora,
      cantidadpersonas: personas,
      zona,
    });

    setCargandoMesas(true);
    setErrorMesas('');

    fetch(`${API_BASE}/mesas-disponibles?${parametros.toString()}`, {
      headers: { Accept: 'application/json' },
      signal: controlador.signal,
    })
      .then(response => {
        if (!response.ok) throw new Error('No se pudieron consultar las mesas.');
        return response.json();
      })
      .then(data => {
        if (cancelado) return;
        if (!Array.isArray(data)) throw new Error('La respuesta de mesas no es válida.');
        setMesasZona(data);
        setMesaId(actual => data.some(
          mesa => mesa.disponible && String(mesa.idmesa) === String(actual)
        ) ? actual : '');
      })
      .catch(error => {
        if (cancelado || error.name === 'AbortError') return;
        setMesasZona([]);
        setMesaId('');
        setErrorMesas('No se pudieron consultar las mesas. Inténtalo nuevamente.');
      })
      .finally(() => {
        if (!cancelado) setCargandoMesas(false);
      });

    return () => {
      cancelado = true;
      controlador.abort();
    };
  }, [zona, fecha, hora, personas, revisionMesas]);

  return (
    <div className="bajadon-page">
      <Navegacion />

      {/* HERO */}
      <div className="r-hero" style={{ backgroundImage: 'linear-gradient(rgba(0,0,0,.65), rgba(0,0,0,.75)), url(/img/portada.png)', backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: '#0b0b0b' }}>
        <div className="container text-center">
          <em>Bienvenido</em>
          <h1>Reserva tu mesa</h1>
          <p className="r-hero-sub">Te confirmamos por WhatsApp o correo en pocos minutos</p>
          <div className="r-hero-sep">✻</div>
          <div className="r-facts mx-auto mt-4 d-flex flex-wrap gap-0">
            <div className="r-fact">
              <b>Dirección en Barranco</b>
              Bajada de Baños 342, Barranco, Lima<br />
              <small>(a pasos del Puente de los Suspiros)</small>
            </div>
            <div className="r-fact">
              <b>Horarios de atención</b>
              Mar a Sáb: 12:30 pm – 4:00 pm | 7:30 pm – 11:30 pm<br />
              Dom: 12:00 pm – 5:30 pm<br />
              {horarios.find(h => h.dia === 'Lunes' && h.turno !== 'Cerrado')
                ? `Lun: ${horarios.find(h => h.dia === 'Lunes').apertura} – ${horarios.find(h => h.dia === 'Lunes').cierre}`
                : 'Lunes cerrado por tradición de mercado'}
            </div>
          </div>
        </div>
      </div>

      {/* MAIN */}
      <section className="py-5" style={{ background: 'var(--r-cream)' }}>
        <div className="container">
          <div className="row g-5 align-items-start">

            {/* COLUMNA PASOS */}
            <div className="col-lg-6">

              {/* PASO 1 */}
              <div className="r-card r-step-card mb-4 p-4">
                <div className="r-step-heading">
                  <div>
                    <span className="r-eyebrow">Paso 1.1</span>
                    <h2 className="r-card-title mt-1 mb-0">Fecha de visita</h2>
                  </div>
                  <span className="r-live-note"><i /> Disponibilidad en vivo</span>
                </div>
                <div className="r-date-options">
                  {fechasRapidas.map(({ value, date }, index) => {
                    const weekday = date.toLocaleDateString('es-PE', { weekday: 'long' });
                    const monthDay = date.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }).replace('.', '');
                    const daysFromToday = Math.round((date.getTime() - fechaHoy.getTime()) / 86400000);
                    const label = daysFromToday === 0 ? 'Hoy' : daysFromToday === 1 ? 'Mañana' : weekday;
                    return (
                      <button
                        key={value}
                        type="button"
                        className={`r-date-option ${fecha === value ? 'r-date-option-active' : ''}`}
                        onClick={() => setFecha(value)}
                        aria-pressed={fecha === value}>
                        <span className="r-date-label">{label}</span>
                        <strong>{monthDay}</strong>
                        <small>Seleccionar</small>
                      </button>
                    );
                  })}
                </div>
                <div className="r-date-custom">
                  <label htmlFor="fecha-reserva">▢ ¿Deseas otra fecha posterior?</label>
                  <input id="fecha-reserva" type="date" className="form-control r-input"
                    min={hoyKey}
                    max={fechaMaximaKey}
                    value={fecha}
                    onChange={e => setFecha(e.target.value)} />
                </div>
                <p className="r-date-note mb-0">
                  {esDiaCerrado
                    ? `No hay atención programada para el ${diaSeleccionado.toLowerCase()}. Selecciona otra fecha.`
                    : `Atención habilitada para el ${diaSeleccionado.toLowerCase()}${horarioSeleccionado ? ` (${horarioSeleccionado.turno})` : ''}.`}
                </p>
                <p className="r-date-note mt-2 mb-0">
                  Puedes reservar desde 2 horas hasta 3 días antes de tu visita.
                </p>
              </div>

              {/* PASO 2 */}
              <div className="r-card r-step-card mb-4 p-4">
                <div className="r-step-heading">
                  <div>
                    <span className="r-eyebrow">Paso 1.2</span>
                    <h2 className="r-card-title mt-1 mb-0">Número de personas</h2>
                  </div>
                  <span className="r-people-limit">Hasta 8 personas<br /><small>¿Más de 8? Escríbenos por WhatsApp</small></span>
                </div>
                <div className="row g-2 mt-3 mb-2">
                  {opPersonas.map(o => (
                    <div key={o.v} className="col">
                      <button
                        type="button"
                        className={`r-opt r-people-option w-100 ${personas === o.v ? 'r-opt-active' : ''}`}
                        onClick={() => setPersonas(o.v)}>
                        <strong>{o.label}</strong>
                        <small>{o.sub}</small>
                      </button>
                    </div>
                  ))}
                </div>
                <p className="r-date-note mb-0">Para 8 o más personas coordinamos contigo por WhatsApp el menú y la zona.</p>
              </div>

              {/* PASO 3 */}
              <div className="r-card r-step-card mb-4 p-4">
                <span className="r-eyebrow">Paso 1.3</span>
                <h2 className="r-card-title mt-1 mb-3">Turno y horario</h2>

                <div className="r-time-group mb-3">
                  <div className="r-time-heading">
                    <span><i aria-hidden="true">☼</i> {esDomingo ? 'Almuerzo criollo dominical' : 'Almuerzo criollo tradicional'}</span>
                    <small>{esDomingo ? 'Solo domingos' : 'Horarios de reserva'}</small>
                  </div>
                  <div className="r-time-options">
                    {almuerzosDisponibles.map(t => (
                      <button key={t} type="button"
                        className={`r-opt-t ${hora === t ? 'r-opt-t-active' : ''}`}
                        onClick={() => setHora(t)}>{formatoHora(t)}</button>
                    ))}
                    {almuerzosDisponibles.length === 0 && (
                      <small className="text-muted">No quedan horarios de almuerzo para esta fecha.</small>
                    )}
                  </div>
                </div>

                {!esDomingo && horarioSeleccionado?.turno !== 'Solo Almuerzo' && (
                  <div className="r-time-group">
                    <div className="r-time-heading">
                      <span><i aria-hidden="true">☾</i> Bajadón nocturno &amp; coctelería</span>
                      <small>Música en vivo &amp; Fogón</small>
                    </div>
                    <div className="r-time-options">
                      {cenasDisponibles.map(t => (
                        <button key={t} type="button"
                          className={`r-opt-t ${hora === t ? 'r-opt-t-active' : ''}`}
                          onClick={() => setHora(t)}>{formatoHora(t)}</button>
                      ))}
                      {cenasDisponibles.length === 0 && (
                        <small className="text-muted">No quedan horarios de cena para esta fecha.</small>
                      )}
                    </div>
                  </div>
                )}
                </div>

              {/* PASO 4 */}
              <div className="r-card mb-4 p-4">
                <span className="r-eyebrow">Paso 1.4</span>
                <h2 className="r-card-title mt-1 mb-3">Selección de zona</h2>
                <p className="r-sub mb-3">Elige el ambiente que mejor dialogue con tu encuentro culinario.</p>
                <div className="row g-3">
                  {zonas.map(z => (
                    <div key={z.v} className="col-md-4 col-6">
                      <button
                        className={`r-zone w-100 ${zona === z.v ? 'r-zone-active' : ''}`}
                        onClick={() => {
                          setZona(z.v);
                          setMesaId('');
                        }}>
                        <img src={z.img} alt={z.label} />
                        <span>{z.desc}</span>
                      </button>
                    </div>
                  ))}
                </div>
                {zona && (
                  <div className="mt-4">
                    <span className="r-eyebrow">Paso 1.5</span>
                    <h3 className="r-card-title mt-1 mb-2">Número de mesa</h3>
                    <p className="r-sub mb-3">
                      Elige una mesa libre para tu horario. La reserva dura 1 hora y 30 minutos.
                    </p>
                    {cargandoMesas ? (
                      <p className="text-muted mb-0">Consultando mesas disponibles...</p>
                    ) : errorMesas ? (
                      <div>
                        <p className="text-danger mb-2">{errorMesas}</p>
                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-sm"
                          onClick={() => setRevisionMesas(actual => actual + 1)}
                        >
                          Reintentar
                        </button>
                      </div>
                    ) : (
                      <>
                        {!hayMesasDisponibles && (
                          <p className="text-muted mb-2">
                            No hay mesas libres para este horario y grupo. Las mesas sombreadas no se pueden elegir.
                          </p>
                        )}
                        <div className="row g-2">
                        {mesasZona.map(mesa => (
                          <div className="col-6 col-md-4" key={mesa.idmesa}>
                            <button
                              type="button"
                              className={`r-table-choice w-100 ${mesa.disponible ? '' : 'r-table-choice-unavailable'} ${String(mesa.idmesa) === String(mesaId) ? 'r-table-choice-active' : ''}`}
                              onClick={() => {
                                if (mesa.disponible) setMesaId(String(mesa.idmesa));
                              }}
                              disabled={!mesa.disponible}
                              aria-pressed={String(mesa.idmesa) === String(mesaId)}
                            >
                              <strong>{mesa.nombremessa}</strong>
                              <span>{mesa.cantidadsillas} {Number(mesa.cantidadsillas) === 1 ? 'silla' : 'sillas'}</span>
                              <small>{mesa.ubicacionmesa}</small>
                              {!mesa.disponible && (
                                <small className="r-table-choice-status">
                                  {LABEL_ESTADO_MESA[mesa.estado_disponibilidad] || 'No disponible'}
                                </small>
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Ventajas */}
              <div className="r-evc d-flex gap-2 mb-4">
                {['Atención personalizada','Brindis de cortesía','Ambiente festivo'].map(v => (
                  <div key={v} className="r-evc-item flex-fill text-center">{v}</div>
                ))}
              </div>

              <div className="r-occasion-inline">
                <div className="r-occasion-banner">
                  <img src="/img/eventos.png" alt="Mesas reservadas y eventos especiales para celebraciones y reuniones de grupo" />
                </div>
                <div className="row g-2 r-occasion-benefits">
                  {[
                    { title:'Atención personalizada', text:'Grupos y celebraciones' },
                    { title:'Brindis de cortesía', text:'Pisco sour en aniversarios' },
                    { title:'Ambiente festivo', text:'Música criolla y calidez' },
                  ].map(item => (
                    <div className="col-md-4" key={item.title}>
                      <div className="r-occasion-benefit h-100">
                        <strong>{item.title}</strong>
                        <span>{item.text}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <a href="https://wa.me/51987654321" target="_blank" rel="noopener noreferrer" className="btn r-btn-oro r-occasion-inline-cta">
                  Cotizar eventos por WhatsApp
                </a>
              </div>

            </div>

            {/* COLUMNA FORMULARIO */}
            <div className="col-lg-6 sticky-lg">

              {/* Resumen */}
              <div className="r-resumen p-4 mb-3">
                <div className="r-summary-heading">
                  <h3 className="r-resumen-title mb-0"><span aria-hidden="true">✣</span> Resumen de tu mesa</h3>
                  <span className="r-summary-badge">Al instante</span>
                </div>
                <dl className="r-summary-grid mb-0">
                  <div>
                    <dt>Personas</dt>
                    <dd>{personas ? `${personas} comensales` : '—'}</dd>
                  </div>
                  <div>
                    <dt>Fecha</dt>
                    <dd>{fechaResumenCompleta}</dd>
                  </div>
                  <div>
                    <dt>Turno</dt>
                    <dd>{hora ? formatoHora(hora) : '—'}</dd>
                  </div>
                  <div>
                    <dt>Mesa</dt>
                    <dd>{mesaSeleccionada?.nombremessa || '—'}</dd>
                  </div>
                  <div>
                    <dt>S/ por persona</dt>
                    <dd>S/ {PRECIO_POR_PERSONA}.00</dd>
                  </div>
                  <div>
                    <dt>Total reserva</dt>
                    <dd className="fw-bold" style={{ color: '#b8860b' }}>
                      S/ {montoTotal.toFixed(2)}
                    </dd>
                  </div>
                </dl>
                <div className="r-summary-policy">
                  <span>◉ S/ {PRECIO_POR_PERSONA}.00 × {personas || '0'} personas = <strong>S/ {montoTotal.toFixed(2)}</strong></span>
                  <small>Se descuenta del consumo al llegar</small>
                </div>
              </div>

              {/* PASO 5 */}
              <div className="r-card r-holder-card p-4">
                <div className="r-holder-heading">
                  <span className="r-eyebrow">Paso 2</span>
                  <span className="r-holder-badge"><span aria-hidden="true">♢</span> Confirmación segura</span>
                </div>
                <h2 className="r-card-title mt-1 mb-2">Datos del titular y validación</h2>
                <p className="r-holder-intro">Usaremos tu teléfono para coordinar la reserva por WhatsApp y prevenir inasistencias.</p>

                {enviado ? (
                  <div className="text-center py-4">
                    <div style={{ fontSize:'2.5rem', color:'var(--r-gold)' }}>✓</div>
                    <h4 className="serif mt-3">¡Reserva recibida!</h4>
                    <p className="r-nota fw-semibold mb-1">Mesa asignada: {mesaConfirmada}</p>
                    <p className="r-nota">
                      Te contactaremos pronto para confirmar tu mesa.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label r-label">Nombre y apellidos</label>
                      <div className="r-holder-input-wrap">
                        <input type="text" name="nombre" className="form-control r-input"
                        placeholder="Ej. Camila Morales"
                        value={form.nombre} onChange={handleChange} required />
                        <span aria-hidden="true">▤</span>
                      </div>
                    </div>
                    <div className="mb-3">
                      <div className="r-holder-phone-label">
                        <label className="form-label r-label mb-0">Teléfono móvil (WhatsApp)</label>
                        <small>Máx. 1 reserva activa por número / día</small>
                      </div>
                      <div className="input-group r-holder-phone">
                        <span className="input-group-text r-input"><span aria-hidden="true">▮</span> +51</span>
                        <input type="tel" name="telefono" className="form-control r-input"
                          placeholder="987 654 321" value={form.telefono} onChange={handleChange} required />
                      </div>
                      <div className="r-holder-verify-note">
                        <span aria-hidden="true">▯</span>
                        <span>Te contactaremos por WhatsApp para coordinar y confirmar tu reserva.</span>
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="form-label r-label">Correo electrónico</label>
                      <div className="r-holder-input-wrap">
                        <input type="email" name="email" className="form-control r-input"
                          placeholder="tu-correo@ejemplo.pe" value={form.email} onChange={handleChange} />
                        <span aria-hidden="true">✉</span>
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label r-label">¿Celebras algo especial?</label>
                      <div className="d-flex flex-wrap gap-2">
                        {[
                          { label:'Cumpleaños', icon:'🎂' },
                          { label:'Aniversario', icon:'🥂' },
                          { label:'Con amigos', icon:'🍽️' },
                          { label:'Trabajo', icon:'💼' },
                        ].map(({ label, icon }) => (
                          <button key={label} type="button"
                            className={`r-chip ${celebra.includes(label) ? 'r-chip-active' : ''}`}
                            onClick={() => toggleCelebra(label)}>{icon} {label}</button>
                        ))}
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label r-label">Notas o restricciones (opcional)</label>
                      <textarea name="notas" className="form-control r-input" rows="2"
                        placeholder="Ej. Una persona alérgica a los mariscos, mesa tranquila junto a ventana..."
                        value={form.notas} onChange={handleChange}></textarea>
                    </div>

                    <div className="r-pol p-3 mb-4">
                      <div className="r-policy-heading">
                        <strong><span aria-hidden="true">♢</span> Pago de reserva — S/ {PRECIO_POR_PERSONA}.00 por persona</strong>
                        <span>Obligatorio</span>
                      </div>
                      <div className="r-policy-case r-policy-case-deposit">
                        <strong>
                          {personas
                            ? `${personas} persona${parseInt(personas) > 1 ? 's' : ''} — Total: S/ ${montoTotal.toFixed(2)}`
                            : 'Selecciona el número de personas'}
                        </strong>
                        <p>
                          Se cobra S/ {PRECIO_POR_PERSONA}.00 por persona para confirmar tu reserva.
                          Este monto se descuenta íntegro de tu consumo al llegar al restaurante.
                          Reembolsable si cancelas con 12 h de anticipación.
                        </p>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="btn r-btn-dark r-confirm-button w-100"
                      disabled={esDiaCerrado || !horasDisponibles.includes(hora) || !zona || !mesaId || cargandoMesas || Boolean(errorMesas)}
                    >
                      Continuar al pago simulado <span aria-hidden="true">→</span>
                    </button>
                    <p className="r-confirm-disclaimer text-center mt-2 mb-0">
                      Al confirmar tu reserva, aceptas nuestra política de tolerancia de 15 min. Te enviaremos un WhatsApp 24 horas antes para ratificar con un simple “SÍ”. Cuidemos las mesas de nuestros fogones criollos: si no puedes asistir, avísanos con tiempo para ceder tu lugar.
                    </p>
                  </form>
                )}

                {pagoAbierto && (
                  <div
                    className="modal d-block"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="pago-simulado-titulo"
                    style={{ background: 'rgba(0,0,0,0.6)', zIndex: 1050 }}
                  >
                    <div className="modal-dialog modal-dialog-centered">
                      <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
                        <div className="modal-header bg-dark text-white border-0 px-4 py-3">
                          <div>
                            <div className="small text-uppercase" style={{ color: '#d9b866', letterSpacing: '0.12em' }}>
                              El Bajadón · Reservas
                            </div>
                            <h5 className="modal-title fw-bold mt-1" id="pago-simulado-titulo">
                              Confirmación de pago
                            </h5>
                          </div>
                          <button
                            type="button"
                            className="btn-close btn-close-white"
                            aria-label="Cerrar"
                            onClick={cerrarPago}
                            disabled={procesandoPago}
                          />
                        </div>
                        <div className="modal-body p-4">
                          <div className="rounded-3 p-3 mb-4" style={{ background: '#fbf6e9', border: '1px solid #eadfbe' }}>
                            <div className="d-flex justify-content-between align-items-center">
                              <div>
                                <div className="small text-muted">Total de la reserva</div>
                                <strong className="fs-3" style={{ color: '#72551b' }}>S/ {montoTotal.toFixed(2)}</strong>
                              </div>
                              <span className="rounded-circle d-flex align-items-center justify-content-center"
                                style={{ width: 48, height: 48, background: '#eee2c3', color: '#72551b' }}>
                                <i className="fas fa-receipt"></i>
                              </span>
                            </div>
                            <div className="small text-muted border-top mt-2 pt-2">
                              {personas} personas <span className="mx-1">·</span> {fechaResumenCompleta} <span className="mx-1">·</span> {formatoHora(hora)}
                              <span className="mx-1">·</span> Mesa {mesaSeleccionada?.nombremessa || '—'}
                            </div>
                          </div>
                          <div className="fw-semibold mb-2">Selecciona un método</div>
                          <div className="row g-2 mb-3">
                            {[
                              { value: 'Tarjeta de prueba', label: 'Tarjeta de prueba', icon: 'fa-credit-card', detail: 'Confirmación inmediata' },
                              { value: 'Billetera digital de prueba', label: 'Billetera digital de prueba', icon: 'fa-mobile-alt', detail: 'Confirmación inmediata' },
                            ].map(metodo => (
                              <div className="col-6" key={metodo.value}>
                                <button
                                  type="button"
                                  className="btn w-100 h-100 text-start p-3 rounded-3"
                                  style={{
                                    border: `1px solid ${metodoPago === metodo.value ? '#b8860b' : '#dee2e6'}`,
                                    background: metodoPago === metodo.value ? '#fbf6e9' : '#fff',
                                  }}
                                  onClick={() => setMetodoPago(metodo.value)}
                                  disabled={procesandoPago}
                                  aria-pressed={metodoPago === metodo.value}
                                >
                                  <i className={`fas ${metodo.icon} mb-2 d-block`} style={{ color: '#8a6a22' }}></i>
                                  <strong className="d-block">{metodo.label}</strong>
                                  <small className="text-muted">{metodo.detail}</small>
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="modal-footer px-4 py-3">
                          <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={cerrarPago}
                            disabled={procesandoPago}
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            className="btn text-white px-4"
                            style={{ background: '#29251e', borderColor: '#29251e' }}
                            onClick={confirmarPagoSimulado}
                            disabled={procesandoPago}
                          >
                            {procesandoPago ? 'Procesando...' : 'Confirmar reserva'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Grupo mayor */}
              <div className="r-grupo r-large-group p-4 mt-4">
                <span className="r-large-group-icon" aria-hidden="true">♟</span>
                <div className="r-large-group-copy">
                  <h4 className="serif mb-1">¿Grupo mayor a 10 personas?</h4>
                  <p className="mb-0">Coordinamos menús grupales criollos cerrados y salones privados.</p>
                </div>
                <a href="https://wa.me/51987654321" target="_blank" rel="noopener noreferrer"
                  className="btn r-btn-dark r-large-group-button">
                  Escribir al WhatsApp de eventos
                </a>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* INFORMACIÓN IMPORTANTE */}
      <section className="py-lg-6 r-info-section">
        <div className="container">
          <div className="text-center r-info-heading">
            <span className="r-eyebrow">Pautas y garantías</span>
            <h2 className="r-titulo mt-2">Información importante</h2>
            <div className="r-hero-sep">✻</div>
            <p className="body-text mx-auto mt-3" style={{ maxWidth:'540px' }}>
              Todo lo que necesitas saber para disfrutar con tranquilidad tu experiencia criolla en Barranco.
            </p>
          </div>
          <div className="row g-4 r-info-grid">
            {[
              { icon:'◴', t:'Tolerancia y asistencia', d:<>Guardamos tu mesa <strong>15 minutos de cortesía.</strong> Clientes con inasistencia sin aviso previo podrían requerir depósito de garantía en futuras reservas.</> },
              { icon:'☑', t:'Confirmación 24 h y WhatsApp', d:<>Recibirás un mensaje automático el día anterior a las 12:00 pm. Responde con un simple <strong>“SÍ”</strong> para mantener tu mesa o avísanos para reprogramarla con anticipación.</> },
              { icon:'♢', t:'Anticipo y garantía', d:<><strong>1 a 5 personas:</strong> 100% gratuita con validación por código WhatsApp. <strong>6 a 8 personas o festivos:</strong> anticipo de S/ 15 por persona, descontable de tu consumo.</> },
              { icon:'▤', t:'Días y horarios', d:<>Mar a Sáb: Almuerzo (12:30–4:00 pm) y Cena (7:30–11:30 pm). Dom: Almuerzo criollo de 12:00 pm a 5:30 pm.</> },
            ].map(item => (
              <div key={item.t} className="col-md-6 col-lg-3">
                <div className="info-card r-info-card p-4 h-100">
                  <div className="r-info-icon" aria-hidden="true">{item.icon}</div>
                  <h5 className="serif mt-3 mb-2">{item.t}</h5>
                  <p className="mb-0">{item.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACTO Y UBICACIÓN */}
      <section className="py-lg-6 section-cream">
        <div className="container">
          <div className="text-center mb-5">
            <span className="r-eyebrow">Encuéntranos en Barranco</span>
            <h2 className="r-titulo mt-2">Contacto y ubicación</h2>
            <p className="body-text mx-auto mt-3" style={{ maxWidth:'520px' }}>
              En el epicentro bohemio y gastronómico de Lima, a pocos metros de la Bajada de Baños y el Puente de los Suspiros.
            </p>
          </div>
          <div className="row gx-5 gy-4 align-items-stretch r-contact-layout">
            <div className="col-lg-4">
              <div className="r-card r-contact-card p-4 h-100">
                <span className="r-eyebrow">Atención y consultas</span>
                <h3 className="serif mb-2 mt-1">Canales directos</h3>
                <p className="r-contact-intro">
                  ¿Tienes alguna solicitud especial o deseas comunicarte directamente con nuestro anfitrión antes de tu visita? Estamos a tu disposición.
                </p>
                {[
                  { icon:'▣', label:'WhatsApp Concierge', val:'+51 987 654 321', action:'Escribir', href:'https://wa.me/51987654321' },
                  { icon:'☎', label:'Teléfono fijo', val:'+51 (1) 247-0000', action:'Llamar', href:'tel:+5112470000' },
                  { icon:'✉', label:'Correo electrónico', val:'reservas@elbajadon.pe', action:'Contactar', href:'mailto:reservas@elbajadon.pe' },
                ].map((c, index) => (
                  <div key={c.label} className={`r-contact-method d-flex align-items-center gap-2 p-2 ${index < 2 ? 'mb-2' : 'mb-0'}`}>
                    <span className="r-contact-icon" aria-hidden="true">{c.icon}</span>
                    <div className="flex-grow-1">
                      <div className="r-contact-label">{c.label}</div>
                      <strong>{c.val}</strong>
                    </div>
                    <a href={c.href} className="r-contact-action" target={c.href.startsWith('https://') ? '_blank' : undefined} rel={c.href.startsWith('https://') ? 'noopener noreferrer' : undefined}>{c.action}</a>
                  </div>
                ))}
                <div className="r-contact-details">
                  <div className="r-contact-detail">
                    <span aria-hidden="true">⌖</span>
                    <p><strong>Bajada de Baños 342, Barranco, Lima</strong><small>A pocos pasos del Puente de los Suspiros y del Malecón.</small></p>
                  </div>
                  <div className="r-contact-detail">
                    <span aria-hidden="true">P</span>
                    <p><strong>Estacionamiento y valet</strong><small>Disponibles en Jr. Domeyer y Parque Municipal de Barranco (a 2 cuadras).</small></p>
                  </div>
                  <div className="r-contact-detail">
                    <span aria-hidden="true">◷</span>
                    <p><strong>Horario de sala</strong><small>Mar-Sáb: 12:30 pm – 4:00 pm | 7:30 pm – 11:30 pm · Dom: 12:00 pm – 5:30 pm</small></p>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-8">
              <figure className="r-location-visual">
                <img src="/img/ubicacion.png" alt="Bajada de Baños Barranco" />
                <figcaption>
                  <span className="r-location-badge">Mapa y punto de encuentro</span>
                  <strong>Bajada de Baños 342, Barranco</strong>
                  <small>En el corazón de la casona histórica barranquina, frente a la bajada peatonal que conduce al mar.</small>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

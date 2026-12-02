import React, { useEffect, useState } from 'react';
import Navegacion from './Navegacion';
import Footer from './Footer';
import './styles.css';

const API_BASE = 'http://localhost:8012/admin_restaurant/public/api';

const categorias = [
  { id: 'todos', label: 'Todos' },
  { id: 'fuertes', label: 'Platos Fuertes' },
  { id: 'mar', label: 'Mar & Litoral' },
  { id: 'tertulia', label: 'Para Compartir' },
  { id: 'bebidas', label: 'Bebidas' },
  { id: 'dulce', label: 'Dulce' },
];

const grupos = [
  {
    id: 'fuertes',
    eyebrow: 'Los clásicos del fogón',
    title: 'Platos Fuertes Criollos',
    className: 'section-cream',
  },
  {
    id: 'mar',
    eyebrow: 'Mar & Litoral Limeño',
    title: 'Mar & Litoral Limeño',
    className: 'bg-alt',
  },
  {
    id: 'tertulia',
    eyebrow: 'De tertulia en tertulia',
    title: 'Para Compartir en Tertulia',
    className: 'section-cream',
  },
  {
    id: 'bebidas',
    eyebrow: 'Brindis con sabor criollo',
    title: 'Bebidas de la Casa',
    className: 'bg-alt',
  },
  {
    id: 'dulce',
    eyebrow: 'El broche de antaño',
    title: 'El Toque Dulce de Antaño',
    className: 'section-cream',
  },
];

const imagenesPorPlato = {
  'lomo saltado al pisco quebranta': '/img/inicio-lomo.png',
  'ceviche clasico carretillero': '/img/ceviche-inicio.png',
  'aji de gallina de la abuela': '/img/aji-carta.png',
  'seco de asado de tira': '/img/seco-carta.png',
  'arroz con pato chiclayana': '/img/arroz-carta.png',
  'tacu tacu con lomo fino': '/img/lomo-tacutacu.jpeg',
  'arroz con mariscos al pisco': '/img/arrozconmariscos-carta.png',
  'causa tradicional al aji': '/img/causa-carta.png',
  'anticuchos carretilleros': '/img/anticucho-carta.png',
  'ceviche de conchas negras': '/img/ceviche-carta.png',
  'tequenos de queso paria': '/img/ahumado-inicio.png',
  'combo el bajadon nocturno': '/img/menu-pizarra.png',
  'combo almuerzo criollo completo': '/img/inicio02.png',
  'combo familiar criollo': '/img/familia.png',
  'pisco sour de la casa': '/img/pisco-sour.png',
  'chicha morada especiada': '/img/inicio03.png',
  'limonada frozen con hierbabuena': '/img/inicio01.png',
  'chilcano de pisco': '/img/barra.png',
  'picarones tradicionales de olla': '/img/picarones-carta.png',
  'suspiro a la limena': '/img/suspiro-carta.png',
  'arroz con leche criollo': '/img/olla-barro.png',
  'mazamorra morada con arroz con leche': '/img/inicio05.png',
};

const imagenesFallback = {
  fuertes: '/img/inicio-lomo.png',
  mar: '/img/ceviche-carta.png',
  tertulia: '/img/causa-carta.png',
  bebidas: '/img/pisco-sour.png',
  dulce: '/img/picarones-carta.png',
};

const descripciones = {
  fuertes: 'Un clásico criollo preparado con la sazón de nuestros fogones.',
  mar: 'Sabores del litoral preparados con ingredientes frescos y sazón criolla.',
  tertulia: 'Una opción criolla para compartir en buena compañía.',
  bebidas: 'Bebida de la casa preparada para acompañar tu visita.',
  dulce: 'Un postre tradicional para cerrar la experiencia criolla.',
};

const normalizar = valor => String(valor || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .trim();

const obtenerGrupo = plato => {
  const categoria = normalizar(plato.categoria);
  const nombre = normalizar(plato.nombreplato);

  if (categoria === 'bebida') return 'bebidas';
  if (categoria === 'postre') return 'dulce';
  if (/ceviche|marisco|conchas/.test(nombre)) return 'mar';
  if (categoria === 'principal') return 'fuertes';
  return 'tertulia';
};

const obtenerImagen = (plato, grupo) => {
  const imagenApi = typeof plato.imagen === 'string' ? plato.imagen.trim() : '';
  if (imagenApi) {
    if (/^(https?:)?\/\//i.test(imagenApi) || imagenApi.startsWith('/')) return imagenApi;
    return `/${imagenApi.replace(/^\.?\//, '')}`;
  }

  return imagenesPorPlato[normalizar(plato.nombreplato)] || imagenesFallback[grupo];
};

function TarjetaPlato({ plato, grupo, horizontal = false }) {
  const imagen = obtenerImagen(plato, grupo.id);
  const fallback = imagenesFallback[grupo.id];
  const descripcion = plato.descripcion || descripciones[grupo.id];
  const etiqueta = categorias.find(c => c.id === grupo.id)?.label || plato.categoria;

  const manejarErrorImagen = event => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = fallback;
  };

  if (horizontal) {
    return (
      <div className="col-lg-6">
        <div className="dish-card-horizontal d-flex gap-0 h-100">
          <div style={{ width: '45%', flexShrink: 0 }}>
            <figure style={{ height: '100%', margin: 0 }}>
              <img
                src={imagen}
                alt={plato.nombreplato}
                style={{ height: '100%', aspectRatio: 'unset' }}
                onError={manejarErrorImagen}
              />
            </figure>
          </div>
          <div className="dish-body p-4">
            <p className="eyebrow mb-1">{etiqueta}</p>
            <h3>{plato.nombreplato}</h3>
            <p className="text-muted-2 small mb-0">{descripcion}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="col-lg-4 col-md-6">
      <div className="dish-card h-100">
        <div className="dish-img">
          <img src={imagen} alt={plato.nombreplato} loading="lazy" onError={manejarErrorImagen} />
          <span className="tag-dark">{etiqueta}</span>
        </div>
        <div className="dish-body">
          <h3>{plato.nombreplato}</h3>
          <p>{descripcion}</p>
        </div>
      </div>
    </div>
  );
}

export default function Carta() {
  const [filtro, setFiltro] = useState('todos');
  const [platos, setPlatos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelado = false;

    fetch(`${API_BASE}/platos-activos`)
      .then(response => {
        if (!response.ok) throw new Error('No se pudo cargar la carta.');
        return response.json();
      })
      .then(data => {
        if (cancelado) return;
        if (!Array.isArray(data)) throw new Error('La respuesta de la carta no es válida.');
        setPlatos(data);
      })
      .catch(() => {
        if (!cancelado) setError('No se pudo cargar la carta. Inténtalo nuevamente más tarde.');
      })
      .finally(() => {
        if (!cancelado) setLoading(false);
      });

    return () => {
      cancelado = true;
    };
  }, []);

  const platosFiltrados = filtro === 'todos'
    ? platos
    : platos.filter(plato => obtenerGrupo(plato) === filtro);

  const gruposVisibles = grupos.filter(grupo => filtro === 'todos' || grupo.id === filtro);

  return (
    <div className="bajadon-page">
      <Navegacion />

      <section className="carta-hero text-center">
        <div className="container">
          <h1 className="titulo">
            <span className="script">Descubre</span>
            <span className="bold">NUESTRA CARTA CRIOLLA</span>
          </h1>
          <p className="carta-intro mx-auto mt-3 mb-4">
            Sabor criollo que mata el hambre. Platos preparados a la sartén y al fogón con insumos
            frescos. Recetas limeñas renovadas con la sazón de Barranco.
          </p>
          <div className="carta-filtros d-flex justify-content-center flex-wrap gap-2">
            {categorias.map(categoria => (
              <button
                key={categoria.id}
                className={`btn carta-filtro-btn ${filtro === categoria.id ? 'active' : ''}`}
                onClick={() => setFiltro(categoria.id)}
                aria-pressed={filtro === categoria.id}
              >
                {categoria.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {loading ? (
        <section className="py-lg-6 section-cream">
          <div className="container text-center py-5 text-muted">
            <p>Cargando carta...</p>
          </div>
        </section>
      ) : error ? (
        <section className="py-lg-6 section-cream">
          <div className="container text-center py-5">
            <p className="text-danger mb-0">{error}</p>
          </div>
        </section>
      ) : platosFiltrados.length === 0 ? (
        <section className="py-lg-6 section-cream">
          <div className="container text-center py-5 text-muted">
            <p>No hay platos disponibles en esta categoría.</p>
          </div>
        </section>
      ) : (
        gruposVisibles.map(grupo => {
          const platosGrupo = platos.filter(plato => obtenerGrupo(plato) === grupo.id);
          if (platosGrupo.length === 0) return null;

          const destacado = grupo.id === 'fuertes'
            ? platosGrupo.find(plato => normalizar(plato.nombreplato).startsWith('lomo saltado'))
            : null;
          const platosRestantes = destacado
            ? platosGrupo.filter(plato => plato.idplato !== destacado.idplato)
            : platosGrupo;

          return (
            <section key={grupo.id} className={`py-lg-6 ${grupo.className}`}>
              <div className="container">
                <p className="eyebrow mb-1">{grupo.eyebrow}</p>
                <h2 className="section-title mb-5">{grupo.title}</h2>

                {destacado && (
                  <div className="row g-5 align-items-center mb-5">
                    <div className="col-lg-6">
                      <figure>
                        <img
                          src={obtenerImagen(destacado, grupo.id)}
                          alt={destacado.nombreplato}
                          onError={event => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = imagenesFallback[grupo.id];
                          }}
                        />
                        <figcaption>Especialidad de la casa</figcaption>
                      </figure>
                    </div>
                    <div className="col-lg-6">
                      <p className="eyebrow mb-1">Especialidad</p>
                      <h3 className="serif mb-2" style={{ fontSize: '1.6rem' }}>
                        {destacado.nombreplato}
                      </h3>
                      <p className="text-muted-2 mb-4">
                        {destacado.descripcion || descripciones[grupo.id]}
                      </p>
                    </div>
                  </div>
                )}

                {grupo.id === 'mar' ? (
                  <div className="row g-4">
                    {platosRestantes.map(plato => (
                      <TarjetaPlato key={plato.idplato} plato={plato} grupo={grupo} horizontal />
                    ))}
                  </div>
                ) : (
                  <div className="row g-4">
                    {platosRestantes.map(plato => (
                      <TarjetaPlato key={plato.idplato} plato={plato} grupo={grupo} />
                    ))}
                  </div>
                )}
              </div>
            </section>
          );
        })
      )}

      <Footer />
    </div>
  );
}

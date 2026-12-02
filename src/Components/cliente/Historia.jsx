import React from 'react';
import Navegacion from './Navegacion';
import Footer from './Footer';
import './styles.css';

export default function Historia() {
  return (
    <div className="bajadon-page">
      <Navegacion />

      {/* 1. HERO */}
      <section className="hero-historia">
        <div className="container">
          <h1 className="titulo">
            <span className="script">Nuestra</span>
            <span className="bold">Historia</span>
          </h1>
          <span className="adorno">✻</span>
          <p className="intro">
            Nacimos en el corazón de los callejones y huariques limeños. Un refugio donde el aroma
            del comino tostado, el humo del wok y las ollas de barro rinden culto al verdadero y
            generoso bajadón.
          </p>
          <p className="sello">Desde 2012 en Lima · 100% sazón huarriquera</p>
        </div>
      </section>

      {/* 2. CAPÍTULO I */}
      <section className="py-lg-6 section-cream">
        <div className="container">
          <div className="row g-5 align-items-start">

            <div className="col-lg-5">
              <p className="eyebrow mb-2">Capítulo I · El fuego de antaño</p>
              <h2 className="serif mb-4" style={{ fontSize: 'clamp(1.4rem, 3vw, 2rem)' }}>
                Matando el Hambre con Tradición &amp; Respeto por el Fogón Criollo
              </h2>
              <p className="body-text mb-3">
                En Lima, un "bajadón" no es simplemente saciar el apetito tras una jornada
                extenuante; es un rito nocturno, una liturgia entre amigos al pie de la sartén
                chisporroteante, donde convergen el sabor casero, la nostalgia y la abundancia desmedida.
              </p>
              <p className="body-text mb-3">
                Nuestra cocina no conoce atajos industriales. Comenzamos al despuntar el alba
                moliendo los ajíes en batán de piedra, sudando pacientemente los ajos morados
                con chicha de jora y dejando que el vinagre tinto desglase el hierro hirviente.
                Aquí, cada plato es un testimonio viviente del mestizaje limeño: africano, andino,
                cantonés e hispano.
              </p>
              <blockquote className="mb-4">
                «El Bajadón es donde cada olla cuece, cada sartén flamea, la sartenada no reposa,
                el fuego vivo se convierte en memoria y hermandad.»
                <cite>Familia Bajadón — Barranco</cite>
              </blockquote>
              <div className="d-flex gap-4 mt-4">
                <div className="stat">
                  <strong>12+</strong>
                  <span>Años al fogón</span>
                </div>
                <div className="stat">
                  <strong>38</strong>
                  <span>Recetas recuperadas</span>
                </div>
                <div className="stat">
                  <strong>100%</strong>
                  <span>Criollismo puro</span>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="row g-3">
                <div className="col-12">
                  <figure>
                    <img src="/img/terraza.jpeg" alt="Nuestra Terraza" />
                    <figcaption>Nuestra Terraza &amp; Salón de Tertulia</figcaption>
                  </figure>
                </div>
                <div className="col-12">
                  <figure>
                    <img src="/img/lomo-tacutacu.jpeg" alt="Lomo Saltado" />
                    <figcaption>Lomo Saltado a la Leña con Tacu Tacu Batido</figcaption>
                  </figure>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. ESENCIA CRIOLLA */}
      <section className="py-lg-6 section-white">
        <div className="container">
          <div className="text-center mb-5">
            <p className="eyebrow mb-2">Fundamento &amp; filosofía</p>
            <h2 className="section-title mb-3">Esencia Criolla</h2>
            <p className="body-text mx-auto" style={{ maxWidth: '500px' }}>
              Los tres principios innegociables que custodian nuestro fogón en cada almuerzo y trasnoche.
            </p>
          </div>
          <div className="row g-4">
            <div className="col-md-4">
              <div className="card pillar h-100 p-4">
                <div className="card-body">
                  <p className="eyebrow mb-2">Pilar I</p>
                  <h3 className="serif mb-3" style={{ fontSize: '1.2rem' }}>Olla de Barro y Fuego Vivo</h3>
                  <p className="text-muted-2 small">
                    Aderezos sudados con paciencia monacal durante tres horas: ají amarillo
                    cosechado en Supe y ají panca secado al sol de Chincha, recién molidos en batán sin prisa.
                  </p>
                </div>
                <div className="card-footer">Sin polvos ni bases industriales</div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card pillar h-100 p-4">
                <div className="card-body">
                  <p className="eyebrow mb-2">Pilar II</p>
                  <h3 className="serif mb-3" style={{ fontSize: '1.2rem' }}>Porción de Huarique Real</h3>
                  <p className="text-muted-2 small">
                    Generosidad criolla incuestionable. Servimos platos contundentes hechos para
                    compartir, gozar y dejar limpio el plato, respetando el auténtico espíritu del bajadón.
                  </p>
                </div>
                <div className="card-footer">Abundancia digna y respetuosa</div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card pillar h-100 p-4">
                <div className="card-body">
                  <p className="eyebrow mb-2">Pilar III</p>
                  <h3 className="serif mb-3" style={{ fontSize: '1.2rem' }}>Calidez Familiar Limeña</h3>
                  <p className="text-muted-2 small">
                    Atención cantinera de sonrisa ancha, mesa larga y chicha morada fresca
                    elaborada con maíz morado cusqueño, membrillo dulce y cáscara de piña madura.
                  </p>
                </div>
                <div className="card-footer">Sentirse en la mesa de la abuela</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. EL ESPACIO / LA CASONA */}
      <section className="py-lg-6 bg-alt">
        <div className="container">
          <div className="row g-5 align-items-start">

            <div className="col-lg-5">
              <h2 className="titulo mb-3">
                <span className="script">El Espacio</span>
                <span className="bold">LA CASONA DE 1912</span>
              </h2>
              <div className="divider divider-brown mb-4">✻</div>
              <p className="body-text mb-3">
                Erigida en 1912 en la mítica Bajada de Baños barranquina, esta casona republicana
                abrió sus puertas a la memoria gastronómica en 2012, cuando El Bajadón encendió sus
                primeros fogones. Aquí el sofrito criollo no conoce atajos: los ajíes son desvenados
                a mano cada madrugada y los caldos hierven a fuego calmo durante doce horas en ollas
                de barro curadas.
              </p>
              <p className="body-text mb-4">
                Unimos así más de un siglo de arquitectura barranquina con nuestra década de devoción
                al sabor limeño: el crujiente chicharrón, el arroz con pato a la leña y la tertulia
                sin prisa, donde cada rincón conserva la mística bohemia y la calidez del hogar criollo.
              </p>
              <div className="d-flex gap-5 mt-4">
                <div className="stat">
                  <strong>1912</strong>
                  <span>Inmueble patrimonial</span>
                </div>
                <div className="stat">
                  <strong>2012</strong>
                  <span>Fogón &amp; tradición criolla</span>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="row g-3">
                <div className="col-7">
                  <figure>
                    <img src="/img/terraza.jpeg" alt="Salones Interiores & Tertulia" />
                    <figcaption>Salones Interiores &amp; Tertulia</figcaption>
                  </figure>
                </div>
                <div className="col-5 align-self-end">
                  <figure>
                    <img src="/img/seco-carta.png" alt="Seco Criollo a Fuego Lento" />
                    <figcaption>Seco Criollo a Fuego Lento</figcaption>
                  </figure>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 5. INSTAGRAM */}
      <section className="py-lg-6 section-cream">
        <div className="container">
          <div className="text-center mb-4">
            <p className="label-gold mb-1">Instagram</p>
            <h2 className="spaced-title small-title" style={{ fontStyle: 'italic', fontFamily: 'var(--font-serif)', textTransform: 'none', letterSpacing: '0' }}>
              @elbajadon.pe · Comparte tu mesa con nosotros
            </h2>
          </div>
          <div className="insta-grid">
            <img src="/img/inicio01.png" alt="instagram 1" />
            <img src="/img/inicio02.png" alt="instagram 2" />
            <img src="/img/inicio03.png" alt="instagram 3" />
            <img src="/img/inicio04.png" alt="instagram 4" />
            <img src="/img/inicio05.png" alt="instagram 5" />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

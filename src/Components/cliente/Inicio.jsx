import React from 'react';
import Navegacion from './Navegacion';
import Footer from './Footer';
import './styles.css';

export default function Inicio() {
  return (
    <div className="bajadon-page">
      <Navegacion />

      {/* HERO */}
      <section className="hero text-center" style={{ backgroundImage: 'linear-gradient(rgba(0,0,0,.3), rgba(0,0,0,.6)), url(/img/portada.png)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="container position-relative z-1">
          <div className="hero-badge mb-4">
            <span className="dot"></span>
            Abierto hoy hasta 12:00 am
            <span className="sep">•</span>
            ★ 4.9
            <small> (1.4k+ huarigueros)</small>
          </div>
          <p className="label-gold mb-1">Bienvenidos</p>
          <h1 className="spaced-title mb-0">El Bajadón Criollo</h1>
          <div className="divider my-3">✦</div>
          <p className="hero-text mx-auto">
            Sabor criollo que mata el hambre. Tradición limeña servida bien caliente, con la
            sazón de olla de barro y el fuego vivo del wok en el corazón bohemio de Barranco.
          </p>
          <div className="d-flex gap-3 justify-content-center flex-wrap">
            <a href="/carta" className="btn btn-light btn-hero">Ver carta</a>
            <a href="/reserva" className="btn-link-gold align-self-center">Reservar mesa</a>
          </div>
        </div>
        <a href="#tradicion" className="scroll-down">⌄</a>
      </section>

      {/* TRADICIÓN */}
      <section id="tradicion" className="py-lg-6 section-cream">
        <div className="container">
          <div className="row align-items-center g-5">

            <div className="col-lg-6 order-lg-2">
              <span className="label-gold">Tradición &amp; Fuego</span>
              <h2 className="spaced-title small-title mt-2">Nuestro plato insignia</h2>
              <div className="divider divider-brown">❋</div>
              <p className="body-text mb-3">
                Heredero indiscutible de las madrugadas barranquinas. Flameado al instante a fuego
                violento en wok de hierro con lomo fino tierno, cortes gruesos de cebolla morada
                crujiente, ají amarillo fresco y tomates maduros.
              </p>
              <p className="body-text mb-4">
                Todo bañado en su reducción criolla al sillao y vinagre tinto, perfumado con un
                generoso toque de pisco Quebranta que enciende el alma. Acompañado de papas amarillas
                crocantes y arroz con choclo tierno.
              </p>
              <div className="special-card d-flex justify-content-between align-items-center flex-wrap gap-3">
                <div>
                  <span className="special-name">Especialidad de la casa</span>
                  <span className="muted-small d-block mt-1">¡El clásico Bajadón Limeño!</span>
                </div>
                <div className="text-end">
                  <span className="price">S/ 38.00</span>
                  <span className="muted-small d-block">Porción contundente</span>
                </div>
              </div>
              <div className="d-flex gap-3 mt-4 flex-wrap">
                <a href="/carta" className="btn btn-dark btn-main">Ver carta</a>
                <a href="/reserva" className="btn btn-soft btn-main">Reservar mesa</a>
              </div>
            </div>

            <div className="col-lg-6 order-lg-1">
              <figure className="photo-card mb-3">
                <img src="/img/inicio-lomo.png" alt="Lomo Saltado al Pisco Quebranta" />
                <figcaption>
                  <span>Especialidad</span>
                  <em>Lomo Saltado al Pisco Quebranta</em>
                </figcaption>
              </figure>
              <div className="smoke-card">
                <span className="flame">♨</span>
                <h3>El Secreto del Ahumado</h3>
                <p>
                  Nuestra sartenada no reposa. Cada porción entra al fuego en solitario para
                  conservar el crujiente exacto y el jugo vivo.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* FAVORITOS */}
      <section className="py-lg-6 section-beige">
        <div className="container">
          <div className="text-center mb-5">
            <span className="label-gold">Favoritos</span>
            <h2 className="spaced-title small-title mt-2">Los Bajadones estrella</h2>
            <div className="divider">★</div>
            <p className="body-text mx-auto" style={{ maxWidth: '520px' }}>
              Platos generosos cocinados a fuego lento según las recetas patrimoniales de antaño.
            </p>
          </div>

          <div className="row g-4">
            <div className="col-lg-4 col-md-6">
              <div className="dish-card h-100">
                <div className="dish-img">
                  <img src="/img/aji-inicio.png" alt="Ají de Gallina" />
                  <span className="tag-dark">Receta de 1948</span>
                  <span className="tag-price">S/ 32.00</span>
                </div>
                <div className="dish-body">
                  <div className="chips">
                    <span>Cremoso</span>
                    <span>Pecanas tostadas</span>
                    <span>Ají Mirasol</span>
                  </div>
                  <h3>Ají de Gallina de la Abuela</h3>
                  <p>Pechuga deshilachada a mano en crema untuosa de ají amarillo soasado, nueces pecana, queso paria y caldo concentrado.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="dish-card h-100">
                <div className="dish-img">
                  <img src="/img/ceviche-inicio.png" alt="Ceviche" />
                  <span className="tag-dark">Pesca del Día</span>
                  <span className="tag-price">S/ 36.00</span>
                </div>
                <div className="dish-body">
                  <div className="chips">
                    <span>Chicharrón crujiente</span>
                    <span>Leche de tigre</span>
                    <span>Camote glaseado</span>
                  </div>
                  <h3>Ceviche Clásico Carretillero</h3>
                  <p>Cubos de corvina fresca curados al minuto con limón piurano puro, ají limo picante, cebolla pluma y chicharrón de pota.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-6 mx-auto">
              <div className="dish-card h-100">
                <div className="dish-img">
                  <img src="/img/seco-inicio.png" alt="Seco de Res" />
                  <span className="tag-dark">Cocción lenta 5 horas</span>
                  <span className="tag-price">S/ 39.00</span>
                </div>
                <div className="dish-body">
                  <div className="chips">
                    <span>Frejoles Canario</span>
                    <span>Chicha de Jora</span>
                    <span>Salsa Criolla</span>
                  </div>
                  <h3>Seco de Res con Frejoles</h3>
                  <p>Asado de tira cocido lentamente en salsa espesa de culantro silvestre y chicha de jora norteña con frejoles canario.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mt-5">
            <a href="/carta" className="link-gold">
              Explorar la carta completa de piqueos y tragos de antaño →
            </a>
          </div>
        </div>
      </section>

      {/* INSTAGRAM */}
      <section className="py-lg-6 section-white">
        <div className="container">
          <div className="text-center mb-4">
            <p className="label-gold mb-1">Instagram</p>
            <h2 className="spaced-title small-title">Happenings &amp; Jaladas</h2>
            <p className="muted-small mt-2">@elbajadonbarranco</p>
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

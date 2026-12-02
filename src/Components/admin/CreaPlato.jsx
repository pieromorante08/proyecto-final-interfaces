import React from 'react';
import { useNavigate } from 'react-router-dom';
import LayoutAdmin from './LayoutAdmin';

export const CreaPlato = () => {
  const navigate = useNavigate();

  return (
    <LayoutAdmin titulo="Crear Plato">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0">Nuevo Plato</h4>
        <button className="btn btn-outline-secondary btn-sm" onClick={() => navigate('/gestionarmenu')}>
          <i className="fas fa-arrow-left me-1"></i> Volver al Menú
        </button>
      </div>

      <div className="card border-0 shadow-sm rounded-3">
        <div className="card-body p-4">
          <form onSubmit={e => { e.preventDefault(); navigate('/gestionarmenu'); }}>
            <div className="row g-3">

              <div className="col-md-8">
                <label className="form-label fw-semibold">Nombre del plato</label>
                <input type="text" className="form-control"
                  placeholder="Ej: Lomo Saltado al Pisco" required />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">Categoría</label>
                <select className="form-select">
                  <option>Principal</option>
                  <option>Entrada</option>
                  <option>Combo</option>
                  <option>Bebida</option>
                  <option>Postre</option>
                </select>
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">Precio (S/)</label>
                <input type="number" className="form-control" placeholder="0.00"
                  min="0" step="0.10" required />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">Estado</label>
                <select className="form-select">
                  <option>Activo</option>
                  <option>Inactivo</option>
                </select>
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">Tiempo de preparación</label>
                <input type="text" className="form-control" placeholder="Ej: 20 min" />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">Descripción</label>
                <textarea className="form-control" rows="3"
                  placeholder="Descripción del plato, ingredientes principales..."></textarea>
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">Imagen (URL)</label>
                <input type="text" className="form-control"
                  placeholder="Ej: /img/s1.jpg" />
              </div>

              <div className="col-12 d-flex gap-2 justify-content-end pt-2">
                <button type="button" className="btn btn-secondary"
                  onClick={() => navigate('/gestionarmenu')}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary px-4">
                  Guardar Plato
                </button>
              </div>

            </div>
          </form>
        </div>
      </div>
    </LayoutAdmin>
  );
};

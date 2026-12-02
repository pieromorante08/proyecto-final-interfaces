import React from 'react';

/**
 * Modal de confirmación de eliminación reutilizable.
 * Props: onConfirm, onCancel, mensaje (opcional)
 */
export default function ConfirmModal({ onConfirm, onCancel, mensaje = '¿Eliminar este registro?' }) {
  return (
    <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered modal-sm">
        <div className="modal-content rounded-3">
          <div className="modal-body text-center py-4">
            <i className="fas fa-exclamation-triangle fa-2x text-danger mb-3 d-block"></i>
            <p className="fw-semibold mb-1">{mensaje}</p>
            <small className="text-muted">Esta acción no se puede deshacer.</small>
          </div>
          <div className="modal-footer justify-content-center border-0 pt-0">
            <button className="btn btn-secondary btn-sm" onClick={onCancel}>Cancelar</button>
            <button className="btn btn-danger btn-sm"    onClick={onConfirm}>Eliminar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

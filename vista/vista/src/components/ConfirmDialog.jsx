import { AlertTriangle } from "lucide-react";
import Modal from "./Modal.jsx";

export default function ConfirmDialog({
  title = "Confirmar acción",
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  tone = "danger",
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      title={title}
      subtitle="Esta acción requiere confirmación."
      onClose={onCancel}
      size="sm"
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onCancel}>
            {cancelText}
          </button>
          <button
            type="button"
            className={tone === "danger" ? "btn-danger" : "btn-primary"}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </>
      }
    >
      <div className="confirm-content">
        <div className={`confirm-icon confirm-icon--${tone}`}>
          <AlertTriangle size={22} />
        </div>
        <p>{message}</p>
      </div>
    </Modal>
  );
}

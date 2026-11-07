import { CheckCircle2, Info, XCircle } from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import "../styles/components.css";

const ICONOS = {
  success: CheckCircle2,
  danger: XCircle,
  info: Info,
};

export default function ToastStack() {
  const { toasts, cerrarToast } = useApp();

  if (!toasts.length) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const Icono = ICONOS[toast.tipo] ?? Info;
        return (
          <div key={toast.id} className={`toast toast--${toast.tipo}`}>
            <Icono size={18} />
            <p>{toast.mensaje}</p>
            <button
              type="button"
              className="toast-close"
              onClick={() => cerrarToast(toast.id)}
              aria-label="Cerrar notificación"
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
}

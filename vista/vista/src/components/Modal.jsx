import { useEffect } from "react";
import { X } from "lucide-react";
import "../styles/components.css";

export default function Modal({
  title,
  subtitle,
  onClose,
  children,
  footer,
  size = "md",
  closeOnOverlay = true,
}) {
  useEffect(() => {
    function alPresionar(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", alPresionar);
    const overflowOriginal = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", alPresionar);
      document.body.style.overflow = overflowOriginal;
    };
  }, [onClose]);

  const clases = size === "sm" ? "modal modal--sm" : size === "lg" ? "modal modal--lg" : "modal";

  return (
    <div
      className="modal-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (closeOnOverlay && event.target === event.currentTarget) onClose();
      }}
    >
      <div className={clases} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Cerrar">
            <X size={20} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

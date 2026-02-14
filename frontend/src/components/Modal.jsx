import { useState, useEffect } from "react";
import "./Modal.css";

const Modal = ({ open, onClose, children }) => {
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (!open) setClosing(false);
  }, [open]);

  if (!open && !closing) return null;

  const handleClose = () => {
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      onClose();
    }, 250);
  };

  return (
    <div className={`modal-overlay ${closing ? "modal-overlay-closing" : ""}`} onClick={handleClose}>
      <div
        className={`modal-content ${closing ? "modal-close" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
};

export default Modal;
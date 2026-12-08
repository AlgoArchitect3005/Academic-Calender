import { X } from "lucide-react";

function Modal({ title, children, onClose, onConfirm, showCancel = true }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <button
        type="button"
        aria-label="Close modal backdrop"
        className="absolute inset-0 bg-[var(--text)]/30 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md rounded-[var(--radius-lg)] border border-[var(--border-soft)] bg-[var(--card-bg)] p-6 shadow-[var(--shadow-card)] backdrop-blur-[18px] transition-all">
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:bg-[var(--primary-softer)] hover:text-[var(--primary-dark)]"
        >
          <X className="h-4 w-4" strokeWidth={2} />
        </button>
        {title && (
          <h2
            id="modal-title"
            className="pr-8 text-lg font-bold text-[var(--text)]"
          >
            {title}
          </h2>
        )}
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

export default Modal;

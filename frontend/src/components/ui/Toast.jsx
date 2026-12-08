import { useEffect, useState } from "react";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";

const toastVariants = {
  success: {
    icon: CheckCircle,
    bgColor: "bg-[var(--success-soft)]",
    iconColor: "text-[#16a34a]",
    borderColor: "border-[#16a34a]/20",
  },
  error: {
    icon: XCircle,
    bgColor: "bg-[var(--danger-soft)]",
    iconColor: "text-[var(--danger)]",
    borderColor: "border-[var(--danger)]/20",
  },
  warning: {
    icon: AlertTriangle,
    bgColor: "bg-[var(--warning-soft)]",
    iconColor: "text-[#f59e0b]",
    borderColor: "border-[#f59e0b]/20",
  },
  info: {
    icon: Info,
    bgColor: "bg-[var(--primary-soft)]",
    iconColor: "text-[var(--primary)]",
    borderColor: "border-[var(--primary)]/20",
  },
};

function Toast({ type = "info", message, onClose, duration = 3000 }) {
  const [isVisible, setIsVisible] = useState(true);

  const variant = toastVariants[type] || toastVariants.info;
  const Icon = variant.icon;

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => onClose?.(), 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => onClose?.(), 300);
  };

  return (
    <div
      className={[
        "fixed right-4 top-4 z-50 flex items-start gap-3 rounded-[var(--radius-lg)] border p-4 shadow-[var(--shadow-card)] backdrop-blur-[18px] transition-all duration-300",
        variant.bgColor,
        variant.borderColor,
        isVisible
          ? "translate-x-0 opacity-100"
          : "translate-x-full opacity-0",
      ].join(" ")}
    >
      <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${variant.bgColor}`}>
        <Icon className={`h-4 w-4 ${variant.iconColor}`} strokeWidth={2} />
      </div>
      <p className="flex-1 text-sm font-semibold text-[var(--text)]">{message}</p>
      <button
        type="button"
        onClick={handleClose}
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
      >
        <X className="h-4 w-4" strokeWidth={2} />
      </button>
    </div>
  );
}

export default Toast;

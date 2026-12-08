import { Loader2 } from "lucide-react";

const buttonVariants = {
  primary: "btn-primary-gradient",
  secondary:
    "border border-[var(--border-soft)] bg-[var(--surface-solid)] text-[var(--text)] shadow-[var(--shadow-soft)] hover:border-[var(--border)] hover:bg-[var(--primary-softer)]",
  danger:
    "border border-[var(--danger)] bg-[var(--danger)] text-white shadow-[var(--shadow-soft)] hover:border-[var(--danger-dark)] hover:bg-[var(--danger-dark)]",
  ghost:
    "border border-transparent bg-transparent text-[var(--text)] hover:bg-[var(--primary-softer)] hover:text-[var(--primary-dark)]",
};

function Button({
  variant = "primary",
  children,
  onClick,
  disabled = false,
  loading = false,
  type = "button",
  className = "",
  ...props
}) {
  const baseClass =
    "inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] px-5 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50";
  const variantClass = buttonVariants[variant] || buttonVariants.primary;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={[baseClass, variantClass, className].join(" ")}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" strokeWidth={2} />
          {children}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export default Button;

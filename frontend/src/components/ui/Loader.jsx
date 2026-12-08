import { Loader2 } from "lucide-react";

function Loader({ size = "default", className = "" }) {
  const sizeClasses = {
    small: "h-4 w-4",
    default: "h-6 w-6",
    large: "h-8 w-8",
    full: "h-12 w-12",
  };

  return (
    <Loader2
      className={[
        "animate-spin text-[var(--primary)]",
        sizeClasses[size] || sizeClasses.default,
        className,
      ].join(" ")}
      strokeWidth={2}
    />
  );
}

function FullPageLoader({ message = "Loading..." }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--surface-solid)]">
      <Loader size="full" />
      <p className="mt-4 text-sm font-semibold text-[var(--text-muted)]">
        {message}
      </p>
    </div>
  );
}

Loader.FullPage = FullPageLoader;

export default Loader;

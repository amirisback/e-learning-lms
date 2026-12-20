interface ProgressBarProps {
  value: number;
  label?: string;
  showPercent?: boolean;
  size?: "sm" | "md";
  className?: string;
}

export function ProgressBar({
  value,
  label,
  showPercent = true,
  size = "md",
  className = "",
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const isComplete = clamped === 100;
  const trackHeight = size === "sm" ? "h-1.5" : "h-2.5";

  return (
    <div className={`w-full ${className}`}>
      {(label || showPercent) && (
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-muted-foreground">
            {label ?? "Progres"}
          </span>
          {showPercent && (
            <span
              className={`font-semibold tabular-nums ${
                isComplete ? "text-success" : "text-primary"
              }`}
            >
              {clamped}%
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Progres belajar"}
        className={`w-full overflow-hidden rounded-full bg-muted ${trackHeight}`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isComplete ? "bg-success" : "bg-primary"
          }`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

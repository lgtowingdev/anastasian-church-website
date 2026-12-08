export function Sign({ className = "" }: { className?: string }) {
  return <span className={className ? `sign ${className}` : "sign"} role="img" aria-label="The sign of the Church" />;
}

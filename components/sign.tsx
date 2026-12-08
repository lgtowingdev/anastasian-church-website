export function Sign({ variant = "header" }: { variant?: "header" | "hero" | "inline" }) {
  return (
    <img
      className={`sign-img sign-${variant}`}
      src="/images/sign-of-anastasia-gold.png"
      alt="The sign of the Church"
      width={1254}
      height={1254}
    />
  );
}

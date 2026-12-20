const FLAKES = [
  { left: 4, delay: 0, duration: 19, size: 5, opacity: 0.55 },
  { left: 11, delay: 6, duration: 24, size: 3, opacity: 0.4 },
  { left: 17, delay: 2.5, duration: 21, size: 6, opacity: 0.35 },
  { left: 24, delay: 9, duration: 26, size: 4, opacity: 0.5 },
  { left: 31, delay: 1.5, duration: 18, size: 3, opacity: 0.45 },
  { left: 38, delay: 12, duration: 28, size: 6, opacity: 0.3 },
  { left: 45, delay: 4, duration: 22, size: 4, opacity: 0.55 },
  { left: 52, delay: 8, duration: 25, size: 5, opacity: 0.35 },
  { left: 59, delay: 0.5, duration: 20, size: 3, opacity: 0.5 },
  { left: 66, delay: 14, duration: 27, size: 6, opacity: 0.3 },
  { left: 73, delay: 3, duration: 23, size: 4, opacity: 0.45 },
  { left: 80, delay: 10, duration: 19, size: 5, opacity: 0.4 },
  { left: 87, delay: 5.5, duration: 26, size: 3, opacity: 0.5 },
  { left: 93, delay: 16, duration: 21, size: 6, opacity: 0.35 },
];

export default function Snowfall({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden ${className}`}
    >
      {FLAKES.map((flake, index) => (
        <span
          key={index}
          className="absolute top-0 block rounded-full bg-brand-red/60"
          style={{
            left: `${flake.left}%`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animation: `snowfall ${flake.duration}s linear ${flake.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
// A decorative QR-style pattern for the UPI demonstration. It is NOT a real
// payment QR code and cannot be scanned to pay.
export function DemoQr({ seed, size = 168 }: { seed: string; size?: number }) {
  const n = 25;
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const cells: boolean[] = [];
  for (let i = 0; i < n * n; i++) {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    cells.push((h >>> 0) % 100 < 48);
  }
  const finder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  const s = size / n;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Demo UPI QR pattern (not scannable)" className="text-navy">
      <rect width={size} height={size} fill="white" />
      {cells.map((on, i) => {
        const x = i % n;
        const y = Math.floor(i / n);
        if (finder(x, y) || !on) return null;
        return <rect key={i} x={x * s} y={y * s} width={s} height={s} fill="currentColor" />;
      })}
      {[
        [0, 0],
        [n - 7, 0],
        [0, n - 7],
      ].map(([fx = 0, fy = 0]) => (
        <g key={`${fx}-${fy}`}>
          <rect x={fx * s} y={fy * s} width={7 * s} height={7 * s} fill="currentColor" />
          <rect x={(fx + 1) * s} y={(fy + 1) * s} width={5 * s} height={5 * s} fill="white" />
          <rect x={(fx + 2) * s} y={(fy + 2) * s} width={3 * s} height={3 * s} fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}

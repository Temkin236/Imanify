/** Decoration only: a few fixed stars for the hours without sunlight. */
const STARS = [[6, 18, 1.4], [14, 62, 0.9], [23, 12, 1], [31, 78, 1.2], [39, 28, 0.8], [47, 9, 1.3], [55, 70, 0.8], [63, 20, 1.1], [72, 44, 0.9], [81, 11, 1.4], [88, 66, 1], [95, 30, 1.2]];

export function Stars() {
  return (
    <svg className="stars" aria-hidden>
      {STARS.map(([x, y, r], i) => <circle key={x} cx={`${x}%`} cy={`${y}%`} r={r} opacity="0.6" style={{ animationDelay: `${(i % 5) * -0.8}s` }} />)}
    </svg>
  );
}

/** The moon as it looks around this day of the Hijri month. A drawing, not a sighting. */
export function MoonPhase({ day }: { day: number }) {
  const phase = Math.min(1, day / 29.53);
  const R = 44;
  const bulge = Math.abs(Math.cos(phase * 2 * Math.PI)) * R;
  const waxing = phase < 0.5;
  const crescent = phase < 0.25 || phase > 0.75;
  // The lit half is an outer half circle, closed by a half ellipse that bends in for a crescent and out otherwise.
  const lit = `M50 ${50 - R}A${R} ${R} 0 0 ${waxing ? 1 : 0} 50 ${50 + R}A${bulge.toFixed(1)} ${R} 0 0 ${waxing === crescent ? 0 : 1} 50 ${50 - R}Z`;
  return (
    <svg viewBox="0 0 100 100" className="w-18 shrink-0 self-start sm:w-28 sm:self-center" aria-hidden>
      <circle cx="50" cy="50" r="49" fill="var(--ink)" opacity="0.08" />
      <circle cx="50" cy="50" r={R} fill="var(--bg)" opacity="0.45" />
      <path d={lit} fill="var(--moon)" />
      <g fill="var(--moon-shade)" clipPath={`path("${lit}")`}>
        <circle cx="36" cy="34" r="9" /><circle cx="60" cy="27" r="5" /><circle cx="66" cy="54" r="11" /><circle cx="41" cy="66" r="6" /><circle cx="24" cy="54" r="4" /><circle cx="58" cy="78" r="4" />
      </g>
    </svg>
  );
}

import { useId } from 'react';

/** Decoration only: a few fixed stars for the hours without sunlight. */
const STARS = [[6, 18, 1.4], [14, 62, 0.9], [23, 12, 1], [31, 78, 1.2], [39, 28, 0.8], [47, 9, 1.3], [55, 70, 0.8], [63, 20, 1.1], [72, 44, 0.9], [81, 11, 1.4], [88, 66, 1], [95, 30, 1.2]];

export function Stars() {
  return (
    <>
      <svg className="stars" aria-hidden>
        {STARS.map(([x, y, r], i) => <circle key={x} cx={`${x}%`} cy={`${y}%`} r={r} opacity="0.6" style={{ animationDelay: `${(i % 5) * -0.8}s` }} />)}
      </svg>
      <span className="shooting-star" aria-hidden />
    </>
  );
}

/** Domes and minarets along the foot of a card. A drawing of no real place. */
export function Skyline() {
  const id = useId();
  return (
    <svg className="skyline" aria-hidden>
      <pattern id={id} width="600" height="100" patternUnits="userSpaceOnUse" patternTransform="scale(0.72)">
        <path d="M0 100V78H34V70Q34 56 52 48Q70 56 70 70V78H104V34H101V30H105L109 14L113 30H117V34H114V78H150V66H164Q164 44 196 32Q228 44 228 66H242V78H268V24H265V20H269L273 4L277 20H281V24H278V78H296V62H306Q306 34 350 18Q394 34 394 62H404V78H422V24H419V20H423L427 4L431 20H435V24H432V78H462V68H472Q472 52 494 43Q516 52 516 68H526V78H548V40H545V36H549L553 22L557 36H561V40H558V78H600V100Z" />
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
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

// The phone title's two symbols, as the site has drawn them before: the old flower and the turn of the phone.

/** A true quatrefoil about (cx, cy): four equal lobes of radius r, meeting in cusps. */
export function foilPath(cx: number, cy: number, r: number): string {
  const arc = (x: number, y: number) => `A${r} ${r} 0 1 1 ${cx + x} ${cy + y}`;
  return `M${cx - r} ${cy - r}${arc(r, -r)}${arc(r, r)}${arc(-r, r)}${arc(-r, -r)}Z`;
}

/** The old flower: a quatrefoil with its eye. */
export function Flower({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d={foilPath(8, 8, 3)} />
      <circle cx="8" cy="8" r="1.1" />
    </svg>
  );
}

/** A phone upright, a turning arrow, and the phone on its side: the world is flown sideways. */
export function Turn({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 -2 36 18" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="8.5" height="14" rx="1.6" />
      <rect x="20" y="6.5" width="15" height="8.5" rx="1.6" />
      <path d="M11.5 4.5Q17 -0.5 24 3.5m0 0l-3.3-.2M24 3.5l-1.4-2.9" />
    </svg>
  );
}

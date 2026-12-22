/** The Imanify mark: a crescent holding a rising light. */
export function Mark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden className="shrink-0">
      <rect width="512" height="512" rx="116" fill="#10313D" />
      <path d="M322 118a150 150 0 1 0 72 206 122 122 0 1 1-72-206Z" fill="#4DD6C8" />
      <path d="m338 168 17 45 45 17-45 17-17 45-17-45-45-17 45-17Z" fill="#D6B56D" />
    </svg>
  );
}

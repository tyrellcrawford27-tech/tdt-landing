// High-frequency monochrome fractalNoise tile (200×200, seamlessly stitched)
// Encoded once at module level — works in both SSR (Node) and browser
const GRAIN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">
  <filter id="g">
    <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="4" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/>
  </filter>
  <rect width="200" height="200" filter="url(#g)"/>
</svg>`;

const GRAIN_URL = `data:image/svg+xml,${encodeURIComponent(GRAIN_SVG)}`;

/**
 * A faint grain over the whole page. It lives in the document (absolute over
 * its positioned parent), never `position: fixed`: iOS 26 Safari paints its
 * status bar and toolbar from a full-screen fixed layer for as long as one is
 * mounted, even a transparent one, which turned both bars into flat black
 * bands. The coach app learned the same thing (HabitCompletionConfetti).
 */
export function FilmGrain() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 49,           // above page content, below nav (z-50) + mobile overlay (z-100)
        pointerEvents: 'none',
        opacity: 0.04,
        mixBlendMode: 'overlay',
        backgroundImage: `url("${GRAIN_URL}")`,
        backgroundRepeat: 'repeat',
        backgroundSize: '200px 200px',
      }}
    />
  );
}

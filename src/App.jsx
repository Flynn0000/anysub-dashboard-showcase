/**
 * Thin React wrapper around the self-contained "glide" dashboard design.
 *
 * The design (public/dashboard.html) is a complete HTML document with its own
 * CSS resets and DOMContentLoaded JavaScript, so it is rendered inside a
 * full-viewport iframe. This keeps it pixel-identical and isolates its global
 * styles/scripts from the React host page. Componentize incrementally later by
 * replacing this iframe with real components.
 */
export default function App() {
  // import.meta.env.BASE_URL respects the `base` set in vite.config.js,
  // so the iframe resolves correctly under the GitHub Pages sub-path.
  const src = `${import.meta.env.BASE_URL}dashboard.html`

  return (
    <iframe
      title="AnySub dashboard showcase"
      src={src}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        border: 'none',
      }}
    />
  )
}

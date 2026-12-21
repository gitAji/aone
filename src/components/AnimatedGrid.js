// A static dot-grid texture -- replaces the previous canvas particle
// network (120 points, O(n^2) connection lines, a requestAnimationFrame
// loop and a mousemove listener, re-mounted on every single page via
// HeroSection). That constant redraw ran on every page load sitewide and
// read more like a tech demo than a premium, high-end backdrop. This is
// pure CSS -- no JS, no animation loop, no per-frame work -- lighter on
// every device and calmer to look at.
const AnimatedGrid = () => (
  <div
    className="absolute inset-0 z-0 pointer-events-none opacity-60 dark:opacity-40"
    style={{
      backgroundImage:
        "radial-gradient(circle, rgba(15,23,42,0.14) 1px, transparent 1px)",
      backgroundSize: "28px 28px",
    }}
  >
    <div
      className="absolute inset-0 hidden dark:block"
      style={{
        backgroundImage:
          "radial-gradient(circle, rgba(255,255,255,0.12) 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }}
    />
  </div>
);

export default AnimatedGrid;

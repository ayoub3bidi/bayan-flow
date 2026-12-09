/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

/**
 * Ambient landing background: a dot grid with two slowly drifting glows.
 * The primary glow carries a lit copy of the grid, so dots brighten where it passes.
 * Pure CSS (see `.landing-ambient` in index.css); frozen under prefers-reduced-motion.
 */
function TechPattern() {
  return (
    <div
      aria-hidden="true"
      data-testid="landing-ambient"
      className="landing-ambient pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="landing-ambient__dots" />
      <div className="landing-ambient__glow landing-ambient__glow--b" />
      <div className="landing-ambient__glow landing-ambient__glow--a">
        <div className="landing-ambient__lit" />
      </div>
    </div>
  );
}

export default TechPattern;

<script lang="ts">
  /**
   * The snow: the rain's place behind the page, for the days around the new
   * year (`lib/season.ts`).
   *
   * It keeps every manner `GlyphRain.svelte` has: fixed at the back, no
   * pointer, still for whoever asked for less movement, stopped in a hidden
   * tab, absent from paper, and drawn in the stylesheet's own tokens. It
   * carries no names, so nothing in it is there to be read.
   */
  import { onMount } from 'svelte';

  let canvas = $state<HTMLCanvasElement | null>(null);

  /** One flake to this many square CSS pixels of window. */
  const AREA = 9000;
  /** The longest step drawn, in seconds, so a stalled tab does not jump. */
  const LONGEST = 0.05;

  interface Flake {
    /** Fractions of the window, so that a resize moves no flake off it. */
    x: number;
    y: number;
    /** CSS pixels. */
    radius: number;
    /** CSS pixels a second. A larger flake is nearer, and falls faster. */
    speed: number;
    /** How far it sways either side of its line, and where in the sway it is. */
    sway: number;
    phase: number;
    alpha: number;
  }

  function fresh(): Flake {
    const near = Math.random();
    return {
      x: Math.random(),
      y: Math.random(),
      radius: 1 + near * 1.8,
      speed: 18 + near * 34,
      sway: 4 + Math.random() * 12,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.4,
    };
  }

  // Arrow constants, for the reason `GlyphRain.svelte` gives.
  onMount(() => {
    const surface = canvas;
    if (!surface) return;
    const ctx = surface.getContext('2d');
    if (!ctx) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)');

    const flakes: Flake[] = [];
    let frame = 0;
    let last = 0;
    let width = 0;
    let height = 0;

    const measure = (): void => {
      const ratio = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      surface.width = Math.floor(width * ratio);
      surface.height = Math.floor(height * ratio);
      surface.style.width = `${width}px`;
      surface.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      // The ones already falling stay where they are: a phone resizes the
      // window every time its address bar slides away.
      const wanted = Math.round((width * height) / AREA);
      while (flakes.length < wanted) flakes.push(fresh());
      flakes.length = wanted;
    };

    const draw = (): void => {
      // Read each frame, since the appearance changes under a button.
      const face = getComputedStyle(document.documentElement);
      ctx.fillStyle = face.getPropertyValue('--snow').trim() || '#8a8378';
      ctx.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        ctx.globalAlpha = flake.alpha;
        ctx.beginPath();
        ctx.arc(
          flake.x * width + Math.sin(flake.phase) * flake.sway,
          flake.y * height,
          flake.radius,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    // By the clock and not by the frame: a fast screen is not a blizzard.
    const tick = (now: number): void => {
      frame = requestAnimationFrame(tick);
      const passed = last ? Math.min((now - last) / 1000, LONGEST) : 0;
      last = now;
      for (const flake of flakes) {
        flake.phase += passed * 0.8;
        flake.y += (flake.speed * passed) / height;
        if (flake.y * height > height + flake.radius) {
          flake.y = -flake.radius / height;
          flake.x = Math.random();
        }
      }
      draw();
    };

    const start = (): void => {
      if (frame || still.matches || document.hidden) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };

    const stop = (): void => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const refit = (): void => {
      measure();
      draw();
    };

    const follow = (): void => {
      if (document.hidden) stop();
      else start();
    };

    const reconsider = (): void => {
      stop();
      // Redrawn even when nothing moves, so the picture is not a stale one.
      draw();
      start();
    };

    // A still picture has no next frame to pick a new appearance up on.
    const recolour = new MutationObserver(draw);
    recolour.observe(document.documentElement, { attributeFilter: ['data-color-scheme'] });
    const dark = window.matchMedia('(prefers-color-scheme: dark)');

    refit();
    start();

    window.addEventListener('resize', refit);
    document.addEventListener('visibilitychange', follow);
    still.addEventListener('change', reconsider);
    dark.addEventListener('change', draw);

    return () => {
      stop();
      recolour.disconnect();
      window.removeEventListener('resize', refit);
      document.removeEventListener('visibilitychange', follow);
      still.removeEventListener('change', reconsider);
      dark.removeEventListener('change', draw);
    };
  });
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
  /* Where the rain stands, and for the reasons given there. */
  canvas {
    position: fixed;
    inset: 0;
    z-index: -1;
    pointer-events: none;
  }

  @media print {
    canvas { display: none; }
  }
</style>

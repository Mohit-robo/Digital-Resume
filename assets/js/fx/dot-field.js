/* ============================================================
   Dot field: a halftone dot membrane behind the Intro and About
   sections. Moving the pointer leaves a ripple wake; a click or
   tap sends a shockwave outward. Ported from the behaviour of
   KokonutUI "Dot Field" (canvas, fixed seed, 16px spacing).

   Markup: <div data-fx="dot-field"> ...sections... </div>
   Without JS the hero keeps its CSS dotted grid.
   ============================================================ */

import { canvasScale, isCoarsePointer, prefersReducedMotion, seededRandom, watchVisibility } from './common.js';

const SETTINGS = {
  seed: 7,
  spacing: 16,
  spacingCoarse: 19,
  minRadius: 0.45,
  maxRadius: 1.85,
  stiffness: 0.055,
  damping: 0.86,
  wakeRadius: 90,
  waveSpeed: 0.75, // px per ms
  waveWidth: 46,
  waveStrength: 5.5,
  restEnergy: 0.002,
};

const COLORS = {
  rest: '#d2cec6',
  stirred: '#9c978d',
  hot: '#0b7a5a',
};

/**
 * Smooth value noise in [0, 1], seeded, sampled at (x, y) in lattice units.
 * @param {() => number} random
 * @param {number} size lattice cells per side
 * @returns {(x: number, y: number) => number}
 */
function makeNoise(random, size) {
  const lattice = new Float32Array((size + 1) * (size + 1)).map(() => random());
  const at = (i, j) => lattice[(j % (size + 1)) * (size + 1) + (i % (size + 1))];
  const smooth = (t) => t * t * (3 - 2 * t);

  const sample = (x, y) => {
    const i = Math.floor(x);
    const j = Math.floor(y);
    const fx = smooth(x - i);
    const fy = smooth(y - j);
    const top = at(i, j) * (1 - fx) + at(i + 1, j) * fx;
    const bottom = at(i, j + 1) * (1 - fx) + at(i + 1, j + 1) * fx;
    const value = top * (1 - fy) + bottom * fy;

    return value;
  };

  return sample;
}

/**
 * Builds the field inside one zone.
 * @param {HTMLElement} zone
 */
function createDotField(zone) {
  const reduce = prefersReducedMotion();
  const coarse = isCoarsePointer();
  const canvas = document.createElement('canvas');
  canvas.className = 'fx-field__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  zone.prepend(canvas);
  const ctx = canvas.getContext('2d');

  let width = 0;
  let height = 0;
  let count = 0;
  let cols = 0;
  let rows = 0;
  let spacing = SETTINGS.spacing;
  let originX = 0;
  let originY = 0;
  let baseX; let baseY; let radius; let offX; let offY; let velX; let velY;

  const build = () => {
    const rect = zone.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    const scale = canvasScale(width, height, 5_000_000);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    spacing = coarse ? SETTINGS.spacingCoarse : SETTINGS.spacing;
    cols = Math.ceil(width / spacing) + 1;
    rows = Math.ceil(height / spacing) + 1;
    originX = (width - (cols - 1) * spacing) / 2;
    originY = (height - (rows - 1) * spacing) / 2;
    count = cols * rows;

    baseX = new Float32Array(count);
    baseY = new Float32Array(count);
    radius = new Float32Array(count);
    offX = new Float32Array(count);
    offY = new Float32Array(count);
    velX = new Float32Array(count);
    velY = new Float32Array(count);

    // Two octaves of seeded noise give the halftone its soft blobs; same seed, same pattern.
    const random = seededRandom(SETTINGS.seed);
    const broad = makeNoise(random, 12);
    const fine = makeNoise(random, 48);
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const i = r * cols + c;
        baseX[i] = originX + c * spacing;
        baseY[i] = originY + r * spacing;
        const n = 0.72 * broad(c / 9, r / 9) + 0.28 * fine(c / 2.5, r / 2.5);
        const shaped = Math.pow(Math.min(1, Math.max(0, (n - 0.18) / 0.7)), 1.7);
        radius[i] = SETTINGS.minRadius + (SETTINGS.maxRadius - SETTINGS.minRadius) * shaped;
      }
    }
  };

  const TAU = Math.PI * 2;

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    const buckets = [[], [], []];
    for (let i = 0; i < count; i += 1) {
      const push = Math.abs(offX[i]) + Math.abs(offY[i]);
      const bucket = push > 7 ? 2 : push > 1.6 ? 1 : 0;
      buckets[bucket].push(i);
    }

    [COLORS.rest, COLORS.stirred, COLORS.hot].forEach((color, b) => {
      const list = buckets[b];
      if (!list.length) return;

      ctx.fillStyle = color;
      ctx.beginPath();
      for (let k = 0; k < list.length; k += 1) {
        const i = list[k];
        const push = Math.abs(offX[i]) + Math.abs(offY[i]);
        const r = radius[i] * (1 + Math.min(0.9, push * 0.045));
        const x = baseX[i] + offX[i];
        const y = baseY[i] + offY[i];
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, TAU);
      }
      ctx.fill();
    });
  };

  build();
  draw();
  zone.classList.add('is-live');

  // Redraw on size changes (fonts loading, reveal, viewport rotation).
  let resizeId = null;
  new ResizeObserver(() => {
    clearTimeout(resizeId);
    resizeId = setTimeout(() => {
      const rect = zone.getBoundingClientRect();
      if (Math.round(rect.width) === width && Math.round(rect.height) === height) return;

      build();
      draw();
    }, 120);
  }).observe(zone);

  if (reduce) return;

  /* ---- Motion: only runs while something is moving ---- */
  const waves = [];
  let running = false;
  let visible = true;
  let lastTime = 0;

  const step = (now) => {
    const dt = Math.min(32, now - lastTime || 16);
    lastTime = now;
    const k = SETTINGS.stiffness * (dt / 16);
    const damp = Math.pow(SETTINGS.damping, dt / 16);

    // Shockwaves push the dots near the travelling ring outward.
    for (let w = waves.length - 1; w >= 0; w -= 1) {
      const wave = waves[w];
      const ringRadius = (now - wave.start) * SETTINGS.waveSpeed;
      if (ringRadius > wave.reach) {
        waves.splice(w, 1);
        continue;
      }

      const fade = 1 - ringRadius / wave.reach;
      const inner = Math.max(0, ringRadius - SETTINGS.waveWidth);
      const c0 = Math.max(0, Math.floor((wave.x - ringRadius - originX) / spacing));
      const c1 = Math.min(cols - 1, Math.ceil((wave.x + ringRadius - originX) / spacing));
      const r0 = Math.max(0, Math.floor((wave.y - ringRadius - originY) / spacing));
      const r1 = Math.min(rows - 1, Math.ceil((wave.y + ringRadius - originY) / spacing));
      for (let r = r0; r <= r1; r += 1) {
        for (let c = c0; c <= c1; c += 1) {
          const i = r * cols + c;
          const dx = baseX[i] - wave.x;
          const dy = baseY[i] - wave.y;
          const d = Math.hypot(dx, dy);
          if (d < inner || d > ringRadius || d === 0) continue;

          const band = 1 - (ringRadius - d) / SETTINGS.waveWidth;
          const kick = SETTINGS.waveStrength * fade * band * (dt / 16) * 0.35;
          velX[i] += (dx / d) * kick;
          velY[i] += (dy / d) * kick;
        }
      }
    }

    let energy = 0;
    for (let i = 0; i < count; i += 1) {
      velX[i] = (velX[i] - offX[i] * k) * damp;
      velY[i] = (velY[i] - offY[i] * k) * damp;
      offX[i] += velX[i];
      offY[i] += velY[i];
      energy += Math.abs(velX[i]) + Math.abs(velY[i]) + Math.abs(offX[i]) * 0.1 + Math.abs(offY[i]) * 0.1;
    }

    draw();

    const settled = !waves.length && energy / count < SETTINGS.restEnergy;
    if (settled || !visible) {
      if (settled) {
        offX.fill(0); offY.fill(0); velX.fill(0); velY.fill(0);
        draw();
      }
      running = false;
      return;
    }

    requestAnimationFrame(step);
  };

  const wake = () => {
    if (running || !visible) return;

    running = true;
    lastTime = performance.now();
    requestAnimationFrame(step);
  };

  watchVisibility(zone, (v) => {
    visible = v;
    if (v) wake();
  });

  const local = (event) => {
    const rect = canvas.getBoundingClientRect();
    const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };

    return point;
  };

  // Swipe: dots near the pointer are pushed aside and dragged a little along its path.
  let last = null;
  zone.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;

    const p = local(event);
    const prev = last;
    last = p;
    if (!prev) return;

    const mx = p.x - prev.x;
    const my = p.y - prev.y;
    const speed = Math.hypot(mx, my);
    if (speed < 0.5) return;

    const R = SETTINGS.wakeRadius;
    const strength = Math.min(1.6, speed / 14);
    const c0 = Math.max(0, Math.floor((p.x - R - originX) / spacing));
    const c1 = Math.min(cols - 1, Math.ceil((p.x + R - originX) / spacing));
    const r0 = Math.max(0, Math.floor((p.y - R - originY) / spacing));
    const r1 = Math.min(rows - 1, Math.ceil((p.y + R - originY) / spacing));
    for (let r = r0; r <= r1; r += 1) {
      for (let c = c0; c <= c1; c += 1) {
        const i = r * cols + c;
        const dx = baseX[i] + offX[i] - p.x;
        const dy = baseY[i] + offY[i] - p.y;
        const d = Math.hypot(dx, dy);
        if (d > R || d === 0) continue;

        const f = (1 - d / R) ** 2 * strength;
        velX[i] += (dx / d) * f * 0.9 + mx * f * 0.05;
        velY[i] += (dy / d) * f * 0.9 + my * f * 0.05;
      }
    }
    wake();
  }, { passive: true });

  zone.addEventListener('pointerleave', () => { last = null; }, { passive: true });

  // Click or tap: a shockwave, unless the press is on a control or the detection scene.
  zone.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    if (event.target.closest('a, button, input, textarea, select, iframe, canvas#vision-canvas, .vision')) return;

    const p = local(event);
    const reach = Math.max(Math.hypot(p.x, p.y), Math.hypot(width - p.x, height - p.y), 600) * 0.75;
    waves.push({ x: p.x, y: p.y, start: performance.now(), reach: Math.min(reach, 900) });
    if (waves.length > 4) waves.shift();
    wake();
  }, { passive: true });
}

/**
 * Starts every dot field on the page.
 * @param {ParentNode} [root]
 */
export function initDotFields(root = document) {
  if (!('ResizeObserver' in window)) return;

  root.querySelectorAll('[data-fx="dot-field"]').forEach((zone) => createDotField(zone));
}

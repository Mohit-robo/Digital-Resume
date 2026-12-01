/* ============================================================
   Activity terrain: the GitHub contribution calendar drawn as a
   heatmap that tilts up into a 3D terrain you can turn by dragging,
   with a Flat toggle. Ported from the behaviour of KokonutUI
   "Activity Terrain" (canvas, counts per day oldest first, endDate).

   Data: assets/data/contributions.json, written daily by
   .github/workflows/contributions.yml.
   ============================================================ */

import { canvasScale, onFirstView, prefersReducedMotion } from './common.js';

const LEVEL_COLORS = ['#ecebe6', '#b9dccc', '#72bd9d', '#2f9673', '#0b7a5a'];
const CELL = 1;
const GAP = 0.2;
const MAX_HEIGHT = 3.4;
const TERRAIN_PITCH = 0.9;
const TERRAIN_YAW = -0.3;
const YAW_LIMIT = 0.75;
const DAY_MS = 86_400_000;
const NARROW_WEEKS = 26; // phones show the last six months so the bars stay readable

/**
 * Darkens a #rrggbb colour by `amount` (0..1).
 * @param {string} hex
 * @param {number} amount
 * @returns {string}
 */
function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const f = 1 - amount;
  const r = Math.round(((n >> 16) & 255) * f);
  const g = Math.round(((n >> 8) & 255) * f);
  const b = Math.round((n & 255) * f);
  const color = `rgb(${r}, ${g}, ${b})`;

  return color;
}

/**
 * Smooth ease for the tilt and height animations.
 * @param {number} t
 * @returns {number}
 */
function easeInOut(t) {
  const eased = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

  return eased;
}

/**
 * Turns the daily counts into grid cells with a level (0..4) like GitHub's quartiles.
 * @param {{ endDate: string, days: number[] }} data
 */
function toCells(data) {
  const days = data.days;
  const end = Date.parse(`${data.endDate}T00:00:00Z`);
  const firstDate = new Date(end - (days.length - 1) * DAY_MS);
  const firstDow = firstDate.getUTCDay();
  const nonZero = days.filter((d) => d > 0).sort((a, b) => a - b);
  const q = (p) => nonZero[Math.min(nonZero.length - 1, Math.floor(p * nonZero.length))] || 1;
  const cuts = [q(0.25), q(0.5), q(0.75)];
  const max = nonZero[nonZero.length - 1] || 1;

  const cells = days.map((count, i) => {
    const date = new Date(firstDate.getTime() + i * DAY_MS);
    let level = 0;
    if (count > 0) level = count <= cuts[0] ? 1 : count <= cuts[1] ? 2 : count <= cuts[2] ? 3 : 4;
    const cell = {
      count,
      date,
      level,
      col: Math.floor((i + firstDow) / 7),
      row: date.getUTCDay(),
      height: count > 0 ? 0.18 + 0.82 * Math.sqrt(count / max) : 0.04,
    };

    return cell;
  });
  const weeks = cells[cells.length - 1].col + 1;
  const result = { cells, weeks };

  return result;
}

/**
 * Builds one terrain card.
 * @param {HTMLElement} card
 */
async function createTerrain(card) {
  const reduce = prefersReducedMotion();
  const canvas = card.querySelector('canvas');
  const stage = card.querySelector('.terrain__stage');
  const tip = card.querySelector('.terrain__tip');
  const toggle = card.querySelector('.terrain__toggle');
  const totalEl = card.querySelector('[data-terrain-total]');
  const summaryEl = card.querySelector('[data-terrain-summary]');
  const hintEl = card.querySelector('.terrain__hint');
  const ctx = canvas.getContext('2d');

  let data;
  try {
    const response = await fetch(card.dataset.src, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    data = await response.json();
    if (!Array.isArray(data.days) || !data.days.length) throw new Error('no days');
  } catch {
    card.classList.add('is-empty');
    return;
  }

  card.classList.add('is-ready');
  const { cells, weeks } = toCells(data);
  const total = data.days.reduce((a, b) => a + b, 0);
  const busiest = cells.reduce((a, b) => (b.count > a.count ? b : a), cells[0]);
  const dateFmt = new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  totalEl.textContent = total.toLocaleString('en');
  summaryEl.textContent = `${total} contributions in the year to ${dateFmt.format(cells[cells.length - 1].date)}. `
    + `Busiest day: ${busiest.count} on ${dateFmt.format(busiest.date)}.`;

  // View state. `tilt` 0 is the flat heatmap, 1 the terrain.
  const view = { tilt: 0, yaw: 0, grow: 0 };
  let flat = card.dataset.defaultFlat === 'true';
  let width = 0;
  let height = 0;
  let frame = null;
  let polys = [];
  let firstCol = 0;
  let shownWeeks = 0;

  const resize = () => {
    const rect = stage.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    const s = canvasScale(width, height, 3_000_000);
    canvas.width = Math.round(width * s);
    canvas.height = Math.round(height * s);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    shownWeeks = width < 560 ? Math.min(NARROW_WEEKS, weeks) : weeks;
    firstCol = weeks - shownWeeks;
    hintEl.textContent = shownWeeks < weeks ? `Last ${shownWeeks} weeks, drag to turn` : 'Drag to turn';
    render();
  };

  const project = (x, y, z, cos, sin, pitchCos, pitchSin) => {
    const rx = x * cos - y * sin;
    const ry = x * sin + y * cos;
    const point = [rx, ry * pitchCos - z * pitchSin, ry];

    return point;
  };

  function render() {
    const pitch = TERRAIN_PITCH * easeInOut(view.tilt);
    const yaw = view.yaw * easeInOut(view.tilt);
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    const pc = Math.cos(pitch);
    const ps = Math.sin(pitch);
    const lift = MAX_HEIGHT * easeInOut(view.tilt);
    const half = (CELL - GAP) / 2;
    const cx = (shownWeeks - 1) / 2;
    const cy = 3;

    // Fit the grid at full height for every yaw the drag allows, so turning never zooms or clips.
    const extent = (c, sn) => {
      let minX = Infinity; let maxX = -Infinity; let minY = Infinity; let maxY = -Infinity;
      [[-cx - 0.5, -cy - 0.5], [cx + 0.5, -cy - 0.5], [-cx - 0.5, cy + 0.5], [cx + 0.5, cy + 0.5]].forEach(([x, y]) => {
        [0, lift].forEach((z) => {
          const [sx, sy] = project(x, y, z, c, sn, pc, ps);
          minX = Math.min(minX, sx); maxX = Math.max(maxX, sx);
          minY = Math.min(minY, sy); maxY = Math.max(maxY, sy);
        });
      });
      const box = { minX, maxX, minY, maxY };

      return box;
    };
    const pad = 16;
    const tilt = easeInOut(view.tilt);
    let S = Infinity;
    [-YAW_LIMIT, -YAW_LIMIT / 2, 0, YAW_LIMIT / 2, YAW_LIMIT].forEach((a) => {
      const b = extent(Math.cos(a * tilt), Math.sin(a * tilt));
      S = Math.min(S, (width - pad * 2) / (b.maxX - b.minX), (height - pad * 2) / (b.maxY - b.minY));
    });
    const here = extent(cos, sin);
    const ox = width / 2 - ((here.minX + here.maxX) / 2) * S;
    const oy = height / 2 - ((here.minY + here.maxY) / 2) * S;
    const toScreen = ([sx, sy]) => [ox + sx * S, oy + sy * S];

    // Painter's order: back rows (smaller depth) first.
    const items = cells.filter((cell) => cell.col >= firstCol).map((cell) => {
      const x = cell.col - firstCol - cx;
      const y = cell.row - cy;
      const depth = x * sin + y * cos;
      const growDelay = ((cell.col - firstCol) / shownWeeks) * 0.55;
      const grown = reduce ? 1 : Math.min(1, Math.max(0, (view.grow - growDelay) / 0.45));
      const z = cell.height * lift * easeInOut(grown);
      const item = { cell, x, y, z, depth };

      return item;
    }).sort((a, b) => a.depth - b.depth);

    ctx.clearRect(0, 0, width, height);
    polys = [];

    // Side faces facing the viewer have a positive rotated-y normal.
    const sides = [
      { n: [0, 1], a: [-half, half], b: [half, half], dark: 0.2 },
      { n: [0, -1], a: [half, -half], b: [-half, -half], dark: 0.2 },
      { n: [1, 0], a: [half, half], b: [half, -half], dark: 0.32 },
      { n: [-1, 0], a: [-half, -half], b: [-half, half], dark: 0.32 },
    ].filter((f) => f.n[0] * sin + f.n[1] * cos > 0.001);

    items.forEach(({ cell, x, y, z }) => {
      const color = LEVEL_COLORS[cell.level];
      if (z > 0.02 && pitch > 0.01) {
        sides.forEach((face) => {
          const p1 = toScreen(project(x + face.a[0], y + face.a[1], 0, cos, sin, pc, ps));
          const p2 = toScreen(project(x + face.b[0], y + face.b[1], 0, cos, sin, pc, ps));
          const p3 = toScreen(project(x + face.b[0], y + face.b[1], z, cos, sin, pc, ps));
          const p4 = toScreen(project(x + face.a[0], y + face.a[1], z, cos, sin, pc, ps));
          ctx.fillStyle = shade(color, face.dark);
          ctx.beginPath();
          ctx.moveTo(...p1); ctx.lineTo(...p2); ctx.lineTo(...p3); ctx.lineTo(...p4);
          ctx.closePath();
          ctx.fill();
        });
      }

      const top = [[-half, -half], [half, -half], [half, half], [-half, half]]
        .map(([dx, dy]) => toScreen(project(x + dx, y + dy, z, cos, sin, pc, ps)));
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(...top[0]); top.slice(1).forEach((p) => ctx.lineTo(...p));
      ctx.closePath();
      ctx.fill();
      polys.push({ cell, top });
    });
  }

  const requestRender = () => {
    if (frame) return;

    frame = requestAnimationFrame(() => {
      frame = null;
      render();
    });
  };

  // Animate a view property to a target value.
  const animate = (prop, to, duration) => {
    const from = view[prop];
    if (reduce || duration === 0) {
      view[prop] = to;
      requestRender();
      return;
    }

    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      view[prop] = from + (to - from) * t;
      render();
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const setFlat = (value, { animated = true } = {}) => {
    flat = value;
    toggle.setAttribute('aria-pressed', String(flat));
    toggle.textContent = flat ? 'Terrain' : 'Flat';
    card.classList.toggle('is-flat', flat);
    if (!flat) view.yaw = view.yaw || TERRAIN_YAW;
    animate('tilt', flat ? 0 : 1, animated ? 750 : 0);
  };

  new ResizeObserver(resize).observe(stage);
  resize();

  toggle.addEventListener('click', () => setFlat(!flat));

  // First view: the heatmap rises into a terrain, column by column.
  view.grow = reduce ? 1 : 0;
  if (flat) {
    view.grow = 1;
    setFlat(true, { animated: false });
  } else {
    onFirstView(card, () => {
      setFlat(false, { animated: !reduce });
      animate('grow', 1, 1400);
    }, { threshold: 0.35 });
  }

  /* ---- Drag to turn (horizontal only; vertical swipes still scroll the page) ---- */
  let dragging = null;
  canvas.addEventListener('pointerdown', (event) => {
    if (flat) return;

    dragging = { x: event.clientX, yaw: view.yaw, moved: false };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (dragging) {
      const dx = event.clientX - dragging.x;
      if (Math.abs(dx) > 3) dragging.moved = true;
      view.yaw = Math.max(-YAW_LIMIT, Math.min(YAW_LIMIT, dragging.yaw + dx * 0.008));
      tip.hidden = true;
      requestRender();
      return;
    }

    showTip(event);
  });
  const endDrag = (event) => {
    if (dragging && !dragging.moved && event.pointerType === 'touch') showTip(event);
    dragging = null;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', () => { dragging = null; });
  canvas.addEventListener('pointerleave', () => { if (!dragging) tip.hidden = true; });
  canvas.addEventListener('click', (event) => { if (flat) showTip(event); });

  /* ---- Tooltip: hit-test the top faces, front to back ---- */
  const inside = (pt, poly) => {
    let hit = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
      const [xi, yi] = poly[i];
      const [xj, yj] = poly[j];
      if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) hit = !hit;
    }

    return hit;
  };

  function showTip(event) {
    const rect = canvas.getBoundingClientRect();
    const pt = [event.clientX - rect.left, event.clientY - rect.top];
    let found = null;
    for (let i = polys.length - 1; i >= 0; i -= 1) {
      if (inside(pt, polys[i].top)) {
        found = polys[i].cell;
        break;
      }
    }

    if (!found) {
      tip.hidden = true;
      return;
    }

    const noun = found.count === 1 ? 'contribution' : 'contributions';
    tip.textContent = `${found.count || 'No'} ${noun} on ${dateFmt.format(found.date)}`;
    tip.hidden = false;
    const x = Math.min(width - tip.offsetWidth - 8, Math.max(8, pt[0] - tip.offsetWidth / 2));
    const y = Math.max(8, pt[1] - tip.offsetHeight - 14);
    tip.style.transform = `translate(${x}px, ${y}px)`;
  }
}

/**
 * Starts every activity terrain on the page.
 * @param {ParentNode} [root]
 */
export function initActivityTerrain(root = document) {
  root.querySelectorAll('[data-fx="activity-terrain"]').forEach((card) => createTerrain(card));
}

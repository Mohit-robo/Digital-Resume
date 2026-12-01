/* ============================================================
   Shared helpers for the motion effects in assets/js/fx/.
   Every effect is progressive enhancement: the HTML is complete
   without it, and reduced motion gets the final, still state.
   ============================================================ */

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

/**
 * True when the visitor asked the system for reduced motion.
 * @returns {boolean}
 */
export function prefersReducedMotion() {
  const reduce = motionQuery.matches;

  return reduce;
}

/**
 * True on devices whose main pointer is a finger.
 * @returns {boolean}
 */
export function isCoarsePointer() {
  const coarse = window.matchMedia('(pointer: coarse)').matches;

  return coarse;
}

/**
 * Calls `onChange(visible)` whenever the element enters or leaves the viewport,
 * and when the tab is hidden or shown. Returns a function that stops watching.
 * @param {Element} el
 * @param {(visible: boolean) => void} onChange
 * @param {{ rootMargin?: string, threshold?: number }} [options]
 * @returns {() => void}
 */
export function watchVisibility(el, onChange, { rootMargin = '0px', threshold = 0 } = {}) {
  let inView = false;
  let last = null;

  const emit = () => {
    const visible = inView && document.visibilityState === 'visible';
    if (visible === last) return;

    last = visible;
    onChange(visible);
  };

  if (!('IntersectionObserver' in window)) {
    inView = true;
    emit();
    return () => {};
  }

  const io = new IntersectionObserver((entries) => {
    inView = entries[entries.length - 1].isIntersecting;
    emit();
  }, { rootMargin, threshold });
  io.observe(el);
  document.addEventListener('visibilitychange', emit);

  const stop = () => {
    io.disconnect();
    document.removeEventListener('visibilitychange', emit);
  };

  return stop;
}

/**
 * Runs `callback` once, the first time the element scrolls into view.
 * @param {Element} el
 * @param {() => void} callback
 * @param {{ threshold?: number, rootMargin?: string }} [options]
 */
export function onFirstView(el, callback, { threshold = 0.25, rootMargin = '0px' } = {}) {
  if (!('IntersectionObserver' in window)) {
    callback();
    return;
  }

  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;

    io.disconnect();
    callback();
  }, { threshold, rootMargin });
  io.observe(el);
}

/**
 * A small seeded random generator (mulberry32), so effects look the same on every visit.
 * @param {number} seed
 * @returns {() => number} returns floats in [0, 1)
 */
export function seededRandom(seed) {
  let a = seed >>> 0;

  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;

    return value;
  };

  return next;
}

/**
 * Promise that resolves after `ms` milliseconds, or rejects early when `signal` aborts.
 * @param {number} ms
 * @param {AbortSignal} [signal]
 * @returns {Promise<void>}
 */
export function wait(ms, signal) {
  const promise = new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }

    const id = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(id);
      reject(signal.reason);
    }, { once: true });
  });

  return promise;
}

/**
 * Device pixel ratio for a canvas, capped so a large canvas stays within a pixel budget.
 * @param {number} cssWidth
 * @param {number} cssHeight
 * @param {number} [maxPixels]
 * @returns {number}
 */
export function canvasScale(cssWidth, cssHeight, maxPixels = 4_000_000) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const budget = Math.sqrt(maxPixels / Math.max(1, cssWidth * cssHeight));
  const scale = Math.max(1, Math.min(dpr, budget));

  return scale;
}

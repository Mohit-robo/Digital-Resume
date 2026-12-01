/* ============================================================
   Dynamic text, ported from the behaviour of KokonutUI "Dynamic Text".
   - decode: each letter scrambles, then locks, left to right.
     Markup: <span data-fx="decode">Coming soon</span>
   - morph: rotates through words; letters the words share travel to
     their new place, old letters fall away and new ones land.
     Markup: <span data-fx="morph" data-words="a|b|c">a</span>
   The element's own text is what shows without JS or with reduced motion.
   ============================================================ */

import { onFirstView, prefersReducedMotion, watchVisibility } from './common.js';

const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
const EASE = 'cubic-bezier(0.2, 0, 0, 1)';

/**
 * Adds a screen-reader copy of `text` and returns a visual-only container.
 * @param {HTMLElement} el
 * @param {string} text
 * @param {string} className
 * @returns {HTMLSpanElement}
 */
function splitForScreenReaders(el, text, className) {
  const spoken = document.createElement('span');
  spoken.className = 'fx-sr';
  spoken.textContent = text;

  const visual = document.createElement('span');
  visual.className = className;
  visual.setAttribute('aria-hidden', 'true');

  el.textContent = '';
  el.append(spoken, visual);

  return visual;
}

/* ---------------------------- decode ---------------------------- */

/**
 * Scrambles then locks each letter, once, when the element first scrolls into view.
 * @param {HTMLElement} el
 */
function createDecode(el) {
  const text = el.textContent;
  const visual = splitForScreenReaders(el, text, 'fx-decode');

  const cells = [...text].map((ch) => {
    const cell = document.createElement('span');
    cell.className = 'fx-decode__cell';
    cell.textContent = ch;
    visual.append(cell);

    return cell;
  });

  onFirstView(el, () => {
    // Pin every cell to its final width so scrambling never moves the text around.
    cells.forEach((cell) => { cell.style.width = `${cell.getBoundingClientRect().width}px`; });
    visual.classList.add('is-decoding');

    const start = performance.now();
    const stepMs = 55;
    const leadMs = 260;
    let lastSwap = 0;

    const frame = (now) => {
      const elapsed = now - start;
      const swap = now - lastSwap > 50;
      if (swap) lastSwap = now;

      let done = true;
      cells.forEach((cell, i) => {
        const final = text[i];
        if (final === ' ') return;

        const lockAt = leadMs + i * stepMs;
        if (elapsed >= lockAt) {
          if (cell.textContent !== final) {
            cell.textContent = final;
            cell.classList.add('is-locked');
          }
          return;
        }

        done = false;
        if (swap) cell.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      });

      if (!done) {
        requestAnimationFrame(frame);
        return;
      }

      visual.classList.remove('is-decoding');
      cells.forEach((cell) => { cell.style.width = ''; });
    };

    requestAnimationFrame(frame);
  }, { threshold: 0.8 });
}

/* ---------------------------- morph ----------------------------- */

/**
 * Rotates through words with shared letters travelling between them.
 * @param {HTMLElement} el
 */
function createMorph(el) {
  const words = (el.dataset.words || el.textContent).split('|').map((w) => w.trim()).filter(Boolean);
  if (words.length < 2) return;

  const interval = Number(el.dataset.interval) || 2800;
  const visual = splitForScreenReaders(el, words[0], 'fx-morph');

  // Invisible copy used to measure where each letter of the next word will sit.
  const ruler = document.createElement('span');
  ruler.className = 'fx-morph__ruler';
  visual.append(ruler);

  /** @type {{ ch: string, node: HTMLSpanElement, x: number }[]} */
  let letters = [];
  let width = 0;

  const measure = (word) => {
    ruler.textContent = '';
    const spans = [...word].map((ch) => {
      const s = document.createElement('span');
      s.textContent = ch;
      ruler.append(s);

      return s;
    });
    const origin = ruler.getBoundingClientRect().left;
    const positions = spans.map((s) => s.getBoundingClientRect().left - origin);
    const total = ruler.getBoundingClientRect().width;
    const result = { positions, total };

    return result;
  };

  const place = (word) => {
    const { positions, total } = measure(word);
    letters.forEach((l) => l.node.remove());
    letters = [...word].map((ch, i) => {
      const node = document.createElement('span');
      node.className = 'fx-morph__letter';
      node.textContent = ch;
      node.style.transform = `translateX(${positions[i]}px)`;
      visual.append(node);

      return { ch, node, x: positions[i] };
    });
    width = total;
    visual.style.width = `${total}px`;
  };

  const morphTo = (word) => {
    const { positions, total } = measure(word);
    const pool = letters.map((l, i) => ({ ...l, index: i, used: false }));
    const next = [];

    [...word].forEach((ch, j) => {
      // Reuse the closest unused old letter with the same character.
      let best = null;
      pool.forEach((old) => {
        if (old.used || old.ch.toLowerCase() !== ch.toLowerCase() || ch === ' ') return;
        if (!best || Math.abs(old.index - j) < Math.abs(best.index - j)) best = old;
      });

      if (best) {
        best.used = true;
        best.node.textContent = ch;
        best.node.animate(
          [{ transform: `translateX(${best.x}px)` }, { transform: `translateX(${positions[j]}px)` }],
          { duration: 620, easing: EASE, fill: 'forwards' },
        );
        best.node.style.transform = `translateX(${positions[j]}px)`;
        next.push({ ch, node: best.node, x: positions[j] });
        return;
      }

      const node = document.createElement('span');
      node.className = 'fx-morph__letter';
      node.textContent = ch;
      node.style.transform = `translateX(${positions[j]}px)`;
      visual.append(node);
      node.animate(
        [
          { transform: `translate(${positions[j]}px, -0.55em)`, opacity: 0 },
          { transform: `translate(${positions[j]}px, 0)`, opacity: 1 },
        ],
        { duration: 460, delay: 160 + j * 22, easing: EASE, fill: 'backwards' },
      );
      next.push({ ch, node, x: positions[j] });
    });

    // Letters the new word does not need fall away.
    pool.filter((old) => !old.used).forEach((old, k) => {
      const tilt = (k % 2 ? 1 : -1) * (6 + (k % 3) * 4);
      const fall = old.node.animate(
        [
          { transform: `translate(${old.x}px, 0) rotate(0deg)`, opacity: 1 },
          { transform: `translate(${old.x}px, 0.7em) rotate(${tilt}deg)`, opacity: 0 },
        ],
        { duration: 380, delay: k * 18, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' },
      );
      fall.onfinish = () => old.node.remove();
    });

    visual.animate([{ width: `${width}px` }, { width: `${total}px` }], { duration: 620, easing: EASE });
    visual.style.width = `${total}px`;
    letters = next;
    width = total;
  };

  let index = 0;
  let timer = null;

  const tick = () => {
    index = (index + 1) % words.length;
    morphTo(words[index]);
  };

  place(words[index]);
  document.fonts?.ready.then(() => place(words[index]));

  watchVisibility(el, (visible) => {
    clearInterval(timer);
    timer = visible ? setInterval(tick, interval) : null;
  }, { threshold: 0.5 });

  // Letter positions depend on the font size, which changes with the viewport.
  let resizeId = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeId);
    resizeId = setTimeout(() => place(words[index]), 150);
  });
}

/**
 * Starts every decode and morph effect on the page.
 * @param {ParentNode} [root]
 */
export function initDynamicText(root = document) {
  if (prefersReducedMotion()) return;

  root.querySelectorAll('[data-fx="decode"]').forEach((el) => createDecode(el));
  root.querySelectorAll('[data-fx="morph"]').forEach((el) => createMorph(el));
}

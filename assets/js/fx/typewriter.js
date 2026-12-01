/* ============================================================
   Typewriter: types a list of phrases, now and then hits a
   neighbouring key and corrects it, erases by backspacing or by
   selecting and cutting, and blinks its caret only when idle.
   Ported from the behaviour of KokonutUI "Typing Text".

   Markup: <span data-fx="typewriter" data-phrases="a|b|c">a</span>
   The element's own text is the no-JS and reduced-motion text.
   ============================================================ */

import { prefersReducedMotion, seededRandom, watchVisibility } from './common.js';

const NEIGHBOURS = {
  a: 'qsz', b: 'vgn', c: 'xdv', d: 'sfe', e: 'wrd', f: 'dgr', g: 'fht', h: 'gjy', i: 'uok',
  j: 'hku', k: 'jli', l: 'ko', m: 'nj', n: 'bmh', o: 'ipl', p: 'ol', q: 'wa', r: 'etf',
  s: 'adw', t: 'ryg', u: 'yij', v: 'cbf', w: 'qes', x: 'zcs', y: 'tuh', z: 'xa',
};

const DEFAULTS = {
  typingSpeed: 55,
  deleteSpeed: 28,
  selectSpeed: 14,
  startDelay: 700,
  pauseAfterTyping: 2200,
  pauseAfterDelete: 380,
  typoChance: 0.035,
  seed: 7,
};

/**
 * Builds the typewriter for one element.
 * @param {HTMLElement} el
 */
function createTypewriter(el) {
  const phrases = (el.dataset.phrases || el.textContent).split('|').map((p) => p.trim()).filter(Boolean);
  if (phrases.length < 2) return;

  const random = seededRandom(DEFAULTS.seed);

  // Screen readers get every phrase once, as plain text; the animated copy is hidden from them.
  const spoken = document.createElement('span');
  spoken.className = 'fx-sr';
  spoken.textContent = phrases.join(', ');

  // Every phrase sits invisibly in the same grid cell, so the line is always as tall as the longest one.
  const stage = document.createElement('span');
  stage.className = 'fx-tw';
  stage.setAttribute('aria-hidden', 'true');
  phrases.forEach((phrase) => {
    const ghost = document.createElement('span');
    ghost.className = 'fx-tw__ghost';
    ghost.textContent = phrase;
    stage.append(ghost);
  });

  const live = document.createElement('span');
  live.className = 'fx-tw__live';
  const typed = document.createElement('span');
  const selected = document.createElement('span');
  selected.className = 'fx-tw__sel';
  const caret = document.createElement('span');
  caret.className = 'fx-tw__caret';
  live.append(typed, selected, caret);
  stage.append(live);

  el.textContent = '';
  el.append(spoken, stage);
  el.classList.add('fx-tw-host');

  let text = phrases[0];
  let selectFrom = text.length;

  const render = () => {
    typed.textContent = text.slice(0, selectFrom);
    selected.textContent = text.slice(selectFrom);
  };

  const setIdle = (idle) => {
    live.classList.toggle('is-idle', idle);
  };

  // Pause while off screen or in a background tab (WCAG 2.2.2).
  let visible = false;
  let resume = null;
  watchVisibility(el, (v) => {
    visible = v;
    if (v && resume) {
      resume();
      resume = null;
    }
  });

  const gate = () => {
    const ready = visible ? Promise.resolve() : new Promise((r) => { resume = r; });

    return ready;
  };

  const sleep = async (ms) => {
    await new Promise((r) => setTimeout(r, ms));
    await gate();
  };

  const jitter = (ms) => {
    const varied = ms * (0.6 + random() * 0.8);

    return varied;
  };

  const typeOut = async (phrase) => {
    setIdle(false);
    for (let i = 0; i < phrase.length; i += 1) {
      const ch = phrase[i];
      const options = NEIGHBOURS[ch.toLowerCase()];

      // A neighbouring key, noticed a beat later and backspaced.
      if (options && i > 2 && random() < DEFAULTS.typoChance) {
        const wrong = options[Math.floor(random() * options.length)];
        text += ch === ch.toUpperCase() ? wrong.toUpperCase() : wrong;
        selectFrom = text.length;
        render();
        await sleep(jitter(DEFAULTS.typingSpeed) + 160);
        text = text.slice(0, -1);
        selectFrom = text.length;
        render();
        await sleep(jitter(DEFAULTS.deleteSpeed) + 60);
      }

      text += ch;
      selectFrom = text.length;
      render();
      const pause = ch === ' ' ? DEFAULTS.typingSpeed * 0.6 : DEFAULTS.typingSpeed;
      await sleep(jitter(pause));
    }
  };

  const eraseByBackspace = async () => {
    setIdle(false);
    while (text.length) {
      text = text.slice(0, -1);
      selectFrom = text.length;
      render();
      await sleep(jitter(DEFAULTS.deleteSpeed));
    }
  };

  const eraseBySelecting = async () => {
    setIdle(false);
    caret.hidden = true;
    while (selectFrom > 0) {
      selectFrom -= 1;
      render();
      await sleep(DEFAULTS.selectSpeed);
    }
    await sleep(240);
    text = '';
    selectFrom = 0;
    render();
    caret.hidden = false;
  };

  const run = async () => {
    render();
    setIdle(true);
    await sleep(DEFAULTS.startDelay + DEFAULTS.pauseAfterTyping);

    let index = 0;
    let round = 0;
    for (;;) {
      if (round % 2 === 0) await eraseByBackspace();
      else await eraseBySelecting();
      round += 1;

      setIdle(true);
      await sleep(DEFAULTS.pauseAfterDelete);
      index = (index + 1) % phrases.length;
      await typeOut(phrases[index]);
      setIdle(true);
      await sleep(DEFAULTS.pauseAfterTyping);
    }
  };

  run();
}

/**
 * Starts every typewriter on the page.
 * @param {ParentNode} [root]
 */
export function initTypewriters(root = document) {
  if (prefersReducedMotion()) return;

  root.querySelectorAll('[data-fx="typewriter"]').forEach((el) => createTypewriter(el));
}

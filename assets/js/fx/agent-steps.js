/* ============================================================
   Professional Timeline as agent progress, ported from the
   behaviour of KokonutUI "AI State Loading": each role is a step
   that goes pending -> running -> done, the running step streams
   its detail lines into a live log, a clock shows how far along
   the career it is, and when it finishes the panel collapses to a
   one-line summary. The current role stays running.

   The timeline HTML is untouched: every role and bullet stays
   readable without JS. Markup: <div class="timeline" data-fx="agent-steps">
   ============================================================ */

import { onFirstView, prefersReducedMotion, wait } from './common.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const ICONS = {
  pending: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.25" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2.2 2.4"/></svg>',
  running: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-opacity=".18" stroke-width="2"/><path d="M8 2.5a5.5 5.5 0 0 1 5.5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  done: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="currentColor"/><path d="M5 8.2l2 2 4-4.4" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

/**
 * Reads "Nov 2024" (or "Present") into a month count since year 0.
 * @param {string} text
 * @returns {number}
 */
function toMonths(text) {
  const clean = text.trim();
  if (/present/i.test(clean)) {
    const now = new Date();
    const months = now.getFullYear() * 12 + now.getMonth();

    return months;
  }

  const [mon, year] = clean.split(/\s+/);
  const months = Number(year) * 12 + Math.max(0, MONTHS.indexOf(mon.slice(0, 3)));

  return months;
}

/**
 * Formats a month count as "Oct 2020".
 * @param {number} months
 * @returns {string}
 */
function formatMonths(months) {
  const label = `${MONTHS[months % 12]} ${Math.floor(months / 12)}`;

  return label;
}

/**
 * Reads one timeline node into a step.
 * @param {HTMLElement} node
 */
function readStep(node) {
  const dateLine = node.querySelector('.timeline__date')?.textContent || '';
  const [range, company = ''] = dateLine.split('·').map((s) => s.trim());
  const [from = '', to = 'Present'] = range.split(/—|–|-/).map((s) => s.trim());
  const step = {
    node,
    title: node.querySelector('.timeline__title')?.textContent.trim() || '',
    company: company.split(',')[0].replace(/\(.*\)/, '').trim(),
    start: toMonths(from),
    end: toMonths(to),
    ongoing: /present/i.test(to),
    lines: [...node.querySelectorAll('.timeline__body li')].map((li) => li.textContent.replace(/\s+/g, ' ').trim()),
  };

  return step;
}

/**
 * Builds the progress panel and step icons for one timeline.
 * @param {HTMLElement} timeline
 */
function createAgentSteps(timeline) {
  const nodes = [...timeline.querySelectorAll('.timeline__node')];
  if (!nodes.length) return;

  // The DOM lists the newest role first; the career runs oldest first.
  const steps = nodes.map(readStep).reverse();
  const first = steps[0];
  const current = steps[steps.length - 1];

  const panel = document.createElement('div');
  panel.className = 'fx-agent';
  panel.setAttribute('aria-hidden', 'true');
  panel.innerHTML = `
    <div class="fx-agent__head">
      <span class="fx-agent__icon"></span>
      <span class="fx-agent__title"></span>
      <span class="fx-agent__clock"></span>
    </div>
    <div class="fx-agent__log"><div class="fx-agent__log-inner"><span class="fx-agent__line"></span></div></div>`;
  timeline.before(panel);

  const icon = panel.querySelector('.fx-agent__icon');
  const title = panel.querySelector('.fx-agent__title');
  const clock = panel.querySelector('.fx-agent__clock');
  const logLine = panel.querySelector('.fx-agent__line');

  const rail = document.createElement('div');
  rail.className = 'fx-rail';
  timeline.prepend(rail);
  timeline.classList.add('fx-steps');

  const setStatus = (step, status) => {
    step.node.dataset.status = status;
    const dot = step.node.querySelector('.timeline__dot');
    if (dot) dot.innerHTML = ICONS[status];
  };

  const setPanel = (status, text, time) => {
    panel.dataset.status = status;
    icon.innerHTML = ICONS[status];
    title.textContent = text;
    clock.textContent = time;
  };

  // Fill the rail from the oldest dot up to the given step's dot.
  const dotCentre = (step) => {
    const dot = step.node.querySelector('.timeline__dot');
    const centre = step.node.offsetTop + (dot ? dot.offsetTop + dot.offsetHeight / 2 : 23);

    return centre;
  };

  const railTo = (step, duration) => {
    const top = dotCentre(step);
    const bottom = dotCentre(first);
    rail.style.top = `${top}px`;
    rail.style.height = `${Math.max(0, bottom - top)}px`;
    rail.style.transitionDuration = `${duration}ms`;
  };

  const summary = `${steps.length} roles, ${formatMonths(first.start)} to present. Now ${current.title} at ${current.company}`;

  const finish = () => {
    steps.forEach((s) => setStatus(s, s.ongoing ? 'running' : 'done'));
    setPanel('done', summary, '4+ years');
    panel.classList.add('is-collapsed');
    logLine.textContent = '';
    rail.style.transitionDuration = '0ms';
    railTo(current, 0);
  };

  steps.forEach((s) => setStatus(s, 'pending'));
  setPanel('pending', `Loading ${steps.length} roles`, formatMonths(first.start));
  railTo(first, 0);

  if (prefersReducedMotion()) {
    finish();
    new ResizeObserver(() => railTo(current, 0)).observe(timeline);
    return;
  }

  const run = async () => {
    for (let s = 0; s < steps.length; s += 1) {
      const step = steps[s];
      setStatus(step, 'running');
      step.node.classList.add('is-running');
      setPanel('running', `${step.title}, ${step.company}`, formatMonths(step.start));

      const shown = step.lines.slice(0, step.ongoing ? 4 : 3);
      const perLine = 420;
      const duration = 260 + perLine * shown.length;
      railTo(step, duration);

      // The clock walks through the role's months while its log streams.
      const begin = performance.now();
      const tickClock = (now) => {
        const t = Math.min(1, (now - begin) / duration);
        clock.textContent = formatMonths(Math.round(step.start + (step.end - step.start) * t));
        if (t < 1) requestAnimationFrame(tickClock);
      };
      requestAnimationFrame(tickClock);

      await wait(220);
      for (const line of shown) {
        logLine.classList.remove('is-in');
        void logLine.offsetWidth;
        logLine.textContent = line;
        logLine.classList.add('is-in');
        await wait(perLine);
      }

      step.node.classList.remove('is-running');
      if (!step.ongoing) setStatus(step, 'done');
      await wait(120);
    }

    finish();
  };

  onFirstView(timeline, run, { threshold: 0.2 });

  // Opening another role moves the dots, so the finished rail follows them.
  const refit = () => {
    if (panel.classList.contains('is-collapsed')) railTo(current, 0);
  };
  window.addEventListener('resize', refit);
  new ResizeObserver(refit).observe(timeline);
}

/**
 * Starts every agent-style timeline on the page.
 * @param {ParentNode} [root]
 */
export function initAgentSteps(root = document) {
  root.querySelectorAll('[data-fx="agent-steps"]').forEach((el) => createAgentSteps(el));
}

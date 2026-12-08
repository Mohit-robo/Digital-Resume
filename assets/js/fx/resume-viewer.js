import { isCoarsePointer, prefersReducedMotion } from './common.js';

/** Resume path relative to the current page (all pages live at the site root). */
const RESUME = 'assets/resume/Mohit-Gaikwad-Resume.pdf';

const ICON = {
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m-4-4 4 4 4-4M5 20h14"/></svg>',
  external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
};

let dialog = null;
let opener = null;
let closing = false;

/**
 * An inline PDF only works well with a desktop browser's built-in viewer.
 * Phones and browsers without one get the file in a new tab instead.
 * @returns {boolean}
 */
function canEmbed() {
  const hasViewer = navigator.pdfViewerEnabled !== false;
  const wideEnough = window.matchMedia('(min-width: 700px)').matches;
  const ok = hasViewer && wideEnough && !isCoarsePointer();

  return ok;
}

/**
 * Builds the dialog once, on first use.
 * @returns {HTMLDialogElement}
 */
function buildDialog() {
  const el = document.createElement('dialog');

  el.className = 'fx-resume';
  el.setAttribute('aria-labelledby', 'fx-resume-title');
  el.innerHTML = `
    <div class="fx-resume__panel">
      <header class="fx-resume__bar">
        <h2 class="fx-resume__title" id="fx-resume-title">Resume <span>PDF</span></h2>
        <a class="fx-resume__action fx-resume__action--primary" href="${RESUME}" download>${ICON.download}<span>Download</span></a>
        <a class="fx-resume__action" href="${RESUME}" target="_blank" rel="noopener noreferrer" aria-label="Open in a new tab">${ICON.external}<span>New tab</span></a>
        <button type="button" class="fx-icon-btn fx-resume__close" aria-label="Close resume">${ICON.close}</button>
      </header>
      <div class="fx-resume__sheet">
        <iframe class="fx-resume__frame" title="Mohit Gaikwad's resume" loading="lazy"></iframe>
      </div>
    </div>`;
  document.body.append(el);

  el.querySelector('.fx-resume__close').addEventListener('click', close);
  // Clicking the dimmed area outside the panel closes it.
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  // Escape: run the same exit animation instead of the instant native close.
  el.addEventListener('cancel', (e) => { e.preventDefault(); close(); });

  return el;
}

function close() {
  if (!dialog?.open || closing) return;

  closing = true;
  dialog.classList.remove('is-open');
  const done = () => {
    dialog.close();
    closing = false;
    document.documentElement.classList.remove('fx-locked');
    opener?.focus({ preventScroll: true });
  };
  if (prefersReducedMotion()) done();
  else setTimeout(done, 200);
}

/**
 * Shows the resume in a popup, or in a new tab where it can't be embedded.
 * @param {HTMLElement | null} [from] element to return focus to on close
 */
export function openResume(from = null) {
  if (!canEmbed()) {
    window.open(RESUME, '_blank', 'noopener');
    return;
  }

  dialog ||= buildDialog();
  opener = from;
  const frame = dialog.querySelector('.fx-resume__frame');

  if (!frame.getAttribute('src')) frame.setAttribute('src', `${RESUME}#view=FitH&navpanes=0`);
  document.documentElement.classList.add('fx-locked');
  dialog.showModal();
  requestAnimationFrame(() => dialog.classList.add('is-open'));
  dialog.querySelector('.fx-resume__close').focus();
}

/** Any link marked data-resume opens the popup. Modified clicks keep their normal behaviour. */
export function initResumeViewer() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-resume]');

    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    e.preventDefault();
    // From inside the Get in Touch popup, let that one finish closing first.
    const delay = link.closest('dialog') ? 360 : 0;

    setTimeout(() => openResume(delay ? document.activeElement : link), delay);
  });
}

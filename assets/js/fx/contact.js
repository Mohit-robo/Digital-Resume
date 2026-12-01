/* ============================================================
   Get in Touch: a platform picker popup (KokonutUI "Platform
   Picker") whose Email tile opens an editable draft with a reply
   (KokonutUI "AI Send"). Sending hands the draft to Gmail with
   every field filled in; no form service or backend is involved.

   Every trigger is a normal mailto: link, so without JS (or with
   a modifier-click) the visitor's mail app opens as before.
   Triggers: data-contact="picker" | "compose"; otherwise the nav
   "Get in Touch" opens the picker and other mailto links compose.
   ============================================================ */

import { isCoarsePointer, prefersReducedMotion } from './common.js';

const OWNER = {
  name: 'Mohit Gaikwad',
  email: 'mohitgaikwad2804@gmail.com',
  linkedin: 'https://www.linkedin.com/in/mohit-gaikwad-688479193/',
  github: 'https://github.com/Mohit-robo',
  medium: 'https://medium.com/@mohit_gaikwad',
};

/** Resume path relative to the current page (all pages live at the site root). */
const RESUME = 'assets/resume/Mohit-Gaikwad-Resume.pdf';

const TOPICS = {
  role: {
    label: 'A role',
    subject: 'A role that could fit your work',
    body: 'I came across your portfolio and wanted to reach out about a role on our team that looks like a good fit for your computer vision and AI systems work.\n\nWould you be open to a short call this week?',
  },
  project: {
    label: 'A project',
    subject: 'Computer vision project',
    body: "I'm working on a computer vision project and would like your help with it. In short:\n\n\n\nCould we find a time to talk it through?",
  },
  hello: {
    label: 'Just saying hi',
    subject: 'Hello from your portfolio',
    body: 'I came across your portfolio and wanted to say hello. ',
  },
};

const ICON = {
  email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.8v1.6h.06c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.77 2.5 4.77 5.76V21h-4v-5.2c0-1.24-.02-2.84-1.83-2.84-1.83 0-2.12 1.36-2.12 2.75V21h-4V9.75Z"/></svg>',
  github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.58 9.58 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>',
  medium: '<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="7" cy="12" rx="5.5" ry="5.8"/><ellipse cx="16.2" cy="12" rx="2.7" ry="5.4"/><ellipse cx="21.2" cy="12" rx="1" ry="4.9"/></svg>',
  resume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M12 11v6m-3-3 3 3 3-3"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 10 14"/><path d="m21 3-7 18-4-7-7-4 18-7Z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
};

const TILES = [
  { id: 'email', name: 'Email', hint: 'Write it here, send it from Gmail', action: 'compose' },
  { id: 'linkedin', name: 'LinkedIn', hint: 'Message or connect', href: OWNER.linkedin },
  { id: 'github', name: 'GitHub', hint: 'Code and projects', href: OWNER.github },
  { id: 'medium', name: 'Medium', hint: 'Articles', href: OWNER.medium },
  { id: 'resume', name: 'Resume', hint: 'Download the PDF', href: RESUME, download: true },
];

/**
 * Builds the dialog once, on first use.
 * @returns {HTMLDialogElement}
 */
function buildDialog() {
  const tiles = TILES.map((t, i) => {
    const inner = `<span class="fx-tile__icon fx-tile__icon--${t.id}">${ICON[t.id]}</span>
      <span class="fx-tile__text"><span class="fx-tile__name">${t.name}</span><span class="fx-tile__hint">${t.hint}</span></span>`;
    const style = `style="--i:${i}"`;
    if (t.action) return `<li class="fx-tile-wrap fx-tile-wrap--${t.id}" ${style}><button type="button" class="fx-tile" data-action="${t.action}">${inner}</button></li>`;

    const extra = t.download ? 'download' : 'target="_blank" rel="noopener noreferrer"';
    const tile = `<li class="fx-tile-wrap fx-tile-wrap--${t.id}" ${style}><a class="fx-tile" href="${t.href}" ${extra}>${inner}</a></li>`;

    return tile;
  }).join('');

  const topics = Object.entries(TOPICS).map(([key, t]) => (
    `<button type="button" class="fx-chip" data-topic="${key}" aria-pressed="false">${t.label}</button>`
  )).join('');

  const dialog = document.createElement('dialog');
  dialog.className = 'fx-contact';
  dialog.setAttribute('aria-labelledby', 'fx-contact-title');
  dialog.innerHTML = `
    <div class="fx-contact__panel">
      <header class="fx-contact__head">
        <button type="button" class="fx-icon-btn fx-contact__back" aria-label="Back to all options" hidden>${ICON.back}</button>
        <div class="fx-contact__heading">
          <h2 id="fx-contact-title" class="fx-contact__title">Get in touch</h2>
          <p class="fx-contact__desc">Pick how you'd like to reach me.</p>
        </div>
        <button type="button" class="fx-icon-btn fx-contact__close" aria-label="Close">${ICON.close}</button>
      </header>
      <div class="fx-contact__viewport">
        <section class="fx-contact__step" data-step="pick">
          <ul class="fx-picker" role="list">${tiles}</ul>
          <p class="fx-contact__note">Or write to <a href="mailto:${OWNER.email}" data-contact="none">${OWNER.email}</a></p>
        </section>
        <section class="fx-contact__step" data-step="compose" hidden>
          <div class="fx-msg fx-msg--assistant">
            <span class="fx-msg__avatar" aria-hidden="true">M</span>
            <p class="fx-msg__text">Here's a draft to start from. Change anything you like, then send it from your Gmail.</p>
          </div>
          <div class="fx-chips" role="group" aria-label="What is it about?">${topics}</div>
          <form class="fx-draft" novalidate>
            <div class="fx-draft__row"><span class="fx-draft__label">To</span>
              <span class="fx-draft__to">${OWNER.name} <span>&lt;${OWNER.email}&gt;</span></span></div>
            <label class="fx-draft__row"><span class="fx-draft__label">From</span>
              <input name="name" type="text" autocomplete="name" placeholder="Your name" maxlength="80"></label>
            <label class="fx-draft__row"><span class="fx-draft__label">Subject</span>
              <input name="subject" type="text" maxlength="140" required></label>
            <label class="fx-draft__body"><span class="fx-sr">Message</span>
              <textarea name="body" rows="7" required></textarea></label>
            <div class="fx-draft__foot">
              <span class="fx-draft__hint" aria-live="polite"></span>
              <button type="submit" class="btn btn--primary fx-send"><span class="fx-send__label">Send</span>${ICON.send}</button>
            </div>
          </form>
          <div class="fx-sent" hidden>
            <div class="fx-sent__card">
              <span class="fx-sent__check">${ICON.check}</span>
              <div class="fx-sent__meta"><span class="fx-sent__title">Draft opened in Gmail</span><span class="fx-sent__subject"></span></div>
            </div>
            <div class="fx-msg fx-msg--assistant">
              <span class="fx-msg__avatar" aria-hidden="true">M</span>
              <p class="fx-msg__text fx-sent__reply" aria-live="polite"></p>
            </div>
            <div class="fx-sent__actions">
              <a class="fx-link fx-sent__gmail" target="_blank" rel="noopener noreferrer">Open Gmail again</a>
              <a class="fx-link fx-sent__mailto" data-contact="none">Other mail app</a>
              <button type="button" class="fx-link fx-sent__copy">Copy text</button>
              <button type="button" class="fx-link fx-sent__edit">Edit draft</button>
            </div>
          </div>
        </section>
      </div>
    </div>`;
  document.body.append(dialog);

  return dialog;
}

/**
 * Wires the dialog's behaviour and returns its open function.
 * @returns {(step: 'pick' | 'compose', opener?: HTMLElement) => void}
 */
function createContact() {
  const reduce = prefersReducedMotion();
  const dialog = buildDialog();
  const viewport = dialog.querySelector('.fx-contact__viewport');
  const steps = {
    pick: dialog.querySelector('[data-step="pick"]'),
    compose: dialog.querySelector('[data-step="compose"]'),
  };
  const backBtn = dialog.querySelector('.fx-contact__back');
  const title = dialog.querySelector('.fx-contact__title');
  const desc = dialog.querySelector('.fx-contact__desc');
  const form = dialog.querySelector('.fx-draft');
  const nameInput = form.elements.name;
  const subjectInput = form.elements.subject;
  const bodyInput = form.elements.body;
  const sendBtn = form.querySelector('.fx-send');
  const sendLabel = form.querySelector('.fx-send__label');
  const hint = form.querySelector('.fx-draft__hint');
  const chips = [...dialog.querySelectorAll('.fx-chip')];
  const sent = dialog.querySelector('.fx-sent');
  const reply = dialog.querySelector('.fx-sent__reply');

  let opener = null;
  let topic = 'role';
  let bodyEdited = false;
  let subjectEdited = false;
  let streamId = 0;

  /* ---- Draft text ---- */
  const signOff = () => {
    const name = nameInput.value.trim();
    const sign = `\n\nBest,\n${name}`.trimEnd();

    return sign;
  };

  const draftBody = () => {
    const text = `Hi Mohit,\n\n${TOPICS[topic].body}${signOff()}`;

    return text;
  };

  const setWriting = (writing) => {
    form.classList.toggle('is-writing', writing);
    sendBtn.disabled = writing;
    sendLabel.textContent = writing ? 'Writing' : 'Send';
  };

  // The draft streams in like a model writing it, and stops following once the visitor types.
  const streamDraft = async () => {
    const id = ++streamId;
    const text = draftBody();
    if (!subjectEdited) subjectInput.value = TOPICS[topic].subject;
    if (reduce) {
      bodyInput.value = text;
      setWriting(false);
      return;
    }

    setWriting(true);
    bodyInput.value = '';
    for (let i = 0; i < text.length; i += 3) {
      if (id !== streamId || bodyEdited) break;
      bodyInput.value = text.slice(0, i + 3);
      await new Promise((r) => setTimeout(r, 14));
    }
    if (id === streamId && !bodyEdited) bodyInput.value = text;
    if (id === streamId) setWriting(false);
  };

  const selectTopic = (key) => {
    topic = key;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.topic === key)));
    if (!bodyEdited) streamDraft();
    else if (!subjectEdited) subjectInput.value = TOPICS[key].subject;
  };

  chips.forEach((chip) => chip.addEventListener('click', () => selectTopic(chip.dataset.topic)));

  bodyInput.addEventListener('input', () => {
    bodyEdited = true;
    streamId += 1;
    setWriting(false);
  });
  subjectInput.addEventListener('input', () => { subjectEdited = true; });

  // Until the visitor edits the message, the sign-off follows the name field.
  nameInput.addEventListener('input', () => {
    if (bodyEdited || form.classList.contains('is-writing')) return;
    bodyInput.value = draftBody();
  });

  /* ---- Sending: hand the draft to Gmail ---- */
  const links = () => {
    const subject = subjectInput.value.trim();
    const body = bodyInput.value.trim();
    const q = [['view', 'cm'], ['fs', '1'], ['to', OWNER.email], ['su', subject], ['body', body]]
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
    const gmail = `https://mail.google.com/mail/?${q}`;
    const mailto = `mailto:${OWNER.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const result = { gmail, mailto, subject, body };

    return result;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (form.classList.contains('is-writing')) return;

    if (!bodyInput.value.trim()) {
      hint.textContent = 'Write a message first.';
      bodyInput.focus();
      return;
    }
    if (!subjectInput.value.trim()) subjectInput.value = TOPICS[topic].subject;

    const { gmail, mailto, subject } = links();
    // Open in the same click so popup blockers allow it; phones use the mail app (Gmail where it is the default).
    if (isCoarsePointer()) window.location.href = mailto;
    else window.open(gmail, '_blank', 'noopener');

    hint.textContent = '';
    dialog.querySelector('.fx-sent__subject').textContent = subject;
    dialog.querySelector('.fx-sent__gmail').href = gmail;
    dialog.querySelector('.fx-sent__mailto').href = mailto;
    showSent();
  });

  const typeReply = async (text) => {
    if (reduce) {
      reply.textContent = text;
      return;
    }

    reply.textContent = '';
    reply.classList.add('is-typing');
    const words = text.split(' ');
    for (let i = 0; i < words.length; i += 1) {
      reply.textContent = words.slice(0, i + 1).join(' ');
      await new Promise((r) => setTimeout(r, 38));
    }
    reply.classList.remove('is-typing');
  };

  const showSent = () => {
    const from = viewport.offsetHeight;
    form.hidden = true;
    dialog.querySelector('.fx-chips').hidden = true;
    steps.compose.querySelector('.fx-msg').hidden = true;
    sent.hidden = false;
    animateHeight(from);
    const name = nameInput.value.trim().split(/\s+/)[0];
    const app = isCoarsePointer() ? 'your mail app' : 'Gmail';
    typeReply(`${name ? `Thanks, ${name}. ` : 'Thanks. '}Your message is open in ${app} with everything filled in. Press Send there and it comes straight to my inbox.`);
    dialog.querySelector('.fx-sent__gmail').focus({ preventScroll: true });
  };

  const showDraft = () => {
    const from = viewport.offsetHeight;
    sent.hidden = true;
    form.hidden = false;
    dialog.querySelector('.fx-chips').hidden = false;
    steps.compose.querySelector('.fx-msg').hidden = false;
    animateHeight(from);
    bodyInput.focus();
  };

  dialog.querySelector('.fx-sent__edit').addEventListener('click', showDraft);
  dialog.querySelector('.fx-sent__copy').addEventListener('click', async (event) => {
    const { subject, body } = links();
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText(`To: ${OWNER.email}\nSubject: ${subject}\n\n${body}`);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Copy failed';
    }
    setTimeout(() => { button.textContent = 'Copy text'; }, 1800);
  });

  /* ---- Steps ---- */
  function animateHeight(from) {
    if (reduce) return;

    const to = viewport.offsetHeight;
    if (Math.abs(to - from) < 2) return;

    viewport.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 280, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
  }

  const showStep = (name, { animate = true } = {}) => {
    const from = viewport.offsetHeight;
    const forward = name === 'compose';
    Object.entries(steps).forEach(([key, el]) => { el.hidden = key !== name; });
    backBtn.hidden = name === 'pick';
    title.textContent = name === 'pick' ? 'Get in touch' : 'Write to Mohit';
    desc.textContent = name === 'pick' ? "Pick how you'd like to reach me." : 'Sent from your own Gmail, so replies come back to you.';

    if (name === 'compose') {
      showDraftReset();
    }

    if (animate && !reduce) {
      animateHeight(from);
      steps[name].animate(
        [{ opacity: 0, transform: `translateX(${forward ? 16 : -16}px)` }, { opacity: 1, transform: 'none' }],
        { duration: 260, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
      );
    }
  };

  // A fresh draft each time the composer opens, unless the visitor already wrote something.
  function showDraftReset() {
    sent.hidden = true;
    form.hidden = false;
    dialog.querySelector('.fx-chips').hidden = false;
    steps.compose.querySelector('.fx-msg').hidden = false;
    hint.textContent = '';
    if (!bodyEdited) selectTopic(topic);
    setTimeout(() => (nameInput.value ? bodyInput : nameInput).focus({ preventScroll: true }), reduce ? 0 : 280);
  }

  dialog.querySelector('[data-action="compose"]').addEventListener('click', () => showStep('compose'));
  backBtn.addEventListener('click', () => {
    showStep('pick');
    dialog.querySelector('[data-action="compose"]').focus();
  });

  // Picking LinkedIn, GitHub, Medium or the resume finishes the job: the link opens and the popup closes.
  dialog.querySelectorAll('a.fx-tile').forEach((a) => a.addEventListener('click', () => setTimeout(close, 120)));

  /* ---- Open and close ---- */
  let closing = false;

  function close() {
    if (!dialog.open || closing) return;

    closing = true;
    dialog.classList.remove('is-open');
    const done = () => {
      dialog.close();
      closing = false;
      document.documentElement.classList.remove('fx-locked');
      opener?.focus({ preventScroll: true });
    };
    if (reduce) done();
    else setTimeout(done, 200);
  }

  dialog.querySelector('.fx-contact__close').addEventListener('click', close);
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  // A press on the backdrop (outside the panel) closes it.
  dialog.addEventListener('pointerdown', (event) => {
    if (event.target === dialog) close();
  });

  const open = (step, from) => {
    opener = from || document.activeElement;
    showStep(step, { animate: false });
    if (!dialog.open) {
      dialog.showModal();
      document.documentElement.classList.add('fx-locked');
      requestAnimationFrame(() => dialog.classList.add('is-open'));
    }
    if (step === 'pick') dialog.querySelector('.fx-tile').focus({ preventScroll: true });
  };

  return open;
}

/**
 * Turns every mailto link to the owner into a trigger for the contact popup.
 */
export function initContact() {
  if (typeof HTMLDialogElement !== 'function') return;

  let open = null;
  const ownerLink = `a[href^="mailto:${OWNER.email}"]`;

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const link = event.target.closest(`${ownerLink}, [data-contact]`);
    if (!link || link.dataset.contact === 'none' || link.closest('.fx-contact')) return;

    let step = link.dataset.contact;
    if (!step) step = link.classList.contains('nav__cta') ? 'picker' : 'compose';
    event.preventDefault();
    open ??= createContact();
    open(step === 'picker' ? 'pick' : 'compose', link);
  });
}

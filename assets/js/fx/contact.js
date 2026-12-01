/* ============================================================
   Get in Touch: a platform picker popup (KokonutUI "Platform
   Picker") whose Email, WhatsApp and LinkedIn tiles open an
   editable draft with a reply (KokonutUI "AI Send").

   Sending hands the draft to the visitor's own app; no form
   service or backend is involved:
   - Email: Gmail compose with To, Subject and Body filled in
     (the mail app on phones).
   - WhatsApp: a wa.me chat with the message typed in.
   - LinkedIn: LinkedIn has no link that pre-fills a message, so the
     text is copied and the profile opens for the visitor to paste.

   Every trigger is a normal mailto: link, so without JS (or with
   a modifier-click) the visitor's mail app opens as before.
   Triggers: data-contact="picker" | "compose" | "whatsapp" | "linkedin";
   otherwise the nav "Get in Touch" opens the picker and other
   mailto links compose an email.
   ============================================================ */

import { isCoarsePointer, prefersReducedMotion } from './common.js';

const OWNER = {
  name: 'Mohit Gaikwad',
  firstName: 'Mohit',
  email: 'mohitgaikwad2804@gmail.com',
  whatsapp: '917709640685',
  whatsappLabel: '+91 77096 40685',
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
  whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.1-1.34A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.03.8.81-2.95-.2-.31a8.2 8.2 0 1 1 6.9 3.79Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.09-.39-.13-.55.12-.17.24-.64.8-.78.96-.14.17-.29.19-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.7-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3c-.22.25-.86.84-.86 2.04s.88 2.37 1 2.53c.13.17 1.73 2.64 4.2 3.7.58.25 1.04.4 1.4.52.59.18 1.12.16 1.54.1.47-.07 1.46-.6 1.66-1.18.21-.57.21-1.07.15-1.17-.06-.11-.23-.17-.47-.29Z"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.8v1.6h.06c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.77 2.5 4.77 5.76V21h-4v-5.2c0-1.24-.02-2.84-1.83-2.84-1.83 0-2.12 1.36-2.12 2.75V21h-4V9.75Z"/></svg>',
  github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.58 9.58 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>',
  medium: '<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="7" cy="12" rx="5.5" ry="5.8"/><ellipse cx="16.2" cy="12" rx="2.7" ry="5.4"/><ellipse cx="21.2" cy="12" rx="1" ry="4.9"/></svg>',
  resume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M12 11v6m-3-3 3 3 3-3"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 10 14"/><path d="m21 3-7 18-4-7-7-4 18-7Z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
};

/** How each channel addresses, labels and hands off the draft. */
const CHANNELS = {
  email: {
    label: 'Email',
    to: `${OWNER.name} <span>&lt;${OWNER.email}&gt;</span>`,
    subject: true,
    send: 'Send',
    intro: "Here's a draft to start from. Change anything you like, then send it from your Gmail.",
    desc: 'Sent from your own Gmail, so replies come back to you.',
  },
  whatsapp: {
    label: 'WhatsApp',
    to: `${OWNER.name} <span>WhatsApp ${OWNER.whatsappLabel}</span>`,
    subject: false,
    send: 'Open in WhatsApp',
    intro: "Here's a message to start from. Change anything you like, then send it from WhatsApp.",
    desc: 'Opens a chat with your message already typed.',
  },
  linkedin: {
    label: 'LinkedIn',
    to: `${OWNER.name} <span>on LinkedIn</span>`,
    subject: false,
    send: 'Copy and open LinkedIn',
    intro: "Here's a message to start from. LinkedIn can't fill it in for you, so I'll copy it and open my profile for you to paste.",
    desc: 'Copied for you to paste into a LinkedIn message.',
  },
};

const COMPOSE_TILES = [
  { id: 'email', name: 'Email', hint: 'Sent from Gmail' },
  { id: 'whatsapp', name: 'WhatsApp', hint: 'Opens a chat' },
  { id: 'linkedin', name: 'LinkedIn', hint: 'Copy and paste' },
];

const LINK_TILES = [
  { id: 'github', name: 'GitHub', hint: 'Code', href: OWNER.github },
  { id: 'medium', name: 'Medium', hint: 'Articles', href: OWNER.medium },
  { id: 'resume', name: 'Resume', hint: 'PDF', href: RESUME, download: true },
];

/**
 * Builds the dialog once, on first use.
 * @returns {HTMLDialogElement}
 */
function buildDialog() {
  const tileInner = (t) => `<span class="fx-tile__icon fx-tile__icon--${t.id}">${ICON[t.id]}</span>
      <span class="fx-tile__name">${t.name}</span><span class="fx-tile__hint">${t.hint}</span>`;
  const composeTiles = COMPOSE_TILES.map((t, i) => (
    `<li class="fx-tile-wrap" style="--i:${i}"><button type="button" class="fx-tile" data-channel="${t.id}">${tileInner(t)}</button></li>`
  )).join('');
  const linkTiles = LINK_TILES.map((t, i) => {
    const extra = t.download ? 'download' : 'target="_blank" rel="noopener noreferrer"';
    const tile = `<li class="fx-tile-wrap" style="--i:${i + 3}"><a class="fx-tile fx-tile--link" href="${t.href}" ${extra}>${tileInner(t)}</a></li>`;

    return tile;
  }).join('');

  const channels = Object.entries(CHANNELS).map(([key, c]) => (
    `<button type="button" class="fx-seg__btn" data-channel="${key}" aria-pressed="false">${ICON[key]}<span>${c.label}</span></button>`
  )).join('');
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
          <p class="fx-picker__label">Write to me</p>
          <ul class="fx-picker" role="list">${composeTiles}</ul>
          <p class="fx-picker__label">Or look around</p>
          <ul class="fx-picker" role="list">${linkTiles}</ul>
        </section>
        <section class="fx-contact__step" data-step="compose" hidden>
          <div class="fx-seg" role="group" aria-label="Send with">${channels}</div>
          <div class="fx-msg fx-msg--assistant fx-compose-intro">
            <span class="fx-msg__avatar" aria-hidden="true">M</span>
            <p class="fx-msg__text"></p>
          </div>
          <div class="fx-chips" role="group" aria-label="What is it about?">${topics}</div>
          <form class="fx-draft" novalidate>
            <div class="fx-draft__row"><span class="fx-draft__label">To</span>
              <span class="fx-draft__to"></span></div>
            <label class="fx-draft__row"><span class="fx-draft__label">From</span>
              <input name="name" type="text" autocomplete="name" placeholder="Your name" maxlength="80"></label>
            <label class="fx-draft__row fx-draft__row--subject"><span class="fx-draft__label">Subject</span>
              <input name="subject" type="text" maxlength="140"></label>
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
              <div class="fx-sent__meta"><span class="fx-sent__title"></span><span class="fx-sent__subject"></span></div>
            </div>
            <div class="fx-msg fx-msg--assistant">
              <span class="fx-msg__avatar" aria-hidden="true">M</span>
              <p class="fx-msg__text fx-sent__reply" aria-live="polite"></p>
            </div>
            <div class="fx-sent__actions">
              <a class="fx-link fx-sent__again" target="_blank" rel="noopener noreferrer"></a>
              <a class="fx-link fx-sent__mailto" data-contact="none">Other mail app</a>
              <button type="button" class="fx-link fx-sent__copy">Copy text</button>
              <button type="button" class="fx-link fx-sent__edit">Edit message</button>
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
 * @returns {(step: 'pick' | 'compose', channel?: string, opener?: HTMLElement) => void}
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
  const subjectRow = form.querySelector('.fx-draft__row--subject');
  const toEl = form.querySelector('.fx-draft__to');
  const sendBtn = form.querySelector('.fx-send');
  const sendLabel = form.querySelector('.fx-send__label');
  const hint = form.querySelector('.fx-draft__hint');
  const chipsWrap = dialog.querySelector('.fx-chips');
  const chips = [...dialog.querySelectorAll('.fx-chip')];
  const segButtons = [...dialog.querySelectorAll('.fx-seg__btn')];
  const intro = dialog.querySelector('.fx-compose-intro');
  const sent = dialog.querySelector('.fx-sent');
  const reply = dialog.querySelector('.fx-sent__reply');
  const againLink = dialog.querySelector('.fx-sent__again');
  const mailtoLink = dialog.querySelector('.fx-sent__mailto');

  let opener = null;
  let topic = 'role';
  let channel = 'email';
  let bodyEdited = false;
  let subjectEdited = false;
  let streamId = 0;

  /* ---- Draft text ---- */
  const draftBody = () => {
    const name = nameInput.value.trim();
    const main = TOPICS[topic].body;
    if (channel === 'email') {
      const sign = name ? `\n\nBest,\n${name}` : '\n\nBest,';

      return `Hi ${OWNER.firstName},\n\n${main}${sign}`;
    }

    // Chat messages: no sign-off, the name goes in the greeting.
    const text = `Hi ${OWNER.firstName}${name ? `, this is ${name}` : ''}.\n\n${main}`;

    return text;
  };

  const setWriting = (writing) => {
    form.classList.toggle('is-writing', writing);
    sendBtn.disabled = writing;
    sendLabel.textContent = writing ? 'Writing' : CHANNELS[channel].send;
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

  const selectChannel = (key) => {
    channel = key;
    const c = CHANNELS[key];
    segButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.channel === key)));
    toEl.innerHTML = c.to;
    subjectRow.hidden = !c.subject;
    intro.querySelector('.fx-msg__text').textContent = c.intro;
    desc.textContent = c.desc;
    hint.textContent = '';
    if (!form.classList.contains('is-writing')) sendLabel.textContent = c.send;
    if (!bodyEdited) bodyInput.value = draftBody();
  };

  chips.forEach((chip) => chip.addEventListener('click', () => selectTopic(chip.dataset.topic)));
  segButtons.forEach((b) => b.addEventListener('click', () => {
    const from = viewport.offsetHeight;
    selectChannel(b.dataset.channel);
    animateHeight(from);
  }));

  bodyInput.addEventListener('input', () => {
    bodyEdited = true;
    streamId += 1;
    setWriting(false);
  });
  subjectInput.addEventListener('input', () => { subjectEdited = true; });

  // Until the visitor edits the message, the greeting or sign-off follows the name field.
  nameInput.addEventListener('input', () => {
    if (bodyEdited || form.classList.contains('is-writing')) return;
    bodyInput.value = draftBody();
  });

  /* ---- Sending: hand the draft to the visitor's app ---- */
  const links = () => {
    const subject = subjectInput.value.trim() || TOPICS[topic].subject;
    const body = bodyInput.value.trim();
    const enc = encodeURIComponent;
    const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(OWNER.email)}&su=${enc(subject)}&body=${enc(body)}`;
    const mailto = `mailto:${OWNER.email}?subject=${enc(subject)}&body=${enc(body)}`;
    const whatsapp = `https://wa.me/${OWNER.whatsapp}?text=${enc(body)}`;
    const result = { gmail, mailto, whatsapp, subject, body };

    return result;
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (form.classList.contains('is-writing')) return;

    if (!bodyInput.value.trim()) {
      hint.textContent = 'Write a message first.';
      bodyInput.focus();
      return;
    }

    const { gmail, mailto, whatsapp, subject, body } = links();
    const name = nameInput.value.trim().split(/\s+/)[0];
    const thanks = name ? `Thanks, ${name}. ` : 'Thanks. ';
    mailtoLink.href = mailto;
    mailtoLink.hidden = channel !== 'email';

    // Every hand-off opens in this click, so popup blockers allow it.
    if (channel === 'email') {
      const phone = isCoarsePointer();
      if (phone) window.location.href = mailto;
      else window.open(gmail, '_blank', 'noopener');
      againLink.href = gmail;
      againLink.textContent = 'Open Gmail again';
      showSent('Draft opened in Gmail', subject,
        `${thanks}Your message is open in ${phone ? 'your mail app' : 'Gmail'} with everything filled in. Press Send there and it comes straight to my inbox.`);
      return;
    }

    if (channel === 'whatsapp') {
      window.open(whatsapp, '_blank', 'noopener');
      againLink.href = whatsapp;
      againLink.textContent = 'Open WhatsApp again';
      showSent('Chat opened in WhatsApp', OWNER.whatsappLabel,
        `${thanks}Your message is typed into a WhatsApp chat with me. Press send there and I'll reply on WhatsApp.`);
      return;
    }

    window.open(OWNER.linkedin, '_blank', 'noopener');
    const copied = await copyText(body);
    againLink.href = OWNER.linkedin;
    againLink.textContent = 'Open my LinkedIn again';
    showSent(copied ? 'Message copied' : 'LinkedIn opened', 'linkedin.com/in/mohit-gaikwad',
      copied
        ? `${thanks}Your message is on your clipboard and my LinkedIn profile is open. Press Message (or Connect, then Add a note) and paste it in.`
        : `${thanks}My LinkedIn profile is open. Your browser blocked copying, so use Copy text below, then paste it into a message.`);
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

  const setComposeParts = (showDraft) => {
    form.hidden = !showDraft;
    chipsWrap.hidden = !showDraft;
    intro.hidden = !showDraft;
    dialog.querySelector('.fx-seg').hidden = !showDraft;
    sent.hidden = showDraft;
  };

  function showSent(heading, detail, text) {
    const from = viewport.offsetHeight;
    setComposeParts(false);
    dialog.querySelector('.fx-sent__title').textContent = heading;
    dialog.querySelector('.fx-sent__subject').textContent = detail;
    animateHeight(from);
    typeReply(text);
    againLink.focus({ preventScroll: true });
  }

  dialog.querySelector('.fx-sent__edit').addEventListener('click', () => {
    const from = viewport.offsetHeight;
    setComposeParts(true);
    animateHeight(from);
    bodyInput.focus();
  });
  dialog.querySelector('.fx-sent__copy').addEventListener('click', async (event) => {
    const { subject, body } = links();
    const button = event.currentTarget;
    const text = channel === 'email' ? `To: ${OWNER.email}\nSubject: ${subject}\n\n${body}` : body;
    button.textContent = (await copyText(text)) ? 'Copied' : 'Copy failed';
    setTimeout(() => { button.textContent = 'Copy text'; }, 1800);
  });

  /* ---- Steps ---- */
  function animateHeight(from) {
    if (reduce) return;

    const to = viewport.offsetHeight;
    if (Math.abs(to - from) < 2) return;

    viewport.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 280, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
  }

  const showStep = (name, { animate = true, channel: key = channel } = {}) => {
    const from = viewport.offsetHeight;
    const forward = name === 'compose';
    Object.entries(steps).forEach(([k, el]) => { el.hidden = k !== name; });
    backBtn.hidden = name === 'pick';
    title.textContent = name === 'pick' ? 'Get in touch' : `Write to ${OWNER.firstName}`;
    desc.textContent = "Pick how you'd like to reach me.";

    if (name === 'compose') {
      setComposeParts(true);
      selectChannel(key);
      if (!bodyEdited) selectTopic(topic);
      setTimeout(() => (nameInput.value ? bodyInput : nameInput).focus({ preventScroll: true }), reduce ? 0 : 280);
    }

    if (animate && !reduce) {
      animateHeight(from);
      steps[name].animate(
        [{ opacity: 0, transform: `translateX(${forward ? 16 : -16}px)` }, { opacity: 1, transform: 'none' }],
        { duration: 260, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
      );
    }
  };

  dialog.querySelectorAll('button.fx-tile').forEach((tile) => tile.addEventListener('click', () => {
    showStep('compose', { channel: tile.dataset.channel });
  }));
  backBtn.addEventListener('click', () => {
    showStep('pick');
    dialog.querySelector(`button.fx-tile[data-channel="${channel}"]`).focus();
  });

  // GitHub, Medium and the resume finish the job: the link opens and the popup closes.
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

  const open = (step, key, from) => {
    opener = from || document.activeElement;
    showStep(step, { animate: false, channel: key || channel });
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
    if (step === 'picker') open('pick', null, link);
    else open('compose', step === 'compose' ? 'email' : step, link);
  });
}

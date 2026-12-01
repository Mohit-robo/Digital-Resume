/* ============================================================
   Project videos as a clip card, after the KokonutUI Clip
   Trimmer without its trim handles: a rounded frame, a poster
   with a play button and a label pill, a filmstrip under it and
   a caption row.

   The videos are Google Drive embeds, which a page cannot read
   frames from or control. So the poster and filmstrip come from
   Drive's thumbnail of the file (the strip pans across it, the
   way the original demo pans a still), and Play swaps in the
   Drive player. Without JS the plain iframe stays.
   Markup: <div class="project-card__video"><iframe src=".../file/d/ID/preview" title="..."></iframe></div>
   ============================================================ */

const FRAMES = 10;

const PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5Z" fill="currentColor"/></svg>';

/**
 * Pulls the Drive file id out of an embed URL.
 * @param {string} src
 * @returns {string | null}
 */
function driveId(src) {
  const match = src.match(/\/file\/d\/([^/]+)/);
  const id = match ? match[1] : null;

  return id;
}

/**
 * Turns one Drive embed into a clip card.
 * @param {HTMLElement} wrap
 */
function createClip(wrap) {
  const iframe = wrap.querySelector('iframe');
  if (!iframe) return;

  const id = driveId(iframe.src);
  if (!id) return;

  const card = wrap.closest('.project-card');
  const title = iframe.title || card?.querySelector('.project-card__title')?.textContent.trim() || 'Project video';
  const label = /coming soon/i.test(title) ? 'Teaser' : 'Demo';
  const poster = `https://drive.google.com/thumbnail?id=${id}&sz=w1600`;
  const frames = Array.from({ length: FRAMES }, (_, i) => {
    const x = Math.round((i / (FRAMES - 1)) * 100);
    const frame = `<span class="clip__frame"><img src="${poster}" alt="" loading="lazy" style="object-position:${x}% 50%"></span>`;

    return frame;
  }).join('');

  const src = iframe.src;
  wrap.classList.add('is-clip');
  wrap.innerHTML = `
    <div class="clip">
      <div class="clip__screen">
        <img class="clip__poster" src="${poster}" alt="" loading="lazy">
        <span class="clip__pill">${label}</span>
        <button type="button" class="clip__play" aria-label="Play: ${title.replace(/"/g, '&quot;')}">${PLAY}</button>
      </div>
      <div class="clip__strip" aria-hidden="true">${frames}<span class="clip__head"></span></div>
      <div class="clip__foot">
        <span class="clip__title">${title}</span>
        <a class="clip__open" href="${src.replace('/preview', '/view')}" target="_blank" rel="noopener noreferrer">Open in Drive</a>
      </div>
    </div>`;

  // A thumbnail Drive will not serve (private file, blocked network) falls back to a plain dark frame.
  wrap.querySelectorAll('img').forEach((img) => img.addEventListener('error', () => wrap.classList.add('no-poster'), { once: true }));

  const screen = wrap.querySelector('.clip__screen');
  const play = wrap.querySelector('.clip__play');
  play.addEventListener('click', () => {
    const player = document.createElement('iframe');
    player.src = src;
    player.title = title;
    player.allow = 'autoplay; fullscreen';
    player.allowFullscreen = true;
    screen.replaceChildren(player);
    wrap.classList.add('is-playing');
    player.focus();
  });
}

/**
 * Starts every project video on the page.
 * @param {ParentNode} [root]
 */
export function initClips(root = document) {
  root.querySelectorAll('.project-card__video').forEach((wrap) => createClip(wrap));
}

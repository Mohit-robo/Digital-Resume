/* ============================================================
   Site contents panel on the left of every page. Lists each
   page with its sections, opens the current page's group and
   marks the section in view. Wide screens keep it docked; on
   narrower ones a "Contents" button opens it as a drawer.
   The top navigation still works without JS.
   ============================================================ */

const PAGES = [
  {
    href: 'index.html',
    name: 'Home',
    sections: [
      ['about', 'About me'],
      ['timeline', 'Professional timeline'],
      ['projects', 'Projects'],
      ['ball-knowledge', 'Ball Knowledge'],
      ['contact', 'Get in touch'],
    ],
  },
  {
    href: 'expertise.html',
    name: 'Expertise',
    sections: [
      ['platforms', 'Platforms'],
      ['skills', 'Skills and tools'],
      ['progression', 'Progression'],
    ],
  },
  {
    href: 'case-studies.html',
    name: 'Case studies',
    sections: [
      ['sentinel', 'Sentinel traffic platform'],
      ['bottle', 'Bottle inspection'],
      ['reid', 'Drive-thru ReID'],
      ['watch', 'Wrist-watch inspection'],
      ['vlm', 'VLM/LLM serving'],
    ],
  },
];

const ICON_LIST = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 5h12M4 10h12M4 15h8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

/**
 * Finds which page of PAGES is open.
 * @returns {string}
 */
function currentHref() {
  const file = location.pathname.split('/').pop() || 'index.html';
  const href = PAGES.some((p) => p.href === file) ? file : 'index.html';

  return href;
}

/**
 * Builds the panel and wires up the active-section marker.
 */
export function initToc() {
  if (document.querySelector('.site-toc')) return;

  const here = currentHref();
  const groups = PAGES.map((page) => {
    const isHere = page.href === here;
    const links = page.sections.map(([id, label]) => {
      const href = isHere ? `#${id}` : `${page.href}#${id}`;
      const link = `<li><a class="site-toc__link" href="${href}" data-id="${isHere ? id : ''}">${label}</a></li>`;

      return link;
    }).join('');
    const group = `
      <li class="site-toc__group${isHere ? ' is-here' : ''}">
        <a class="site-toc__page" href="${page.href}"${isHere ? ' aria-current="page"' : ''}>${page.name}</a>
        <ul class="site-toc__links" role="list">${links}</ul>
      </li>`;

    return group;
  }).join('');

  const panel = document.createElement('nav');
  panel.className = 'site-toc';
  panel.id = 'site-toc';
  panel.setAttribute('aria-label', 'Contents');
  panel.innerHTML = `<p class="site-toc__title">Contents</p><ul class="site-toc__pages" role="list">${groups}</ul>`;

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'site-toc__toggle';
  toggle.setAttribute('aria-controls', 'site-toc');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML = `${ICON_LIST}<span>Contents</span>`;

  const scrim = document.createElement('div');
  scrim.className = 'site-toc__scrim';

  document.body.append(panel, scrim, toggle);
  document.documentElement.classList.add('has-toc');

  const setOpen = (open) => {
    document.documentElement.classList.toggle('toc-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open) panel.querySelector('.site-toc__group.is-here .site-toc__link, .site-toc__page')?.focus({ preventScroll: true });
  };
  toggle.addEventListener('click', () => setOpen(!document.documentElement.classList.contains('toc-open')));
  scrim.addEventListener('click', () => setOpen(false));
  panel.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.documentElement.classList.contains('toc-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  // Mark the section in view.
  const links = [...panel.querySelectorAll('.site-toc__link[data-id]:not([data-id=""])')];
  const targets = links.map((a) => document.getElementById(a.dataset.id)).filter(Boolean);
  if (!targets.length || !('IntersectionObserver' in window)) return;

  const visible = new Set();
  const mark = () => {
    const top = [...targets].reverse().find((t) => visible.has(t)); // the innermost, e.g. Ball Knowledge inside Projects
    links.forEach((a) => a.classList.toggle('is-active', Boolean(top) && a.dataset.id === top.id));
  };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
    mark();
  }, { rootMargin: '-30% 0px -55% 0px' });
  targets.forEach((t) => observer.observe(t));
}

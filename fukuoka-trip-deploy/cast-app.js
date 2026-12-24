/* BUILD: v15.11-image-scroll-restore-repack-20260815 */
const CAST_UI = {
  aoi: {
    index:'01', accent:'#ff5c7a',
    heroImage:'https://pbs.twimg.com/media/HKNlOafbwAE9luy?format=jpg&name=large',
    focus:'50% 28%', zoom:1.28,
    tagline:'花海咲季 役 / PROFILE・CAREER・PHOTO ARCHIVE'
  },
  nao: {
    index:'02', accent:'#4f7cff',
    heroImage:'https://pbs.twimg.com/media/HKIaMJWbwAA7Uo0.jpg',
    focus:'50% 33%', zoom:1,
    tagline:'月村手毬 役 / PROFILE・CAREER・PHOTO ARCHIVE'
  },
  hikaru: {
    index:'03', accent:'#f3c51d',
    heroImage:'https://pbs.twimg.com/media/HKNtloVbcAAuM5p.jpg',
    focus:'50% 33%', zoom:1,
    tagline:'藤田ことね 役 / PROFILE・CAREER・PHOTO ARCHIVE'
  },
  reina: {
    index:'04', accent:'#28bfe8',
    heroImage:'https://pbs.twimg.com/media/HKIebpqagAAz-w0.jpg',
    focus:'50% 22%', zoom:1.58,
    tagline:'篠澤広 役 / PROFILE・CAREER・PHOTO ARCHIVE'
  },
  yukari: {
    index:'05', accent:'#a96cf4',
    heroImage:'https://pbs.twimg.com/media/HKNkwrQacAE1OYv.jpg:large',
    focus:'50% 34%', zoom:1,
    tagline:'雨夜燕 役 / PROFILE・CAREER・PHOTO ARCHIVE'
  }
};

let activeCastKey = 'aoi';
let sectionObserver = null;
let castImageScrollPosition = null;

function restoreCastImageScrollPosition() {
  const position = castImageScrollPosition;
  castImageScrollPosition = null;
  if (!position) return;

  const root = document.documentElement;
  const previousBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';

  const restore = () => window.scrollTo(position.x, position.y);
  restore();
  requestAnimationFrame(() => {
    restore();
    requestAnimationFrame(() => {
      restore();
      if (previousBehavior) root.style.scrollBehavior = previousBehavior;
      else root.style.removeProperty('scroll-behavior');
    });
  });
}

function parseCastName(raw='') {
  const m = raw.match(/^(.+?)\s*\((.+?)\)\s*$/);
  return m ? { ja:m[1].trim(), en:m[2].trim().toUpperCase() } : { ja:raw, en:'' };
}

function getHeroPhoto(key, data) {
  const ui = CAST_UI[key] || CAST_UI.aoi;
  return ui.heroImage || (data.gallery && data.gallery[0]) || data.icon;
}

function applyCastTheme(key, data) {
  const ui = CAST_UI[key] || CAST_UI.aoi;
  document.documentElement.style.setProperty('--cast', ui.accent);
  document.documentElement.style.setProperty('--cast-soft', `color-mix(in srgb, ${ui.accent} 13%, #fff)`);
  document.documentElement.style.setProperty('--cast-glow', `color-mix(in srgb, ${ui.accent} 35%, transparent)`);
  document.body.dataset.cast = key;
  document.documentElement.style.setProperty('--hero-focus', ui.focus || '50% 28%');
  document.documentElement.style.setProperty('--hero-zoom', String(ui.zoom || 1));

  Object.entries(CAST_UI).forEach(([castKey, meta]) => {
    const btn = document.getElementById(`btn-${castKey}`);
    if (btn) btn.style.setProperty('--btn-accent', meta.accent);
  });

  const heroPhoto = getHeroPhoto(key, data);
  document.documentElement.style.setProperty('--cast-hero-photo', `url("${heroPhoto}")`);
}

function initSelectorImages() {
  Object.entries(castData).forEach(([key, data]) => {
    const img = document.getElementById(`select-img-${key}`);
    const ui = CAST_UI[key] || CAST_UI.aoi;
    if (img) {
      img.src = ui.heroImage || data.icon;
      img.style.setProperty('--selector-focus', ui.focus || '50% 28%');
      img.style.setProperty('--selector-zoom', String(ui.zoom || 1));
    }
  });
}

function centerSelectedCastButton(btn, behavior='smooth') {
  if (!btn || !window.matchMedia('(max-width:820px)').matches) return;
  const rail = document.getElementById('castButtons');
  if (!rail) return;
  requestAnimationFrame(() => {
    const left = btn.offsetLeft - (rail.clientWidth - btn.offsetWidth) / 2;
    rail.scrollTo({ left:Math.max(0,left), behavior });
  });
  setTimeout(() => {
    const left = btn.offsetLeft - (rail.clientWidth - btn.offsetWidth) / 2;
    rail.scrollTo({ left:Math.max(0,left), behavior:'smooth' });
  }, 260);
}

function renderBio(html) {
  const host = document.getElementById('cast-bio');
  if (!host) return;
  const temp = document.createElement('div');
  temp.innerHTML = html || '';
  const blocks = [];
  let current = null;
  [...temp.children].forEach(node => {
    if (node.tagName === 'H3') {
      current = document.createElement('section');
      current.className = 'bio-section';
      current.appendChild(node.cloneNode(true));
      blocks.push(current);
    } else if (current) {
      current.appendChild(node.cloneNode(true));
    }
  });
  if (!blocks.length) {
    host.innerHTML = html || '';
  } else {
    host.replaceChildren(...blocks);
  }
}

function renderGallery(data, name) {
  const gallery = Array.isArray(data.gallery) ? data.gallery : [];
  const galleryContainer = document.getElementById('cast-gallery');
  const strip = document.getElementById('galleryIntroStrip');
  const count = String(gallery.length).padStart(2,'0');
  const countEl = document.getElementById('gallery-count');
  const heroCount = document.getElementById('hero-photo-count');
  if (countEl) countEl.textContent = count;
  if (heroCount) heroCount.textContent = count;
  const galleryTitle = document.getElementById('gallery-heading-title');
  if (galleryTitle) galleryTitle.textContent = `${name} フォトアーカイブ`;

  const highlightUrls = gallery.slice(0,3);
  if (strip) {
    strip.innerHTML = highlightUrls.map((url,i) => `
      <button type="button" class="gallery-strip-item" onclick="openModal('${url}')">
        <img src="${url}" alt="${name} 写真 ${i+1}" loading="lazy">
        <span class="gallery-strip-label">${i === 0 ? 'FEATURED SHOT' : `PICK ${String(i+1).padStart(2,'0')}`}</span>
      </button>
    `).join('');
  }

  if (galleryContainer) {
    // The first three photos are already featured above. Do not repeat them in the archive grid.
    const archiveUrls = gallery.slice(highlightUrls.length);
    galleryContainer.innerHTML = archiveUrls.length ? archiveUrls.map((url,i) => `
      <button type="button" class="pinterest-item" onclick="openModal('${url}')" aria-label="${name}の写真${i + highlightUrls.length + 1}を拡大">
        <img src="${url}" alt="${name} 写真 ${i + highlightUrls.length + 1}" loading="lazy">
      </button>
    `).join('') : '<div class="gallery-archive-empty">FEATURED SHOTS に全写真を表示しています。</div>';
  }
}

function renderLinks(data) {
  const host = document.getElementById('cast-links');
  if (!host) return;
  host.innerHTML = (data.links || []).map(link => `
    <a href="${link.url}" target="_blank" rel="noopener noreferrer" class="link-item">
      <span><span class="link-sub">${link.sub}</span><span class="link-name">${link.name}</span></span>
      <span class="icon">↗</span>
    </a>
  `).join('');
}

function renderProfile(data) {
  // Basic specs are already shown in the hero. Keep the profile section for non-duplicate bio content only.
}

function renderHero(key, data) {
  const ui = CAST_UI[key] || CAST_UI.aoi;
  const names = parseCastName(data.name);
  const heroPhoto = getHeroPhoto(key, data);
  const nameEl = document.getElementById('cast-name');
  const enEl = document.getElementById('cast-name-en');
  const roleEl = document.getElementById('cast-role');
  const taglineEl = document.getElementById('cast-tagline');
  const numberEl = document.getElementById('cast-file-number');
  const heroPhotoEl = document.getElementById('cast-hero-photo');
  const backdropEl = document.getElementById('cast-hero-backdrop');
  const iconEl = document.getElementById('cast-icon');
  const modalName = document.getElementById('modalCastName');

  if (nameEl) nameEl.textContent = names.ja;
  if (enEl) enEl.textContent = names.en;
  if (roleEl) roleEl.textContent = `${data.role} / ${data.agency}`;
  if (taglineEl) taglineEl.textContent = ui.tagline;
  if (numberEl) numberEl.textContent = `CAST FILE ${ui.index}`;
  if (heroPhotoEl) { heroPhotoEl.src = heroPhoto; heroPhotoEl.alt = `${names.ja} メイン写真`; }
  if (backdropEl) backdropEl.src = heroPhoto;
  if (iconEl) { iconEl.src = data.icon; iconEl.alt = names.ja; }
  if (modalName) modalName.textContent = names.ja;

  const specs = document.getElementById('hero-specs');
  if (specs) {
    specs.innerHTML = `
      <div class="hero-spec"><small>BIRTHDAY</small><b>${data.birthday}</b></div>
      <div class="hero-spec"><small>FROM</small><b>${data.origin}</b></div>
      <div class="hero-spec"><small>ROLE</small><b>${data.role.replace(' 役','')}</b></div>
    `;
  }
  const timelineName = document.getElementById('timeline-member-name');
  if (timelineName) timelineName.textContent = names.ja;
}

function updateVideoState(key, data) {
  if (typeof renderVideoGallery === 'function') renderVideoGallery(key);
  const hasVideo = !!(data.videoGallery && Array.isArray(data.videoGallery.items) && data.videoGallery.items.length);
  const section = document.getElementById('video-section');
  const empty = document.getElementById('cast-video-empty');
  const navButton = document.getElementById('videoNavButton');
  const nav = document.getElementById('castSectionNav');
  if (section) section.hidden = !hasVideo;
  if (empty) empty.style.display = hasVideo ? 'none' : 'grid';
  if (navButton) navButton.hidden = !hasVideo;
  if (nav && !window.matchMedia('(max-width:820px)').matches) {
    nav.style.gridTemplateColumns = hasVideo ? 'repeat(5,1fr)' : 'repeat(4,1fr)';
  } else if (nav) {
    nav.style.gridTemplateColumns = '';
  }
}

function applyCastContent(key) {
  const data = castData[key];
  if (!data) return;
  const names = parseCastName(data.name);
  applyCastTheme(key, data);
  renderHero(key, data);
  renderProfile(data);
  renderBio(data.bioHtml);
  renderLinks(data);
  renderGallery(data, names.ja);
  if (typeof renderTimeline === 'function') renderTimeline(key);
  updateVideoState(key, data);

  document.querySelectorAll('.cast-select-btn').forEach(btn => {
    const active = btn.dataset.key === key;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  centerSelectedCastButton(document.getElementById(`btn-${key}`), activeCastKey === key ? 'auto' : 'smooth');
}

function switchCast(key, options={}) {
  if (!castData[key]) return;
  activeCastKey = key;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const run = () => applyCastContent(key);
  if (!options.initial && !reduced && document.startViewTransition) {
    document.startViewTransition(run);
  } else {
    run();
  }

  const url = new URL(window.location.href);
  url.searchParams.set('cast', key);
  history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
}

function openModal(url) {
  const modal = document.getElementById('imageModal');
  const img = document.getElementById('modalImg');
  if (!modal || !img) return;
  const isOpening = !modal.classList.contains('active');
  if (isOpening) {
    castImageScrollPosition = {
      x: window.scrollX || window.pageXOffset || 0,
      y: window.scrollY || window.pageYOffset || 0
    };
    window.FukuokaUX?.lockPageScroll?.();
  }
  img.src = url;
  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
}
function closeModal() {
  const modal = document.getElementById('imageModal');
  if (!modal?.classList.contains('active')) return;
  modal.classList.remove('active');
  modal.setAttribute('aria-hidden', 'true');
  window.FukuokaUX?.unlockPageScroll?.();
  restoreCastImageScrollPosition();
}

function bindSectionNavigation() {
  const buttons = [...document.querySelectorAll('[data-scroll-target]')];
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.scrollTarget);
      if (target && !target.hidden) target.scrollIntoView({ behavior:'smooth', block:'start' });
    });
  });

  if (sectionObserver) sectionObserver.disconnect();
  const navButtons = [...document.querySelectorAll('#castSectionNav [data-scroll-target]')];
  sectionObserver = new IntersectionObserver(entries => {
    const visible = entries.filter(e => e.isIntersecting).sort((a,b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    navButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.scrollTarget === visible.target.id));
  }, { rootMargin:'-22% 0px -58% 0px', threshold:[0,.15,.35,.6] });
  document.querySelectorAll('.content-section').forEach(section => sectionObserver.observe(section));
}

function setRelationUrls(user) {
  ['relationsLink','relationsLinkBottom'].forEach(id => {
    const link = document.getElementById(id);
    if (!link) return;
    link.href = user ? `cast-relations.html?user=${encodeURIComponent(user)}` : 'cast-relations.html';
  });
}

window.addEventListener('resize', () => {
  const btn = document.getElementById(`btn-${activeCastKey}`);
  if (btn && window.matchMedia('(max-width:820px)').matches) centerSelectedCastButton(btn, 'auto');
  updateVideoState(activeCastKey, castData[activeCastKey]);
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

document.addEventListener('DOMContentLoaded', () => {
  initSelectorImages();
  bindSectionNavigation();
  const params = new URLSearchParams(window.location.search);
  const castParam = params.get('cast') || 'aoi';
  const initialKey = castData[castParam] ? castParam : 'aoi';
  const user = params.get('user');
  const from = params.get('from');
  setRelationUrls(user);
  switchCast(initialKey, { initial:true });

  // selector / relation 経由ではカードドローを挟まない。
  const shouldShowOshiPopup = from !== 'selector' && from !== 'relations';
  if (shouldShowOshiPopup && typeof initOshiPopup === 'function') initOshiPopup(initialKey);
});

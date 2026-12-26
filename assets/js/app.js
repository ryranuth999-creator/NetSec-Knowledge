/* ==========================================================================
   NetSec Knowledge — Shared App Shell, Navigation, Search, Copy & Lightbox
   ========================================================================== */

(function () {
  'use strict';

  const { SITE_CONFIG, CATEGORIES, resolvePath, getArticleUrl } = window.NETSEC;
  const { getLang, setLang, t, getLocalized, applyStaticTranslations } = window.NETSEC_I18N;
  const { escapeHtml } = window.NETSEC_MD;

  const ICONS = {
    logo: `<svg class="brand-mark" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="nsg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stop-color="#22d3ee"/><stop offset="1" stop-color="#3b82f6"/>
        </linearGradient>
      </defs>
      <path d="M20 2.5L35 11v18L20 37.5 5 29V11L20 2.5z" fill="#0b1630" stroke="url(#nsg)" stroke-width="2.2"/>
      <path d="M20 10l8.5 4.8v9.6L20 29.2l-8.5-4.8v-9.6L20 10z" stroke="#22d3ee" stroke-opacity="0.45" stroke-width="1.4"/>
      <circle cx="20" cy="10" r="2.2" fill="#22d3ee"/>
      <circle cx="28.5" cy="14.8" r="2.2" fill="#3b82f6"/>
      <circle cx="28.5" cy="24.4" r="2.2" fill="#22d3ee"/>
      <circle cx="20" cy="29.2" r="2.2" fill="#3b82f6"/>
      <circle cx="11.5" cy="24.4" r="2.2" fill="#22d3ee"/>
      <circle cx="11.5" cy="14.8" r="2.2" fill="#3b82f6"/>
      <path d="M20 15.5l4.2 2v3.6c0 2.8-1.8 4.8-4.2 5.6-2.4-.8-4.2-2.8-4.2-5.6v-3.6l4.2-2z" fill="url(#nsg)" fill-opacity="0.25" stroke="url(#nsg)" stroke-width="1.6"/>
    </svg>`,
    network: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-3a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    radar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6-4"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>`,
    terminal: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`,
    wrench: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
    menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
    copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
    chevronDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`,
    arrowUp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>`,
    zoom: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>`,
    mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`
  };

  const NAV_ITEMS = [
    { key: 'home', labelKey: 'nav.home', href: 'index.html' },
    { key: 'categories', labelKey: 'nav.categories', href: 'categories/index.html' },
    { key: 'articles', labelKey: 'nav.articles', href: 'articles/index.html' },
    { key: 'labs', labelKey: 'nav.labs', href: 'labs/index.html' },
    { key: 'tools', labelKey: 'nav.tools', href: 'tools/index.html' },
    { key: 'about', labelKey: 'nav.about', href: 'about/index.html' },
    { key: 'contact', labelKey: 'nav.contact', href: 'contact/index.html' }
  ];

  /* Cached Categories Loader (merges live categories from PHP Backend API) */
  let categoriesPromise = null;
  function loadCategories() {
    if (categoriesPromise) return categoriesPromise;
    if (!window.NETSEC_API || !window.NETSEC_API.isApiEnabled()) {
      categoriesPromise = Promise.resolve(CATEGORIES);
      return categoriesPromise;
    }

    categoriesPromise = window.NETSEC_API.fetchCategories('en')
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        let added = false;
        list.forEach((item) => {
          if (!item || !item.slug) return;
          const mappedId = item.slug === 'cybersecurity' ? 'general-security' : item.slug;
          const existing = CATEGORIES.find((c) => c.id === mappedId);
          if (existing) {
            if (item.name_en) existing.name.en = item.name_en;
            if (item.name_km) existing.name.km = item.name_km;
            return;
          }
          CATEGORIES.push({
            id: mappedId,
            icon: 'shield',
            image: 'assets/images/cover-security.jpg',
            name: {
              en: item.name_en || item.slug,
              km: item.name_km || item.name_en || item.slug,
            },
            desc: {
              en: 'Technical lessons and practical guides for ' + (item.name_en || item.slug) + '.',
              km: 'មេរៀនបច្ចេកទេស និងការអនុវត្តសម្រាប់ ' + (item.name_km || item.name_en || item.slug) + '។',
            },
            subcategories: [
              {
                id: mappedId,
                name: {
                  en: item.name_en || item.slug,
                  km: item.name_km || item.name_en || item.slug,
                },
                desc: {
                  en: 'Published lessons in ' + (item.name_en || item.slug) + '.',
                  km: 'មេរៀនដែលបានបោះពុម្ពក្នុង ' + (item.name_km || item.name_en || item.slug) + '។',
                },
              },
            ],
          });
          added = true;
        });

        if (added) {
          renderCategoryNav();
          renderFooter();
          if (cachedVisitorStats) renderVisitorStats(cachedVisitorStats);
          document.dispatchEvent(new CustomEvent('netsec:categoriesloaded'));
        }
        return CATEGORIES;
      })
      .catch(() => CATEGORIES);

    return categoriesPromise;
  }

  /* Cached Articles Loader (merges static Markdown + live PHP Backend API) */
  let articlesPromise = null;
  function loadArticles() {
    if (window.__NETSEC_ARTICLES__) return Promise.resolve(window.__NETSEC_ARTICLES__);
    if (articlesPromise) return articlesPromise;

    const staticFetch = fetch(resolvePath('content/articles.json'))
      .then((res) => (res.ok ? res.json() : { articles: [] }))
      .then((data) => (Array.isArray(data.articles) ? data.articles : []))
      .catch(() => []);

    const apiFetch =
      window.NETSEC_API && window.NETSEC_API.isApiEnabled()
        ? window.NETSEC_API.fetchLessons({ lang: getLang(), limit: 50 })
            .then((res) => (Array.isArray(res.data) ? res.data.map(window.NETSEC_API.normalizeApiLesson) : []))
            .catch(() => [])
        : Promise.resolve([]);

    articlesPromise = Promise.all([apiFetch, staticFetch]).then(([apiList, staticList]) => {
      const seen = new Set();
      const merged = [];
      apiList.concat(staticList).forEach((item) => {
        if (item && item.slug && !seen.has(item.slug)) {
          seen.add(item.slug);
          merged.push(item);
        }
      });
      window.__NETSEC_ARTICLES__ = merged;
      return merged;
    });
    return articlesPromise;
  }

  function findCategory(catId) {
    return CATEGORIES.find((c) => c.id === catId) || null;
  }

  function findSubcategoryName(catId, subId) {
    const cat = findCategory(catId);
    if (!cat) return subId || '';
    const sub = cat.subcategories.find((s) => s.id === subId);
    return sub ? getLocalized(sub.name) : subId || '';
  }

  function formatDate(iso) {
    if (!iso) return '';
    try {
      const d = new Date(iso + 'T00:00:00');
      const locale = getLang() === 'km' ? 'km-KH' : 'en-US';
      return d.toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (_) {
      return iso;
    }
  }

  function createArticleCard(article) {
    const cat = findCategory(article.category);
    const catName = cat ? getLocalized(cat.name) : article.category;
    const title = getLocalized(article.title);
    const desc = getLocalized(article.description);
    const url = getArticleUrl(article);
    const imgSrc = resolvePath(article.image || (cat ? cat.image : 'assets/images/cover-networking.svg'));
    const diff = (article.difficulty || 'beginner').toLowerCase();
    const diffLabel = t('common.' + diff, diff);

    return `<article class="card card-interactive article-card">
      <a class="article-card-media" href="${escapeHtml(url)}">
        <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(title)}" loading="lazy">
        <div class="article-card-media-badges">
          <span class="badge badge-cyan">${escapeHtml(catName.split(' (')[0])}</span>
          <span class="badge badge-${escapeHtml(diff)}">${escapeHtml(diffLabel)}</span>
        </div>
      </a>
      <div class="article-card-body">
        <h3 class="article-card-title"><a href="${escapeHtml(url)}">${escapeHtml(title)}</a></h3>
        <p class="article-card-desc">${escapeHtml(desc)}</p>
        <div class="article-card-meta">
          <span class="article-card-meta-group">${ICONS.calendar}<span>${escapeHtml(formatDate(article.date))}</span></span>
          <span class="article-card-meta-group">${ICONS.clock}<span>${escapeHtml(String(article.readingTime || 6))} ${escapeHtml(t('common.minRead'))}</span></span>
        </div>
      </div>
    </article>`;
  }

  /* Toast Notification */
  let toastTimer = null;
  function showToast(message) {
    let el = document.getElementById('netsec-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'netsec-toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.innerHTML = `${ICONS.check}<span>${escapeHtml(message)}</span>`;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
  }

  /* Clipboard helper with fallback */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch (_) {
      /* ignore */
    }
    document.body.removeChild(ta);
  }

  /* Render Header + Mobile Drawer */
  function renderHeader() {
    const activePage = document.body.dataset.page || '';
    const lang = getLang();
    const headerHost = document.getElementById('site-header');
    if (!headerHost) return;

    const navHtml = NAV_ITEMS.map((item) => {
      const isActive = activePage === item.key || (activePage === 'article' && item.key === 'articles');
      return `<a class="nav-link${isActive ? ' active' : ''}" href="${escapeHtml(resolvePath(item.href))}"${isActive ? ' aria-current="page"' : ''} data-i18n="${item.labelKey}">${escapeHtml(t(item.labelKey))}</a>`;
    }).join('');

    headerHost.className = 'site-header';
    headerHost.innerHTML = `
      <div class="container header-inner">
        <a class="brand" href="${escapeHtml(resolvePath('index.html'))}" aria-label="${escapeHtml(SITE_CONFIG.name)} Home">
          ${ICONS.logo}
          <span class="brand-text">NetSec <span>Knowledge</span></span>
        </a>

        <nav class="primary-nav" aria-label="Primary Navigation">
          ${navHtml}
        </nav>

        <div class="header-actions">
          <button type="button" class="icon-btn" id="open-search-btn" aria-label="${escapeHtml(t('nav.search'))}">
            <span class="search-shortcut-label">${ICONS.search}<span class="search-shortcut-text" data-i18n="nav.search">${escapeHtml(t('nav.search'))}</span><kbd>/</kbd></span>
          </button>

          <div class="lang-switch" role="group" aria-label="Language switcher">
            <button type="button" class="lang-btn${lang === 'en' ? ' active' : ''}" data-lang="en" aria-pressed="${lang === 'en'}">EN</button>
            <button type="button" class="lang-btn${lang === 'km' ? ' active' : ''}" data-lang="km" aria-pressed="${lang === 'km'}">ខ្មែរ</button>
          </div>

          <button type="button" class="mobile-menu-btn" id="mobile-menu-toggle" aria-expanded="false" aria-controls="mobile-drawer" aria-label="Toggle Menu">
            ${ICONS.menu}
          </button>
        </div>
      </div>
    `;

    // Ensure mobile drawer exists right after header
    let drawer = document.getElementById('mobile-drawer');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'mobile-drawer';
      drawer.className = 'mobile-drawer';
      headerHost.insertAdjacentElement('afterend', drawer);
    }
    drawer.innerHTML = `<nav aria-label="Mobile Navigation"><ul class="mobile-nav-list">${NAV_ITEMS.map((item) => {
      const isActive = activePage === item.key || (activePage === 'article' && item.key === 'articles');
      return `<li><a class="nav-link${isActive ? ' active' : ''}" href="${escapeHtml(resolvePath(item.href))}" data-i18n="${item.labelKey}">${escapeHtml(t(item.labelKey))}</a></li>`;
    }).join('')}</ul></nav>`;

    const toggleBtn = document.getElementById('mobile-menu-toggle');
    toggleBtn.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      toggleBtn.innerHTML = isOpen ? ICONS.close : ICONS.menu;
    });

    headerHost.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => setLang(btn.getAttribute('data-lang')));
    });

    document.getElementById('open-search-btn').addEventListener('click', openSearchModal);
    renderCategoryNav();
  }

  /* Category navigation strip (Networking / Network Security / General Security / Labs ...) */
  const CATEGORY_LINKS = {
    'practical-labs': 'labs/index.html',
    'tools-resources': 'tools/index.html'
  };

  function renderCategoryNav() {
    const headerHost = document.getElementById('site-header');
    if (!headerHost) return;
    let nav = document.getElementById('category-nav');
    if (!nav) {
      nav = document.createElement('nav');
      nav.id = 'category-nav';
      nav.className = 'category-nav';
      nav.setAttribute('aria-label', 'Categories');
      const drawer = document.getElementById('mobile-drawer');
      (drawer || headerHost).insertAdjacentElement('afterend', nav);
    }
    const params = new URLSearchParams(window.location.search);
    const page = document.body.dataset.page || '';
    const activeCat = document.body.dataset.category || (page === 'articles' ? params.get('category') : '') || (page === 'labs' ? 'practical-labs' : '') || (page === 'tools' ? 'tools-resources' : '');
    nav.innerHTML = `<div class="container category-nav-inner">
      <span class="category-nav-label" data-i18n="nav.browse">${escapeHtml(t('nav.browse'))}</span>
      ${CATEGORIES.map((c) => {
        const href = CATEGORY_LINKS[c.id] || ('articles/index.html?category=' + c.id);
        const isActive = activeCat === c.id;
        return `<a class="category-nav-link${isActive ? ' active' : ''}" href="${escapeHtml(resolvePath(href))}"${isActive ? ' aria-current="true"' : ''}>${ICONS[c.icon] || ''}<span>${escapeHtml(getLocalized(c.name).split(' (')[0])}</span></a>`;
      }).join('')}
    </div>`;
  }

  /* Breadcrumbs inside the dark page hero banners */
  function renderPageBreadcrumbs() {
    const page = document.body.dataset.page || '';
    const hero = document.querySelector('.page-hero .container');
    if (!hero || page === 'home' || hero.querySelector('.breadcrumbs')) return;
    const item = NAV_ITEMS.find((n) => n.key === page);
    if (!item) return;
    const bc = document.createElement('nav');
    bc.className = 'breadcrumbs';
    bc.setAttribute('aria-label', 'Breadcrumb');
    bc.innerHTML = `<a href="${escapeHtml(resolvePath('index.html'))}" data-i18n="nav.home">${escapeHtml(t('nav.home'))}</a><span aria-hidden="true">/</span><span aria-current="page" data-i18n="${item.labelKey}">${escapeHtml(t(item.labelKey))}</span>`;
    hero.insertBefore(bc, hero.firstChild);
  }

  /* Render Footer */
  function renderFooter() {
    const footerHost = document.getElementById('site-footer');
    if (!footerHost) return;

    const domainLinks = CATEGORIES.map((c) =>
      `<li><a href="${escapeHtml(resolvePath('articles/index.html?category=' + c.id))}">${escapeHtml(getLocalized(c.name).split(' (')[0])}</a></li>`
    ).join('');

    footerHost.className = 'site-footer';
    footerHost.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <a class="brand" href="${escapeHtml(resolvePath('index.html'))}">
              ${ICONS.logo}
              <span class="brand-text">NetSec <span>Knowledge</span></span>
            </a>
            <p class="footer-tagline">${escapeHtml(getLocalized(SITE_CONFIG.tagline))}</p>
            <p class="footer-desc" data-i18n="footer.desc">${escapeHtml(t('footer.desc'))}</p>
          </div>

          <div class="footer-col">
            <h4 data-i18n="footer.explore">${escapeHtml(t('footer.explore'))}</h4>
            <ul class="footer-links">
              ${NAV_ITEMS.map((item) => `<li><a href="${escapeHtml(resolvePath(item.href))}" data-i18n="${item.labelKey}">${escapeHtml(t(item.labelKey))}</a></li>`).join('')}
            </ul>
          </div>

          <div class="footer-col">
            <h4 data-i18n="footer.domains">${escapeHtml(t('footer.domains'))}</h4>
            <ul class="footer-links">${domainLinks}</ul>
          </div>

          <div class="footer-col">
            <h4 data-i18n="footer.resources">${escapeHtml(t('footer.resources'))}</h4>
            <ul class="footer-links">
              <li><a href="${escapeHtml(resolvePath('tools/index.html#calculator'))}" data-i18n="tools.tabCalc">${escapeHtml(t('tools.tabCalc'))}</a></li>
              <li><a href="${escapeHtml(resolvePath('sitemap.xml'))}">Sitemap (XML)</a></li>
              <li><a href="${escapeHtml(resolvePath('robots.txt'))}">robots.txt</a></li>
              <li><a href="${escapeHtml(SITE_CONFIG.author.github)}" target="_blank" rel="noopener noreferrer">GitHub</a></li>
              <li><a href="${escapeHtml(SITE_CONFIG.author.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span data-i18n="footer.rights">${escapeHtml(t('footer.rights'))}</span>
          <div class="footer-bottom-links">
            <span data-i18n="footer.staticNote">${escapeHtml(t('footer.staticNote'))}</span>
          </div>
        </div>
      </div>
    `;
  }

  /* Global Search Modal */
  function ensureModals() {
    if (!document.getElementById('search-modal')) {
      const m = document.createElement('div');
      m.id = 'search-modal';
      m.className = 'modal-backdrop';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.setAttribute('aria-label', 'Search NetSec Knowledge');
      m.innerHTML = `
        <div class="modal-panel">
          <div class="search-modal-head">
            ${ICONS.search}
            <input type="search" id="search-modal-input" autocomplete="off" data-i18n-placeholder="searchModal.placeholder" placeholder="${escapeHtml(t('searchModal.placeholder'))}">
            <button type="button" class="icon-btn" id="close-search-btn" aria-label="Close search"><kbd>Esc</kbd></button>
          </div>
          <div class="search-modal-results" id="search-modal-results"></div>
        </div>
      `;
      document.body.appendChild(m);

      m.addEventListener('click', (e) => { if (e.target === m) closeSearchModal(); });
      document.getElementById('close-search-btn').addEventListener('click', closeSearchModal);
      document.getElementById('search-modal-input').addEventListener('input', (e) => renderSearchResults(e.target.value));
    }

    if (!document.getElementById('lightbox-modal')) {
      const lb = document.createElement('div');
      lb.id = 'lightbox-modal';
      lb.className = 'modal-backdrop';
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.innerHTML = `
        <div class="modal-panel lightbox-panel">
          <div class="lightbox-head">
            <strong id="lightbox-caption">Topology Preview</strong>
            <button type="button" class="icon-btn" id="close-lightbox-btn" aria-label="Close image preview">${ICONS.close}</button>
          </div>
          <div class="lightbox-body">
            <img id="lightbox-img" src="" alt="">
          </div>
        </div>
      `;
      document.body.appendChild(lb);
      lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
      document.getElementById('close-lightbox-btn').addEventListener('click', closeLightbox);
    }

    if (!document.getElementById('back-to-top')) {
      const btn = document.createElement('button');
      btn.id = 'back-to-top';
      btn.type = 'button';
      btn.className = 'back-to-top';
      btn.setAttribute('aria-label', t('common.backToTop'));
      btn.innerHTML = ICONS.arrowUp;
      btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
      document.body.appendChild(btn);
      window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 420);
      }, { passive: true });
    }
  }

  function openSearchModal() {
    ensureModals();
    const modal = document.getElementById('search-modal');
    const input = document.getElementById('search-modal-input');
    modal.classList.add('open');
    input.value = '';
    setTimeout(() => input.focus(), 40);
    renderSearchResults('');
  }

  function closeSearchModal() {
    const modal = document.getElementById('search-modal');
    if (modal) modal.classList.remove('open');
  }

  function renderSearchResults(query) {
    const host = document.getElementById('search-modal-results');
    if (!host) return;
    const q = String(query || '').trim().toLowerCase();

    loadArticles().then((articles) => {
      const matches = articles.filter((a) => {
        if (!q) return true;
        const hay = [
          a.title.en, a.title.km,
          a.description.en, a.description.km,
          a.category, a.subcategory,
          (a.tags || []).join(' ')
        ].join(' ').toLowerCase();
        return hay.includes(q);
      }).slice(0, 10);

      if (!matches.length) {
        host.innerHTML = `<p style="padding:18px;text-align:center;color:var(--text-muted);">${escapeHtml(t('searchModal.empty'))}</p>`;
        return;
      }

      const hint = !q ? `<p style="padding:6px 14px 4px;font-size:0.78rem;color:var(--text-muted);">${escapeHtml(t('searchModal.hint'))}</p>` : '';
      host.innerHTML = hint + matches.map((a) => {
        const cat = findCategory(a.category);
        return `<a class="search-result-item" href="${escapeHtml(getArticleUrl(a))}">
          <span class="search-result-title">${escapeHtml(getLocalized(a.title))}</span>
          <span class="search-result-meta">
            <span class="badge badge-cyan">${escapeHtml(cat ? getLocalized(cat.name).split(' (')[0] : a.category)}</span>
            <span>${escapeHtml(String(a.readingTime))} ${escapeHtml(t('common.minRead'))}</span>
            <span>· ${(a.tags || []).slice(0, 3).map(escapeHtml).join(', ')}</span>
          </span>
        </a>`;
      }).join('');
    });
  }

  function openLightbox(src, caption) {
    ensureModals();
    const lb = document.getElementById('lightbox-modal');
    const img = document.getElementById('lightbox-img');
    const cap = document.getElementById('lightbox-caption');
    img.src = src;
    img.alt = caption || 'Topology Diagram';
    cap.textContent = caption || 'Topology Diagram';
    lb.classList.add('open');
  }

  function closeLightbox() {
    const lb = document.getElementById('lightbox-modal');
    if (lb) lb.classList.remove('open');
  }

  /* Global event listeners (copy, lightbox, shortcuts) */
  function bindGlobalEvents() {
    document.addEventListener('click', (e) => {
      const copyBtn = e.target.closest('.copy-btn');
      if (copyBtn) {
        const text = copyBtn.getAttribute('data-copy') || '';
        copyText(text).then(() => {
          const orig = copyBtn.innerHTML;
          copyBtn.classList.add('copied');
          copyBtn.innerHTML = `${ICONS.check}<span>${escapeHtml(t('common.copied'))}</span>`;
          showToast(t('common.toastCopied'));
          setTimeout(() => {
            copyBtn.classList.remove('copied');
            copyBtn.innerHTML = orig;
          }, 1800);
        });
        return;
      }

      const zoomTarget = e.target.closest('[data-lightbox="true"]');
      if (zoomTarget) {
        const src = zoomTarget.getAttribute('data-lightbox-src') || zoomTarget.getAttribute('src');
        const cap = zoomTarget.getAttribute('data-caption') || zoomTarget.getAttribute('alt') || 'Diagram';
        if (src) openLightbox(src, cap);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeSearchModal();
        closeLightbox();
        const drawer = document.getElementById('mobile-drawer');
        if (drawer && drawer.classList.contains('open')) {
          drawer.classList.remove('open');
          const toggle = document.getElementById('mobile-menu-toggle');
          if (toggle) {
            toggle.setAttribute('aria-expanded', 'false');
            toggle.innerHTML = ICONS.menu;
          }
        }
        return;
      }

      const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
      const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (!isTyping && e.key === '/')) {
        e.preventDefault();
        openSearchModal();
      }
    });

    document.addEventListener('netsec:langchange', () => {
      renderFooter();
      renderCategoryNav();
      if (cachedVisitorStats) renderVisitorStats(cachedVisitorStats);
      applyStaticTranslations(document);
    });
  }

  /* Privacy-Friendly Unique Visitor Counter (counted once per browser) */
  let cachedVisitorStats = null;

  function countryCodeToFlag(code) {
    const c = String(code || '').toUpperCase();
    if (c === 'LO') return '🖥️';
    if (!/^[A-Z]{2}$/.test(c) || c === 'UN') return '🌐';
    return String.fromCodePoint(0x1f1e6 + (c.charCodeAt(0) - 65), 0x1f1e6 + (c.charCodeAt(1) - 65));
  }

  function ensureVisitorSection() {
    let section = document.getElementById('visitor-stats-section');
    if (section) return section;
    const footerHost = document.getElementById('site-footer');
    if (!footerHost) return null;
    section = document.createElement('section');
    section.id = 'visitor-stats-section';
    section.className = 'visitor-section';
    section.setAttribute('aria-label', 'Website Visitor Statistics');
    section.hidden = true;
    section.innerHTML = '<div class="container"><div class="visitor-bar" id="visitor-stats-bar" aria-live="polite"></div></div>';
    footerHost.insertAdjacentElement('beforebegin', section);
    return section;
  }

  function renderVisitorStats(stats) {
    const section = ensureVisitorSection();
    const host = document.getElementById('visitor-stats-bar');
    if (!section || !host || !stats) return;

    const total = Number(stats.total_visitors || 0).toLocaleString('en-US');
    const countries = Array.isArray(stats.countries) ? stats.countries : [];
    const label = getLang() === 'km' ? 'អ្នកចូលមើលគេហទំព័រសរុប' : 'Total Unique Visitors';

    const countryChips = countries
      .map((c) => {
        const flag = countryCodeToFlag(c.country_code);
        return `<span class="visitor-chip" title="${escapeHtml(c.country_name)}">
          <span class="visitor-flag" aria-hidden="true">${flag}</span>
          <span class="visitor-country">${escapeHtml(c.country_name)}</span>
          <strong class="visitor-count">${Number(c.visitors || 0).toLocaleString('en-US')}</strong>
        </span>`;
      })
      .join('');

    section.hidden = false;
    host.innerHTML = `
      <div class="visitor-total">
        <span class="visitor-dot" aria-hidden="true"></span>
        <span>${escapeHtml(label)}:</span>
        <strong>${escapeHtml(total)}</strong>
      </div>
      ${countryChips ? `<div class="visitor-countries">${countryChips}</div>` : ''}
    `;
  }

  function initVisitorCounter() {
    if (!window.NETSEC_API || !window.NETSEC_API.isApiEnabled()) return;
    const base = window.NETSEC_API.getApiBase();
    if (!base) return;

    const ID_KEY = 'netsec_visitor_id';
    const COUNTED_KEY = 'netsec_visitor_counted';

    let visitorId = '';
    let alreadyCounted = false;
    try {
      visitorId = localStorage.getItem(ID_KEY) || '';
      if (!visitorId) {
        visitorId = (window.crypto && window.crypto.randomUUID)
          ? window.crypto.randomUUID()
          : 'v-' + Date.now() + '-' + Math.random().toString(36).slice(2, 12);
        localStorage.setItem(ID_KEY, visitorId);
      }
      alreadyCounted = localStorage.getItem(COUNTED_KEY) === '1';
    } catch (_) {
      visitorId = 'v-session-' + Date.now();
    }

    const req = alreadyCounted
      ? fetch(`${base}/api/visitors.php`, { method: 'GET', headers: { Accept: 'application/json' } })
      : fetch(`${base}/api/visitors.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ visitor_id: visitorId }),
        });

    req
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !data.success) return;
        if (!alreadyCounted) {
          try { localStorage.setItem(COUNTED_KEY, '1'); } catch (_) { /* ignore */ }
        }
        cachedVisitorStats = data;
        renderVisitorStats(data);
      })
      .catch(() => { /* silently stay hidden if backend is offline */ });
  }

  function initApp() {
    renderHeader();
    renderFooter();
    renderPageBreadcrumbs();
    ensureModals();
    bindGlobalEvents();
    applyStaticTranslations(document);
    loadCategories();
    initVisitorCounter();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }

  window.NETSEC_APP = {
    ICONS,
    loadCategories,
    loadArticles,
    findCategory,
    findSubcategoryName,
    formatDate,
    createArticleCard,
    showToast,
    copyText,
    openLightbox,
    openSearchModal,
    renderCategoryNav
  };
})();

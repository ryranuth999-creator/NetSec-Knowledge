/* ==========================================================================
   NetSec Knowledge — Article Details Engine (Dynamic Markdown Loader)
   Powers both /articles/<slug>/index.html and /article/index.html?slug=...
   ========================================================================== */

(function () {
  'use strict';

  const { SITE_CONFIG, resolvePath, getArticleUrl } = window.NETSEC;
  const { getLang, t, getLocalized } = window.NETSEC_I18N;
  const { parseFrontmatter, renderMarkdown, estimateReadingTime, escapeHtml } = window.NETSEC_MD;
  const { ICONS, loadArticles, findCategory, findSubcategoryName, formatDate, createArticleCard, copyText, showToast } = window.NETSEC_APP;

  function getSlug() {
    const dataSlug = document.body.dataset.slug;
    if (dataSlug) return dataSlug;
    const params = new URLSearchParams(window.location.search);
    return params.get('slug') || '';
  }

  function setMetaTag(attr, key, value) {
    if (!value) return;
    let el = document.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', value);
  }

  function updateReadingProgress() {
    const bar = document.getElementById('reading-progress');
    if (!bar) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    bar.style.transform = 'scaleX(' + (pct / 100).toFixed(4) + ')';
  }

  function setupTocScrollSpy() {
    const tocLinks = Array.from(document.querySelectorAll('.toc-link'));
    if (!tocLinks.length || !('IntersectionObserver' in window)) return;

    const map = new Map();
    tocLinks.forEach((link) => {
      const id = link.getAttribute('href').slice(1);
      const heading = document.getElementById(id);
      if (heading) map.set(heading, link);
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          tocLinks.forEach((l) => l.classList.remove('active'));
          const active = map.get(entry.target);
          if (active) active.classList.add('active');
        }
      });
    }, { rootMargin: '-90px 0px -65% 0px', threshold: 0 });

    map.forEach((_, heading) => observer.observe(heading));
  }

  async function fetchMarkdownWithFallback(slug, lang) {
    const primaryUrl = resolvePath(`content/${lang}/articles/${slug}.md`);
    try {
      const res = await fetch(primaryUrl);
      if (res.ok) {
        return { text: await res.text(), isFallback: false };
      }
    } catch (_) {
      /* fallback below */
    }
    if (lang !== 'en') {
      const fallbackUrl = resolvePath(`content/en/articles/${slug}.md`);
      const resEn = await fetch(fallbackUrl);
      if (resEn.ok) {
        return { text: await resEn.text(), isFallback: true };
      }
    }
    throw new Error('Markdown not found');
  }

  async function renderArticlePage() {
    const host = document.getElementById('article-root');
    if (!host) return;
    const slug = getSlug();
    const lang = getLang();

    if (!slug) {
      host.innerHTML = `<div class="container section"><div class="empty-state"><h3>${escapeHtml(t('article.notFoundTitle'))}</h3><p>${escapeHtml(t('article.notFoundDesc'))}</p><a class="btn btn-primary" href="${escapeHtml(resolvePath('articles/index.html'))}">${escapeHtml(t('article.backToArticles'))}</a></div></div>`;
      return;
    }

    const articles = await loadArticles();
    const idx = articles.findIndex((a) => a.slug === slug);
    const metaIndex = idx >= 0 ? articles[idx] : null;
    const preferApi = new URLSearchParams(window.location.search).get('source') === 'api' || (metaIndex && metaIndex.source === 'api');

    let mdResult = null;
    let apiLesson = null;

    if (preferApi && window.NETSEC_API && window.NETSEC_API.isApiEnabled()) {
      try {
        const res = await window.NETSEC_API.fetchLessonBySlug(slug, lang);
        apiLesson = res.data;
      } catch (_) {
        /* fall back to static markdown below */
      }
    }

    if (!apiLesson) {
      try {
        mdResult = await fetchMarkdownWithFallback(slug, lang);
      } catch (_) {
        if (!preferApi && window.NETSEC_API && window.NETSEC_API.isApiEnabled()) {
          try {
            const res = await window.NETSEC_API.fetchLessonBySlug(slug, lang);
            apiLesson = res.data;
          } catch (_) {
            /* handled below */
          }
        }
      }
    }

    if (!apiLesson && !mdResult) {
      host.innerHTML = `<div class="container section"><div class="empty-state"><h3>${escapeHtml(t('article.notFoundTitle'))}</h3><p>${escapeHtml(t('article.notFoundDesc'))}</p><a class="btn btn-primary" href="${escapeHtml(resolvePath('articles/index.html'))}">${escapeHtml(t('article.backToArticles'))}</a></div></div>`;
      return;
    }

    let fm = {};
    let proseHtml = '';
    let toc = [];

    if (apiLesson) {
      const apiBase = window.NETSEC_API.getApiBase();
      const tmp = document.createElement('div');
      tmp.innerHTML = String(apiLesson.content || '');

      // Normalize relative upload paths from TinyMCE/backend
      tmp.querySelectorAll('img').forEach((img) => {
        const src = img.getAttribute('src') || '';
        if (src.startsWith('../uploads/')) {
          img.setAttribute('src', apiBase + '/' + src.replace(/^\.\.\//, ''));
        } else if (src.startsWith('uploads/')) {
          img.setAttribute('src', apiBase + '/' + src);
        }
        img.setAttribute('data-lightbox', 'true');
      });

      // Extract TOC from H2/H3 headings
      const used = new Set();
      tmp.querySelectorAll('h2, h3').forEach((h, i) => {
        let id = (h.textContent || 'section').trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, '-') || ('sec-' + i);
        while (used.has(id)) id += '-' + i;
        used.add(id);
        h.id = id;
        toc.push({ depth: Number(h.tagName.slice(1)), id, text: h.textContent.trim() });
      });

      proseHtml = tmp.innerHTML;
      const catSlug = (apiLesson.category && apiLesson.category.slug) || 'networking';
      fm = {
        title: apiLesson.title,
        description: apiLesson.excerpt,
        category: catSlug === 'cybersecurity' ? 'general-security' : catSlug,
        subcategory: catSlug,
        author: apiLesson.author,
        date: String(apiLesson.published_at || apiLesson.created_at || '').slice(0, 10),
        readingTime: apiLesson.reading_time || 5,
        difficulty: 'intermediate',
        image: apiLesson.featured_image ? window.NETSEC_API.resolveApiImage(apiLesson.featured_image) : 'assets/images/cover-security.jpg',
        tags: [catSlug]
      };
    } else {
      const parsed = parseFrontmatter(mdResult.text);
      fm = parsed.meta;
      const rendered = renderMarkdown(parsed.body, { resolvePath });
      proseHtml = rendered.html;
      toc = rendered.toc;
    }

    const title = fm.title || (metaIndex ? getLocalized(metaIndex.title) : slug);
    const description = fm.description || (metaIndex ? getLocalized(metaIndex.description) : '');
    const categoryId = fm.category || (metaIndex ? metaIndex.category : 'networking');
    const subId = fm.subcategory || (metaIndex ? metaIndex.subcategory : '');
    const author = fm.author || (metaIndex ? metaIndex.author : SITE_CONFIG.author.name);
    const date = fm.date || (metaIndex ? metaIndex.date : '');
    const readTime = fm.readingTime || (metaIndex ? metaIndex.readingTime : 5);
    const difficulty = (fm.difficulty || (metaIndex ? metaIndex.difficulty : 'beginner')).toLowerCase();
    const coverImg = fm.image || (metaIndex ? metaIndex.image : 'assets/images/cover-networking.svg');
    const tags = Array.isArray(fm.tags) ? fm.tags : (metaIndex && Array.isArray(metaIndex.tags) ? metaIndex.tags : []);

    const cat = findCategory(categoryId);
    const catName = cat ? getLocalized(cat.name).split(' (')[0] : categoryId;
    const subName = subId ? findSubcategoryName(categoryId, subId) : '';

    // Update page title & dynamic SEO metadata
    document.title = `${title} — ${SITE_CONFIG.name}`;
    setMetaTag('name', 'description', description);
    setMetaTag('property', 'og:title', `${title} — ${SITE_CONFIG.name}`);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:type', 'article');

    const fallbackBanner = mdResult && mdResult.isFallback
      ? `<div class="callout callout-note"><div class="callout-title">EN Fallback</div><p>${escapeHtml(t('common.langFallbackNotice'))}</p></div>`
      : '';

    const tocHtml = toc.length
      ? toc.map((item) => `<li><a class="toc-link depth-${item.depth}" href="#${escapeHtml(item.id)}">${escapeHtml(item.text)}</a></li>`).join('')
      : `<li style="color:var(--text-muted);font-size:0.84rem;">—</li>`;

    // Prev / Next
    const prevArt = idx > 0 ? articles[idx - 1] : null;
    const nextArt = idx >= 0 && idx < articles.length - 1 ? articles[idx + 1] : null;

    // Related Articles (match category or overlapping tags)
    const related = articles
      .filter((a) => a.slug !== slug)
      .map((a) => {
        let score = a.category === categoryId ? 3 : 0;
        const overlap = (a.tags || []).filter((tag) => tags.includes(tag)).length;
        score += overlap * 2;
        return { article: a, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((r) => r.article);

    host.innerHTML = `
      <div class="reading-progress" id="reading-progress" aria-hidden="true"></div>

      <header class="article-header bg-grid">
        <div class="container">
          <div class="article-header-inner">
            <nav class="breadcrumbs" aria-label="Breadcrumb">
              <a href="${escapeHtml(resolvePath('index.html'))}">${escapeHtml(t('nav.home'))}</a>
              <span aria-hidden="true">/</span>
              <a href="${escapeHtml(resolvePath('articles/index.html'))}">${escapeHtml(t('nav.articles'))}</a>
              <span aria-hidden="true">/</span>
              <a href="${escapeHtml(resolvePath('articles/index.html?category=' + categoryId))}">${escapeHtml(catName)}</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">${escapeHtml(title)}</span>
            </nav>

            <div class="article-badges-row">
              <a class="badge badge-cyan" href="${escapeHtml(resolvePath('articles/index.html?category=' + categoryId))}">${escapeHtml(catName)}</a>
              ${subName ? `<span class="badge badge-blue">${escapeHtml(subName)}</span>` : ''}
              <span class="badge badge-${escapeHtml(difficulty)}">${escapeHtml(t('common.' + difficulty, difficulty))}</span>
            </div>

            <h1 class="article-main-title">${escapeHtml(title)}</h1>
            <p class="article-lead">${escapeHtml(description)}</p>

            <div class="article-meta-bar">
              <div class="article-author-inline">
                <img class="article-author-avatar" src="${escapeHtml(resolvePath(SITE_CONFIG.author.avatar))}" alt="${escapeHtml(author)}">
                <div>
                  <strong style="display:block;font-size:0.94rem;">${escapeHtml(author)}</strong>
                  <span style="font-size:0.8rem;color:var(--text-muted);">${escapeHtml(getLocalized(SITE_CONFIG.author.role))}</span>
                </div>
              </div>

              <div class="article-meta-facts">
                <span class="article-meta-fact">${ICONS.calendar}<span>${escapeHtml(formatDate(date))}</span></span>
                <span class="article-meta-fact">${ICONS.clock}<span>${escapeHtml(String(readTime))} ${escapeHtml(t('common.minRead'))}</span></span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div class="container">
        <div class="article-layout">
          <aside class="toc-sidebar" aria-label="${escapeHtml(t('article.tocTitle'))}">
            <div class="toc-header">
              <span class="toc-title">${escapeHtml(t('article.tocTitle'))}</span>
              <button type="button" class="toc-toggle-mobile" id="toc-toggle-btn">${escapeHtml(t('article.tocToggle'))}</button>
            </div>
            <div class="toc-body" id="toc-body">
              <ul class="toc-list">${tocHtml}</ul>
            </div>
            <div class="toc-actions">
              <button type="button" class="btn btn-secondary btn-sm" id="copy-article-url">${ICONS.copy}<span>${escapeHtml(t('common.copyLink'))}</span></button>
              <button type="button" class="btn btn-ghost btn-sm" id="print-article-btn"><span>${escapeHtml(t('common.print'))}</span></button>
            </div>
          </aside>

          <article class="article-content-col">
            <div class="article-cover-frame">
              <img src="${escapeHtml(resolvePath(coverImg))}" alt="${escapeHtml(title)}" data-lightbox="true" data-caption="${escapeHtml(title)}">
            </div>

            ${fallbackBanner}

            <div class="prose" id="article-prose">
              ${proseHtml}
            </div>

            ${tags.length ? `<div class="article-tags-row"><span style="font-size:0.86rem;color:var(--text-muted);margin-right:4px;">${escapeHtml(t('article.tagsLabel'))}</span>${tags.map((tag) => `<a class="tag-chip" href="${escapeHtml(resolvePath('articles/index.html?q=' + encodeURIComponent(tag)))}">#${escapeHtml(tag)}</a>`).join('')}</div>` : ''}

            <div class="author-bio-card">
              <img src="${escapeHtml(resolvePath(SITE_CONFIG.author.avatar))}" alt="${escapeHtml(author)}">
              <div>
                <h3 style="margin-bottom:4px;">${escapeHtml(author)}</h3>
                <p style="font-size:0.86rem;color:var(--accent-cyan);margin-bottom:8px;">${escapeHtml(getLocalized(SITE_CONFIG.author.role))}</p>
                <p style="font-size:0.9rem;">${escapeHtml(getLocalized(SITE_CONFIG.tagline))}</p>
              </div>
            </div>

            <nav class="article-pager" aria-label="Article Pagination">
              ${prevArt ? `<a class="pager-link prev" href="${escapeHtml(getArticleUrl(prevArt))}"><span class="pager-dir">← ${escapeHtml(t('article.previous'))}</span><span class="pager-title">${escapeHtml(getLocalized(prevArt.title))}</span></a>` : '<div></div>'}
              ${nextArt ? `<a class="pager-link next" href="${escapeHtml(getArticleUrl(nextArt))}"><span class="pager-dir">${escapeHtml(t('article.next'))} →</span><span class="pager-title">${escapeHtml(getLocalized(nextArt.title))}</span></a>` : '<div></div>'}
            </nav>
          </article>
        </div>
      </div>

      ${related.length ? `
        <section class="section section-alt related-section">
          <div class="container">
            <div class="section-head">
              <div class="section-head-copy">
                <span class="section-eyebrow">${escapeHtml(t('article.relatedEyebrow'))}</span>
                <h2>${escapeHtml(t('article.relatedTitle'))}</h2>
              </div>
              <a class="btn btn-secondary btn-sm" href="${escapeHtml(resolvePath('articles/index.html'))}">${escapeHtml(t('common.viewAll'))} ${ICONS.arrowRight}</a>
            </div>
            <div class="grid-3">${related.map(createArticleCard).join('')}</div>
          </div>
        </section>
      ` : ''}
    `;

    // Bind article interactions
    const tocToggle = document.getElementById('toc-toggle-btn');
    const tocBody = document.getElementById('toc-body');
    const tocActions = document.querySelector('.toc-actions');
    if (tocToggle && tocBody) {
      const isSmall = window.matchMedia('(max-width: 1080px)').matches;
      const setCollapsed = (on) => {
        tocBody.classList.toggle('collapsed', on);
        if (tocActions) tocActions.classList.toggle('collapsed', on);
        tocToggle.setAttribute('aria-expanded', on ? 'false' : 'true');
      };
      setCollapsed(isSmall);
      tocToggle.addEventListener('click', () => setCollapsed(!tocBody.classList.contains('collapsed')));
      tocBody.addEventListener('click', (e) => {
        if (e.target.closest('.toc-link') && window.matchMedia('(max-width: 1080px)').matches) setCollapsed(true);
      });
    }
    document.body.dataset.category = categoryId;
    if (window.NETSEC_APP.renderCategoryNav) window.NETSEC_APP.renderCategoryNav();

    const copyLinkBtn = document.getElementById('copy-article-url');
    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', () => {
        copyText(window.location.href).then(() => showToast(t('common.toastLinkCopied')));
      });
    }

    const printBtn = document.getElementById('print-article-btn');
    if (printBtn) printBtn.addEventListener('click', () => window.print());

    setupTocScrollSpy();
    updateReadingProgress();
    window.addEventListener('scroll', updateReadingProgress, { passive: true });
  }

  function init() {
    if (document.body.dataset.page !== 'article') return;
    renderArticlePage();
    document.addEventListener('netsec:langchange', renderArticlePage);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

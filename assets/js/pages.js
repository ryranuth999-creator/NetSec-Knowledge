/* ==========================================================================
   NetSec Knowledge — Page Controllers
   Home · Categories · Articles · Labs · Tools & Calculator · About · Contact
   ========================================================================== */

(function () {
  'use strict';

  const { SITE_CONFIG, CATEGORIES, QUICK_CLI_SNIPPETS, LABS_DATA, CHEAT_SHEETS, CONFIG_EXAMPLES, LEARNING_RESOURCES, COMMON_PORTS, resolvePath } = window.NETSEC;
  const { t, getLocalized } = window.NETSEC_I18N;
  const { escapeHtml, buildCodeBlockHtml } = window.NETSEC_MD;
  const { ICONS, loadCategories, loadArticles, createArticleCard, copyText, showToast } = window.NETSEC_APP;
  const { calculateSubnet, formatBinaryHtml, allocateVlsm } = window.NETSEC_CALC;

  /* ---------- HOME PAGE ---------- */
  async function renderHome() {
    const [, articles] = await Promise.all([loadCategories(), loadArticles()]);
    const totalSubtopics = CATEGORIES.reduce((sum, c) => sum + c.subcategories.length, 0);

    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
    setTxt('stat-articles', articles.length);
    setTxt('stat-topics', totalSubtopics);
    setTxt('stat-labs', LABS_DATA.length);
    setTxt('stat-langs', '2');

    // Domains Grid
    const domainsHost = document.getElementById('home-domains-grid');
    if (domainsHost) {
      domainsHost.innerHTML = CATEGORIES.map((cat) => {
        const count = articles.filter((a) => a.category === cat.id).length;
        const previewTopics = cat.subcategories.slice(0, 4).map((s) => `<span class="tag-chip">${escapeHtml(getLocalized(s.name))}</span>`).join('');
        return `<a class="card card-interactive domain-card" href="${escapeHtml(resolvePath('categories/index.html#' + cat.id))}">
          <div class="domain-icon">${ICONS[cat.icon] || ICONS.network}</div>
          <div>
            <h3 style="margin-bottom:6px;">${escapeHtml(getLocalized(cat.name))}</h3>
            <p style="font-size:0.9rem;">${escapeHtml(getLocalized(cat.desc))}</p>
          </div>
          <div class="domain-topics">${previewTopics}</div>
          <div class="domain-footer">
            <span>${count} ${escapeHtml(count === 1 ? t('common.articleSingular') : t('common.articlesCount'))} · ${cat.subcategories.length} ${escapeHtml(t('categories.subTopics'))}</span>
            ${ICONS.arrowRight}
          </div>
        </a>`;
      }).join('');
    }

    // Featured Articles
    const featHost = document.getElementById('home-featured-grid');
    if (featHost) {
      const featured = articles.filter((a) => a.featured).slice(0, 6);
      const list = featured.length ? featured : articles.slice(0, 6);
      featHost.innerHTML = list.map(createArticleCard).join('');
    }

    // Latest Articles (compact list, newest first)
    const latestHost = document.getElementById('home-latest-list');
    if (latestHost) {
      const latest = articles.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);
      latestHost.innerHTML = latest.map((a) => {
        const cat = window.NETSEC_APP.findCategory(a.category);
        const catName = cat ? getLocalized(cat.name).split(' (')[0] : a.category;
        const url = window.NETSEC.getArticleUrl(a);
        return `<a class="latest-item" href="${escapeHtml(url)}">
          <img class="latest-thumb" src="${escapeHtml(resolvePath(a.image))}" alt="" loading="lazy">
          <div class="latest-body">
            <div class="latest-meta"><span class="badge badge-cyan">${escapeHtml(catName)}</span><span>${escapeHtml(window.NETSEC_APP.formatDate(a.date))}</span><span>· ${escapeHtml(String(a.readingTime))} ${escapeHtml(t('common.minRead'))}</span></div>
            <h3 class="latest-title">${escapeHtml(getLocalized(a.title))}</h3>
            <p class="latest-desc">${escapeHtml(getLocalized(a.description))}</p>
          </div>
        </a>`;
      }).join('');
    }

    // Lab Spotlight
    const labsHost = document.getElementById('home-labs-grid');
    if (labsHost) {
      labsHost.innerHTML = LABS_DATA.slice(0, 3).map((lab) => `
        <article class="card card-interactive lab-card">
          <div class="lab-card-media">
            <img src="${escapeHtml(resolvePath(lab.image))}" alt="${escapeHtml(getLocalized(lab.title))}" loading="lazy" data-lightbox="true" data-caption="${escapeHtml(getLocalized(lab.title))}">
            <div class="article-card-media-badges">
              <span class="badge badge-cyan">${escapeHtml(lab.platformLabel)}</span>
              <span class="badge badge-${escapeHtml(lab.difficulty)}">${escapeHtml(t('common.' + lab.difficulty))}</span>
            </div>
          </div>
          <div class="lab-card-body">
            <h3>${escapeHtml(getLocalized(lab.title))}</h3>
            <p style="font-size:0.9rem;">${escapeHtml(getLocalized(lab.desc))}</p>
            <div class="lab-card-footer">
              <span style="font-size:0.82rem;color:var(--text-muted);display:inline-flex;align-items:center;gap:5px;">${ICONS.clock} ${escapeHtml(getLocalized(lab.duration))}</span>
              <a class="btn btn-secondary btn-sm" href="${escapeHtml(resolvePath('articles/' + lab.articleSlug + '/index.html'))}">${escapeHtml(t('common.openLab'))}</a>
            </div>
          </div>
        </article>
      `).join('');
    }

    // Quick CLI Panel
    const cliTabs = document.getElementById('home-cli-tabs');
    const cliBody = document.getElementById('home-cli-body');
    if (cliTabs && cliBody) {
      const renderSnippet = (id) => {
        const snip = QUICK_CLI_SNIPPETS.find((s) => s.id === id) || QUICK_CLI_SNIPPETS[0];
        cliTabs.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === snip.id));
        cliBody.innerHTML = buildCodeBlockHtml(snip.code, snip.lang);
      };
      cliTabs.innerHTML = QUICK_CLI_SNIPPETS.map((s, i) => `<button type="button" class="tab-btn${i === 0 ? ' active' : ''}" data-id="${escapeHtml(s.id)}">${escapeHtml(s.label)}</button>`).join('');
      cliTabs.querySelectorAll('.tab-btn').forEach((btn) => btn.addEventListener('click', () => renderSnippet(btn.dataset.id)));
      renderSnippet(QUICK_CLI_SNIPPETS[0].id);
    }

    // Hero Search Form
    const form = document.getElementById('hero-search-form');
    if (form && !form.dataset.bound) {
      form.dataset.bound = '1';
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = (document.getElementById('hero-search-input').value || '').trim();
        const dest = q ? 'articles/index.html?q=' + encodeURIComponent(q) : 'articles/index.html';
        window.location.href = resolvePath(dest);
      });
    }
  }

  /* ---------- CATEGORIES PAGE ---------- */
  async function renderCategories() {
    const [, articles] = await Promise.all([loadCategories(), loadArticles()]);
    const jumpHost = document.getElementById('category-jump-pills');
    const listHost = document.getElementById('categories-sections-host');
    const searchInput = document.getElementById('category-filter-input');
    if (!listHost) return;

    if (jumpHost) {
      jumpHost.innerHTML = CATEGORIES.map((c) => `<a class="pill-btn" href="#${escapeHtml(c.id)}">${escapeHtml(getLocalized(c.name).split(' (')[0])}</a>`).join('');
    }

    const draw = (query) => {
      const q = String(query || '').trim().toLowerCase();
      listHost.innerHTML = CATEGORIES.map((cat) => {
        const filteredSubs = cat.subcategories.filter((s) => {
          if (!q) return true;
          return [s.name.en, s.name.km, s.desc.en, s.desc.km, cat.name.en, cat.name.km].join(' ').toLowerCase().includes(q);
        });
        if (!filteredSubs.length) return '';

        const catCount = articles.filter((a) => a.category === cat.id).length;
        const tiles = filteredSubs.map((sub) => {
          const matches = articles.filter((a) => a.category === cat.id && (a.subcategory === sub.id || (a.subcategories || []).includes(sub.id) || (a.tags || []).includes(sub.id)));
          const badge = matches.length
            ? `<span class="badge badge-beginner">${matches.length} ${escapeHtml(matches.length === 1 ? t('common.articleSingular') : t('common.articlesCount'))}</span>`
            : `<span class="badge badge-blue">${escapeHtml(t('common.planned'))}</span>`;
          const href = matches.length
            ? resolvePath(`articles/index.html?category=${cat.id}&sub=${sub.id}`)
            : resolvePath(`articles/index.html?category=${cat.id}`);
          return `<a class="subcategory-tile" href="${escapeHtml(href)}">
            <div class="subcategory-tile-top">
              <h3>${escapeHtml(getLocalized(sub.name))}</h3>
              ${badge}
            </div>
            <p>${escapeHtml(getLocalized(sub.desc))}</p>
          </a>`;
        }).join('');

        return `<section class="category-section" id="${escapeHtml(cat.id)}">
          <div class="category-section-head">
            <div class="category-title-group">
              <div class="domain-icon">${ICONS[cat.icon] || ICONS.network}</div>
              <div>
                <h2>${escapeHtml(getLocalized(cat.name))}</h2>
                <p style="font-size:0.94rem;margin-top:4px;">${escapeHtml(getLocalized(cat.desc))}</p>
              </div>
            </div>
            <a class="btn btn-secondary btn-sm" href="${escapeHtml(resolvePath('articles/index.html?category=' + cat.id))}">
              ${escapeHtml(t('categories.browseCategory'))} (${catCount})
            </a>
          </div>
          <div class="subcategory-grid">${tiles}</div>
        </section>`;
      }).join('') || `<div class="empty-state" style="margin-block:3rem;"><h3>${escapeHtml(t('common.noResultsTitle'))}</h3><p>${escapeHtml(t('common.noResultsDesc'))}</p></div>`;
    };

    draw(searchInput ? searchInput.value : '');
    if (searchInput && !searchInput.dataset.bound) {
      searchInput.dataset.bound = '1';
      searchInput.addEventListener('input', () => draw(searchInput.value));
    }
  }

  /* ---------- ARTICLES PAGE ---------- */
  async function renderArticlesPage() {
    const [, articles] = await Promise.all([loadCategories(), loadArticles()]);
    const gridHost = document.getElementById('articles-grid-host');
    const pillsHost = document.getElementById('articles-category-pills');
    const searchEl = document.getElementById('articles-search-input');
    const diffEl = document.getElementById('articles-difficulty-select');
    const sortEl = document.getElementById('articles-sort-select');
    const countEl = document.getElementById('articles-count-label');
    const resetBtn = document.getElementById('articles-reset-btn');
    const viewBtns = document.querySelectorAll('.view-btn');
    if (!gridHost) return;

    const params = new URLSearchParams(window.location.search);
    const state = {
      category: params.get('category') || 'all',
      sub: params.get('sub') || '',
      q: params.get('q') || '',
      difficulty: params.get('difficulty') || 'all',
      sort: 'newest',
      view: 'grid'
    };

    if (searchEl) searchEl.value = state.q;
    if (diffEl) diffEl.value = state.difficulty;

    const syncUrl = () => {
      const next = new URLSearchParams();
      if (state.category !== 'all') next.set('category', state.category);
      if (state.sub) next.set('sub', state.sub);
      if (state.q) next.set('q', state.q);
      if (state.difficulty !== 'all') next.set('difficulty', state.difficulty);
      const qs = next.toString();
      window.history.replaceState({}, '', qs ? '?' + qs : window.location.pathname);
    };

    const drawPills = () => {
      if (!pillsHost) return;
      const items = [{ id: 'all', label: t('common.allCategories') }].concat(
        CATEGORIES.map((c) => ({ id: c.id, label: getLocalized(c.name).split(' (')[0] }))
      );
      pillsHost.innerHTML = items.map((i) => `<button type="button" class="pill-btn${state.category === i.id ? ' active' : ''}" data-cat="${escapeHtml(i.id)}">${escapeHtml(i.label)}</button>`).join('');
      pillsHost.querySelectorAll('.pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.category = btn.dataset.cat;
          state.sub = '';
          drawPills();
          drawGrid();
          syncUrl();
        });
      });
    };

    const drawGrid = () => {
      const q = state.q.trim().toLowerCase();
      let list = articles.filter((a) => {
        if (state.category !== 'all' && a.category !== state.category) return false;
        if (state.sub && a.subcategory !== state.sub && !(a.subcategories || []).includes(state.sub) && !(a.tags || []).includes(state.sub)) return false;
        if (state.difficulty !== 'all' && (a.difficulty || '').toLowerCase() !== state.difficulty) return false;
        if (q) {
          const hay = [a.title.en, a.title.km, a.description.en, a.description.km, a.category, a.subcategory, (a.tags || []).join(' ')].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      list = list.slice().sort((a, b) => {
        if (state.sort === 'oldest') return (a.date || '').localeCompare(b.date || '');
        if (state.sort === 'title') return getLocalized(a.title).localeCompare(getLocalized(b.title));
        if (state.sort === 'short') return (a.readingTime || 0) - (b.readingTime || 0);
        return (b.date || '').localeCompare(a.date || '');
      });

      if (countEl) {
        countEl.textContent = `${t('articles.showing')} ${list.length} ${t('articles.of')} ${articles.length} ${t('common.articlesCount')}`;
      }

      gridHost.classList.toggle('list-view', state.view === 'list');
      if (!list.length) {
        gridHost.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>${escapeHtml(t('common.noResultsTitle'))}</h3><p>${escapeHtml(t('common.noResultsDesc'))}</p><button type="button" class="btn btn-primary btn-sm" id="inline-reset-btn">${escapeHtml(t('common.clearFilters'))}</button></div>`;
        const inlineReset = document.getElementById('inline-reset-btn');
        if (inlineReset) inlineReset.addEventListener('click', resetAll);
        return;
      }
      gridHost.innerHTML = list.map(createArticleCard).join('');
    };

    const resetAll = () => {
      state.category = 'all';
      state.sub = '';
      state.q = '';
      state.difficulty = 'all';
      state.sort = 'newest';
      if (searchEl) searchEl.value = '';
      if (diffEl) diffEl.value = 'all';
      if (sortEl) sortEl.value = 'newest';
      drawPills();
      drawGrid();
      syncUrl();
    };

    drawPills();
    drawGrid();

    if (searchEl) searchEl.oninput = () => { state.q = searchEl.value; drawGrid(); syncUrl(); };
    if (diffEl) diffEl.onchange = () => { state.difficulty = diffEl.value; drawGrid(); syncUrl(); };
    if (sortEl) sortEl.onchange = () => { state.sort = sortEl.value; drawGrid(); };
    if (resetBtn) resetBtn.onclick = resetAll;

    viewBtns.forEach((btn) => {
      btn.onclick = () => {
        state.view = btn.dataset.view;
        viewBtns.forEach((b) => b.classList.toggle('active', b === btn));
        drawGrid();
      };
    });
  }

  /* ---------- PRACTICAL LABS PAGE ---------- */
  function renderLabsPage() {
    const filterHost = document.getElementById('labs-filter-pills');
    const gridHost = document.getElementById('labs-grid-host');
    if (!gridHost) return;

    const platforms = [
      { id: 'all', label: t('labs.allPlatforms') },
      { id: 'packet-tracer', label: 'Cisco Packet Tracer' },
      { id: 'gns3', label: 'GNS3' },
      { id: 'eve-ng', label: 'EVE-NG' },
      { id: 'linux-security', label: 'Linux Security' },
      { id: 'firewall-labs', label: 'Firewall Labs' },
      { id: 'wazuh-home-lab', label: 'Wazuh Home Lab' }
    ];

    let active = 'all';
    const draw = () => {
      if (filterHost) {
        filterHost.innerHTML = platforms.map((p) => `<button type="button" class="pill-btn${active === p.id ? ' active' : ''}" data-p="${escapeHtml(p.id)}">${escapeHtml(p.label)}</button>`).join('');
        filterHost.querySelectorAll('.pill-btn').forEach((b) => b.addEventListener('click', () => { active = b.dataset.p; draw(); }));
      }
      const list = active === 'all' ? LABS_DATA : LABS_DATA.filter((l) => l.platform === active);
      gridHost.innerHTML = list.map((lab) => `
        <article class="card card-interactive lab-card">
          <div class="lab-card-media">
            <img src="${escapeHtml(resolvePath(lab.image))}" alt="${escapeHtml(getLocalized(lab.title))}" loading="lazy" data-lightbox="true" data-caption="${escapeHtml(getLocalized(lab.title))}">
            <div class="article-card-media-badges">
              <span class="badge badge-cyan">${escapeHtml(lab.platformLabel)}</span>
              <span class="badge badge-${escapeHtml(lab.difficulty)}">${escapeHtml(t('common.' + lab.difficulty))}</span>
            </div>
          </div>
          <div class="lab-card-body">
            <h3>${escapeHtml(getLocalized(lab.title))}</h3>
            <p style="font-size:0.9rem;">${escapeHtml(getLocalized(lab.desc))}</p>
            <div>
              <strong style="font-size:0.8rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--accent-cyan);display:block;margin-bottom:6px;">${escapeHtml(t('labs.objectives'))}</strong>
              <ul class="lab-objectives">
                ${(getLocalized(lab.objectives) || []).map((o) => `<li>${escapeHtml(o)}</li>`).join('')}
              </ul>
            </div>
            <div class="lab-card-footer">
              <button type="button" class="btn btn-ghost btn-sm" data-lightbox="true" data-lightbox-src="${escapeHtml(resolvePath(lab.image))}" data-caption="${escapeHtml(getLocalized(lab.title))}">${ICONS.zoom}<span>${escapeHtml(t('common.viewDiagram'))}</span></button>
              <a class="btn btn-primary btn-sm" href="${escapeHtml(resolvePath('articles/' + lab.articleSlug + '/index.html'))}">${escapeHtml(t('common.openLab'))}</a>
            </div>
          </div>
        </article>
      `).join('');
    };

    draw();
  }

  /* ---------- TOOLS & RESOURCES PAGE ---------- */
  function renderToolsPage() {
    const tabBtns = document.querySelectorAll('[data-tool-tab]');
    const panels = document.querySelectorAll('[data-tool-panel]');

    const activateTab = (name) => {
      tabBtns.forEach((b) => b.classList.toggle('active', b.dataset.toolTab === name));
      panels.forEach((p) => p.classList.toggle('active', p.dataset.toolPanel === name));
    };

    tabBtns.forEach((b) => b.onclick = () => {
      activateTab(b.dataset.toolTab);
      window.history.replaceState({}, '', '#' + b.dataset.toolTab);
    });

    const hash = window.location.hash.replace('#', '');
    if (['cheatsheets', 'calculator', 'configs', 'resources'].includes(hash)) {
      activateTab(hash);
    }

    // Cheat Sheets
    const cmdSearch = document.getElementById('cmd-search-input');
    const cmdHost = document.getElementById('cheat-sheets-host');
    const drawCommands = (query) => {
      if (!cmdHost) return;
      const q = String(query || '').trim().toLowerCase();
      const groups = [
        { key: 'linux', title: 'Linux Commands' },
        { key: 'networking', title: 'Networking Commands (Cisco & MikroTik)' },
        { key: 'security', title: 'Security Tools & Hardening Commands' }
      ];
      cmdHost.innerHTML = groups.map((g) => {
        const items = CHEAT_SHEETS[g.key].filter((c) => !q || [c.title, c.cmd, c.note].join(' ').toLowerCase().includes(q));
        if (!items.length) return '';
        return `<div style="margin-bottom:2rem;">
          <h3 style="margin-bottom:1rem;color:var(--accent-cyan-bright);">${escapeHtml(g.title)}</h3>
          <div class="cmd-list">
            ${items.map((item) => `
              <div class="cmd-card">
                <div class="cmd-card-head">
                  <strong style="font-size:0.93rem;">${escapeHtml(item.title)}</strong>
                  <button type="button" class="copy-btn" data-copy="${escapeHtml(item.cmd)}">${ICONS.copy}<span>${escapeHtml(t('common.copy'))}</span></button>
                </div>
                <div class="cmd-card-snippet"><code>${escapeHtml(item.cmd)}</code></div>
                <p style="font-size:0.83rem;">${escapeHtml(item.note)}</p>
              </div>
            `).join('')}
          </div>
        </div>`;
      }).join('');

      // Common Ports Table
      const portsRows = COMMON_PORTS.filter((p) => !q || [p.port, p.proto, p.service, p.note].join(' ').toLowerCase().includes(q));
      if (portsRows.length) {
        cmdHost.innerHTML += `<div>
          <h3 style="margin-bottom:1rem;color:var(--accent-cyan-bright);">${escapeHtml(t('tools.portsTitle'))}</h3>
          <div class="table-scroll prose" style="max-width:none;">
            <table>
              <thead><tr><th>Port</th><th>Protocol</th><th>Service</th><th>Security / Usage Note</th></tr></thead>
              <tbody>${portsRows.map((p) => `<tr><td><code>${escapeHtml(p.port)}</code></td><td>${escapeHtml(p.proto)}</td><td><strong>${escapeHtml(p.service)}</strong></td><td>${escapeHtml(p.note)}</td></tr>`).join('')}</tbody>
            </table>
          </div>
        </div>`;
      }
    };
    drawCommands(cmdSearch ? cmdSearch.value : '');
    if (cmdSearch) cmdSearch.oninput = () => drawCommands(cmdSearch.value);

    // Subnet Calculator
    const calcForm = document.getElementById('subnet-calc-form');
    const calcOut = document.getElementById('subnet-calc-output');
    const runCalc = () => {
      if (!calcOut) return;
      const ipVal = document.getElementById('calc-ip-input').value;
      const pVal = document.getElementById('calc-prefix-input').value;
      const res = calculateSubnet(ipVal, pVal);
      if (res.error) {
        calcOut.innerHTML = `<div class="callout callout-caution"><p>${escapeHtml(t('tools.calcInvalid'))}</p></div>`;
        return;
      }
      calcOut.innerHTML = `
        <div class="calc-results-grid">
          <div class="calc-metric"><div class="calc-metric-label">${escapeHtml(t('tools.calcNetwork'))}</div><div class="calc-metric-value">${escapeHtml(res.network)}</div></div>
          <div class="calc-metric"><div class="calc-metric-label">${escapeHtml(t('tools.calcBroadcast'))}</div><div class="calc-metric-value">${escapeHtml(res.broadcast)}</div></div>
          <div class="calc-metric"><div class="calc-metric-label">${escapeHtml(t('tools.calcMask'))}</div><div class="calc-metric-value">${escapeHtml(res.mask)}</div></div>
          <div class="calc-metric"><div class="calc-metric-label">${escapeHtml(t('tools.calcWildcard'))}</div><div class="calc-metric-value">${escapeHtml(res.wildcard)}</div></div>
          <div class="calc-metric"><div class="calc-metric-label">${escapeHtml(t('tools.calcRange'))}</div><div class="calc-metric-value" style="font-size:0.9rem;">${escapeHtml(res.range)}</div></div>
          <div class="calc-metric"><div class="calc-metric-label">${escapeHtml(t('tools.calcHosts'))}</div><div class="calc-metric-value">${escapeHtml(res.usableHosts)} / ${escapeHtml(res.totalHosts)}</div></div>
        </div>
        <div class="calc-metric" style="margin-bottom:1rem;"><div class="calc-metric-label">${escapeHtml(t('tools.calcClass'))}</div><div class="calc-metric-value" style="font-size:0.95rem;">${escapeHtml(res.classification)}</div></div>
        <div class="binary-box">
          <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:8px;">${escapeHtml(t('tools.calcBinary'))}</div>
          <div>IP:&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;${formatBinaryHtml(res.binaryIp, res.prefix)}</div>
          <div>Mask:&nbsp;&nbsp;&nbsp;&nbsp;${formatBinaryHtml(res.binaryMask, res.prefix)}</div>
          <div>Network:&nbsp;${formatBinaryHtml(res.binaryNetwork, res.prefix)}</div>
        </div>
      `;
    };
    if (calcForm) {
      calcForm.onsubmit = (e) => { e.preventDefault(); runCalc(); };
      runCalc();
    }

    // VLSM Allocator
    const vlsmForm = document.getElementById('vlsm-form');
    const vlsmOut = document.getElementById('vlsm-output');
    const runVlsm = () => {
      if (!vlsmOut) return;
      const base = document.getElementById('vlsm-base-input').value;
      const hosts = document.getElementById('vlsm-hosts-input').value;
      const res = allocateVlsm(base, hosts);
      if (res.error) {
        vlsmOut.innerHTML = `<div class="callout callout-caution"><p>${escapeHtml(res.error)}</p></div>`;
        return;
      }
      vlsmOut.innerHTML = `<div class="table-scroll prose" style="max-width:none;"><table>
        <thead><tr><th>Block</th><th>Required</th><th>Allocated CIDR</th><th>Subnet Mask</th><th>Usable Range</th><th>Broadcast</th><th>Usable IPs</th></tr></thead>
        <tbody>${res.allocations.map((a) => `<tr><td><strong>${escapeHtml(a.label)}</strong></td><td>${a.needed}</td><td><code>${escapeHtml(a.cidr)}</code></td><td><code>${escapeHtml(a.mask)}</code></td><td><code>${escapeHtml(a.firstHost)} – ${escapeHtml(a.lastHost)}</code></td><td><code>${escapeHtml(a.broadcast)}</code></td><td>${a.usable}</td></tr>`).join('')}</tbody>
      </table></div>`;
    };
    if (vlsmForm) {
      vlsmForm.onsubmit = (e) => { e.preventDefault(); runVlsm(); };
      runVlsm();
    }

    // Config Examples
    const cfgHost = document.getElementById('config-examples-host');
    if (cfgHost) {
      cfgHost.innerHTML = CONFIG_EXAMPLES.map((cfg) => `
        <div style="margin-bottom:2rem;">
          <h3 style="margin-bottom:0.5rem;">${escapeHtml(getLocalized(cfg.title))}</h3>
          ${buildCodeBlockHtml(cfg.code, cfg.lang)}
        </div>
      `).join('');
    }

    // Learning Resources
    const resHost = document.getElementById('learning-resources-host');
    if (resHost) {
      resHost.innerHTML = `<div class="grid-2">${LEARNING_RESOURCES.map((r) => `
        <article class="card card-interactive resource-card">
          <div><span class="badge badge-cyan">${escapeHtml(r.category)}</span></div>
          <h3>${escapeHtml(r.name)}</h3>
          <p style="font-size:0.9rem;">${escapeHtml(getLocalized(r.desc))}</p>
          <div class="resource-card-footer">
            <a href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:6px;">
              <span>${escapeHtml(t('common.openResource'))}</span>${ICONS.external}
            </a>
          </div>
        </article>
      `).join('')}</div>`;
    }
  }

  /* ---------- CONTACT PAGE ---------- */
  function renderContactPage() {
    const channelsHost = document.getElementById('contact-channels-host');
    if (channelsHost) {
      const items = [
        { label: 'Email', value: SITE_CONFIG.author.email, href: 'mailto:' + SITE_CONFIG.author.email },
        { label: 'GitHub', value: 'github.com/netsec-knowledge', href: SITE_CONFIG.author.github },
        { label: 'LinkedIn', value: 'linkedin.com/in/netsec-knowledge', href: SITE_CONFIG.author.linkedin },
        { label: 'Telegram', value: '@netsecknowledge', href: SITE_CONFIG.author.telegram }
      ];
      channelsHost.innerHTML = items.map((c) => `
        <a class="card card-interactive contact-channel-card" href="${escapeHtml(c.href)}"${c.href.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : ''}>
          <div class="domain-icon">${ICONS.mail}</div>
          <div>
            <strong style="display:block;color:var(--text-primary);">${escapeHtml(c.label)}</strong>
            <span style="font-size:0.9rem;color:var(--accent-cyan);">${escapeHtml(c.value)}</span>
          </div>
        </a>
      `).join('');
    }

    const form = document.getElementById('contact-form');
    const copyBtn = document.getElementById('contact-copy-btn');
    const validate = () => {
      const name = (document.getElementById('cf-name').value || '').trim();
      const email = (document.getElementById('cf-email').value || '').trim();
      const topic = document.getElementById('cf-topic').value;
      const msg = (document.getElementById('cf-message').value || '').trim();

      let ok = true;
      const setErr = (id, text) => { document.getElementById(id).textContent = text; if (text) ok = false; };
      setErr('err-name', name.length < 2 ? 'Please enter your name (at least 2 characters).' : '');
      setErr('err-email', !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Please enter a valid email address.' : '');
      setErr('err-message', msg.length < 10 ? 'Please write at least 10 characters.' : '');

      return ok ? { name, email, topic, msg } : null;
    };

    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        const data = validate();
        if (!data) return;
        const subject = `[NetSec Knowledge] ${data.topic} — ${data.name}`;
        const body = `Name: ${data.name}\nEmail: ${data.email}\nTopic: ${data.topic}\n\n${data.msg}`;
        window.location.href = `mailto:${SITE_CONFIG.author.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        showToast('Opening your email client…');
      };
    }

    if (copyBtn) {
      copyBtn.onclick = () => {
        const data = validate();
        if (!data) return;
        const text = `Subject: [NetSec Knowledge] ${data.topic}\nFrom: ${data.name} <${data.email}>\n\n${data.msg}`;
        copyText(text).then(() => showToast(t('common.toastCopied')));
      };
    }

    // FAQ Accordion
    const faqHost = document.getElementById('contact-faq-host');
    if (faqHost) {
      const faqs = [
        {
          q: { en: 'Can I reuse the lab configurations for studying?', km: 'តើខ្ញុំអាចប្រើគំរូ config ទាំងនេះសម្រាប់ការសិក្សាបានទេ?' },
          a: { en: 'Yes! All CLI snippets and topologies are meant for educational labs (Packet Tracer, GNS3, EVE-NG, local VMs). Always review and adjust credentials and IPs before applying anything outside a lab.', km: 'បាទ/ចាស! គំរូ CLI និង Topology ទាំងអស់ត្រូវបានបង្កើតសម្រាប់ការសិក្សា។ សូមប្តូរពាក្យសម្ងាត់ និង IP ជានិច្ចមុនប្រើប្រាស់ក្រៅមន្ទីរពិសោធន៍។' }
        },
        {
          q: { en: 'How do I add a new Markdown article?', km: 'តើខ្ញុំបន្ថែមអត្ថបទ Markdown ថ្មីយ៉ាងដូចម្តេច?' },
          a: { en: 'Create content/en/articles/your-slug.md (and optionally content/km/articles/your-slug.md), add a short entry to content/articles.json, and it will automatically appear in search, categories, and the articles library.', km: 'បង្កើតឯកសារ content/en/articles/your-slug.md (និង content/km/articles/your-slug.md) រួចបន្ថែមទិន្នន័យសង្ខេបទៅ content/articles.json នោះវានឹងបង្ហាញដោយស្វ័យប្រវត្តិ។' }
        },
        {
          q: { en: 'Does this website collect or store form submissions?', km: 'តើគេហទំព័រនេះរក្សាទុកទិន្នន័យទម្រង់ទំនាក់ទំនងទេ?' },
          a: { en: 'No. NetSec Knowledge is a pure static site with zero backend database. The contact form validates locally and opens your email client or copies the formatted message.', km: 'ទេ។ NetSec Knowledge ជាគេហទំព័រ static គ្មាន backend ឬ database ទេ។ ទម្រង់ទំនាក់ទំនងត្រឹមតែផ្ទៀងផ្ទាត់ ហើយបើកកម្មវិធីអ៊ីមែល ឬចម្លងសារ។' }
        }
      ];
      faqHost.innerHTML = faqs.map((item, i) => `
        <div class="accordion-item${i === 0 ? ' open' : ''}">
          <button type="button" class="accordion-trigger" aria-expanded="${i === 0 ? 'true' : 'false'}">
            <span>${escapeHtml(getLocalized(item.q))}</span>
            ${ICONS.chevronDown}
          </button>
          <div class="accordion-content"><p>${escapeHtml(getLocalized(item.a))}</p></div>
        </div>
      `).join('');
      faqHost.querySelectorAll('.accordion-trigger').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = btn.closest('.accordion-item');
          const open = item.classList.toggle('open');
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
      });
    }
  }

  function routePage() {
    const page = document.body.dataset.page;
    if (page === 'home') renderHome();
    else if (page === 'categories') renderCategories();
    else if (page === 'articles') renderArticlesPage();
    else if (page === 'labs') renderLabsPage();
    else if (page === 'tools') renderToolsPage();
    else if (page === 'contact') renderContactPage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', routePage);
  } else {
    routePage();
  }
  document.addEventListener('netsec:langchange', routePage);
  document.addEventListener('netsec:categoriesloaded', routePage);
})();

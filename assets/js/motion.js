/* ==========================================================================
   NetSec Knowledge — Motion engine (vanilla JS, no dependencies)
   Scroll reveal · hero network canvas · counters · typing · nav indicators
   Honors prefers-reduced-motion and pauses work when hidden / off-screen.
   ========================================================================== */

(function () {
  'use strict';

  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raf = window.requestAnimationFrame.bind(window);
  const isSmall = () => window.matchMedia('(max-width: 768px)').matches;
  const hasIO = 'IntersectionObserver' in window;

  let skipUntil = 0;
  const skipReveal = (ms) => { skipUntil = Math.max(skipUntil, performance.now() + ms); };

  function safe(fn) {
    try { fn(); } catch (err) {
      /* Never let motion break content */
      console.warn('[motion]', err);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Page visibility → pause CSS animations                              */
  /* ------------------------------------------------------------------ */
  document.addEventListener('visibilitychange', () => {
    root.classList.toggle('is-hidden', document.hidden);
  });

  /* ------------------------------------------------------------------ */
  /* Header: scrolled state (rAF throttled, passive)                     */
  /* ------------------------------------------------------------------ */
  function initHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;
    let ticking = false;
    const update = () => {
      ticking = false;
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; raf(update); }
    }, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------ */
  /* Nav: sliding active indicator                                       */
  /* ------------------------------------------------------------------ */
  function initNavIndicator() {
    const nav = document.querySelector('.primary-nav');
    if (!nav) return;
    let ind = nav.querySelector('.nav-indicator');
    if (!ind) {
      ind = document.createElement('span');
      ind.className = 'nav-indicator';
      ind.setAttribute('aria-hidden', 'true');
      nav.appendChild(ind);
    }
    const links = () => Array.from(nav.querySelectorAll('.nav-link'));
    const activeLink = () => nav.querySelector('.nav-link.active');

    function moveTo(link, instant) {
      if (!link || !nav.offsetParent) { ind.style.opacity = '0'; return; }
      const n = nav.getBoundingClientRect();
      const l = link.getBoundingClientRect();
      if (instant) ind.classList.add('no-anim');
      ind.style.width = Math.max(0, l.width - 20) + 'px';
      ind.style.transform = 'translateX(' + (l.left - n.left + 10) + 'px)';
      ind.style.opacity = '1';
      if (instant) { void ind.offsetWidth; ind.classList.remove('no-anim'); }
    }

    const reset = (instant) => moveTo(activeLink(), instant);
    links().forEach((a) => {
      a.addEventListener('mouseenter', () => moveTo(a));
      a.addEventListener('focus', () => moveTo(a));
    });
    nav.addEventListener('mouseleave', () => reset());
    nav.addEventListener('focusout', () => reset());

    reset(true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => reset(true));
    let t = 0;
    window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => reset(true), 120); });
    document.addEventListener('netsec:langchange', () => setTimeout(() => reset(true), 60));
  }

  /* ------------------------------------------------------------------ */
  /* Nav: Categories dropdown (hover / focus, keyboard accessible)       */
  /* ------------------------------------------------------------------ */
  function initDropdown() {
    const nav = document.querySelector('.primary-nav');
    const link = nav && nav.querySelector('a[href$="categories/index.html"]');
    if (!link || link.parentElement.classList.contains('nav-item')) return;
    const { CATEGORIES, resolvePath } = window.NETSEC;
    const { ICONS } = window.NETSEC_APP;
    const { getLocalized } = window.NETSEC_I18N;
    const { escapeHtml } = window.NETSEC_MD;
    const hrefs = { 'practical-labs': 'labs/index.html', 'tools-resources': 'tools/index.html' };

    const wrap = document.createElement('div');
    wrap.className = 'nav-item has-dropdown';
    link.parentNode.insertBefore(wrap, link);
    wrap.appendChild(link);
    link.setAttribute('aria-haspopup', 'true');
    link.setAttribute('aria-expanded', 'false');

    const panel = document.createElement('div');
    panel.className = 'nav-dropdown';
    panel.setAttribute('role', 'menu');
    wrap.appendChild(panel);

    const draw = () => {
      panel.innerHTML = CATEGORIES.map((c) => {
        const href = hrefs[c.id] || ('articles/index.html?category=' + c.id);
        return '<a role="menuitem" class="nav-dropdown-link" href="' + escapeHtml(resolvePath(href)) + '">' +
          '<span class="nav-dd-icon">' + (ICONS[c.icon] || '') + '</span>' +
          '<span><strong>' + escapeHtml(getLocalized(c.name).split(' (')[0]) + '</strong><small>' + escapeHtml(getLocalized(c.desc)) + '</small></span></a>';
      }).join('');
    };
    draw();
    document.addEventListener('netsec:langchange', draw);
    document.addEventListener('netsec:categoriesloaded', draw);

    const setExpanded = (v) => link.setAttribute('aria-expanded', v ? 'true' : 'false');
    wrap.addEventListener('mouseenter', () => setExpanded(true));
    wrap.addEventListener('mouseleave', () => setExpanded(false));
    wrap.addEventListener('focusin', () => setExpanded(true));
    wrap.addEventListener('focusout', (e) => { if (!wrap.contains(e.relatedTarget)) setExpanded(false); });
    wrap.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { setExpanded(false); if (document.activeElement) document.activeElement.blur(); }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Scroll reveal                                                       */
  /* ------------------------------------------------------------------ */
  const RULES = [
    ['.section-head', 'up'],
    ['main .grid-4 > *', 'up', 'grid'],
    ['main .grid-3 > *', 'up', 'grid'],
    ['main .grid-2 > *', 'sides', 'grid'],
    ['.subcategory-grid > *', 'up', 'grid'],
    ['.cmd-list > *', 'up', 'grid'],
    ['.latest-item', 'up', 'seq'],
    ['.cli-panel', 'up'],
    ['.cta-banner', 'up'],
    ['.calc-card', 'up'],
    ['.about-hero-card', 'up'],
    ['.filter-toolbar', 'up'],
    ['.contact-layout > :first-child', 'left'],
    ['.contact-layout > :last-child', 'right'],
    ['.article-header-inner', 'up'],
    ['.article-cover-frame', 'up'],
    ['.toc-sidebar', 'right'],
    ['.prose', 'fade'],
    ['.author-bio-card', 'up'],
    ['.article-pager', 'up'],
    ['.footer-grid > *', 'up', 'grid']
  ];
  const EXCLUDE = '.hero, .page-hero, .site-header, .mobile-drawer, .modal-backdrop, .category-nav';

  let revealIO = null;

  function reveal(el, instant) {
    if (el.classList.contains('is-in')) return;
    if (instant) el.classList.add('rv-instant');
    el.classList.add('is-in');
    const delay = (parseInt(el.style.getPropertyValue('--i'), 10) || 0) * 70;
    setTimeout(() => {
      /* Done: hand control back to the component's own hover transitions */
      el.classList.remove('rv', 'is-in', 'rv-instant');
      el.removeAttribute('data-rv');
      el.style.removeProperty('--i');
      el.dataset.rvDone = '1';
    }, instant ? 50 : 760 + delay);
  }

  function tag(el, type, idx) {
    if (el.dataset.rv || el.dataset.rvDone || el.closest(EXCLUDE)) return;
    el.dataset.rv = type;
    el.classList.add('rv');
    el.style.setProperty('--i', String(Math.min(idx, 5)));
    revealIO.observe(el);
  }

  function scan() {
    if (!revealIO || performance.now() < skipUntil) return;
    RULES.forEach((rule) => {
      const [sel, type, mode] = rule;
      document.querySelectorAll(sel).forEach((el, i) => {
        if (el.dataset.rv || el.dataset.rvDone) return;
        let idx = 0;
        let kind = type;
        if (mode === 'grid' || type === 'sides') {
          const parent = el.parentElement;
          const sibs = Array.prototype.indexOf.call(parent.children, el);
          const cols = Math.max(1, getComputedStyle(parent).gridTemplateColumns.split(' ').length);
          idx = sibs % cols;
          if (type === 'sides') kind = cols > 1 ? (sibs % 2 === 0 ? 'left' : 'right') : 'up';
        } else if (mode === 'seq') {
          idx = i;
        }
        tag(el, kind, idx);
      });
    });
  }

  function initReveal() {
    if (reduce || !hasIO) return;
    revealIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const el = e.target;
        if (e.isIntersecting) {
          revealIO.unobserve(el);
          reveal(el, false);
        } else if (e.boundingClientRect.top < 0) {
          /* Already scrolled past (e.g. deep link) – show without animating */
          revealIO.unobserve(el);
          reveal(el, true);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });

    scan();

    let pending = false;
    const mo = new MutationObserver((muts) => {
      if (pending) return;
      if (!muts.some((m) => m.target.nodeType === 1 && !m.target.closest('.modal-backdrop, .toast'))) return;
      pending = true;
      raf(() => { pending = false; scan(); initTocIndicator(); });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    /* Re-renders caused by language / filter / typing must not replay */
    document.addEventListener('netsec:langchange', () => skipReveal(1600));
    document.addEventListener('input', () => skipReveal(900), true);
    document.addEventListener('change', () => skipReveal(900), true);
    document.addEventListener('click', (e) => { if (e.target.closest('button')) skipReveal(700); }, true);

    /* Safety net: nothing should stay invisible */
    setTimeout(() => {
      document.querySelectorAll('.rv:not(.is-in)').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.2 && r.height > 0) reveal(el, true);
      });
    }, 5000);
  }

  /* ------------------------------------------------------------------ */
  /* Animated counters                                                   */
  /* ------------------------------------------------------------------ */
  function initCounters() {
    const els = Array.from(document.querySelectorAll('.stat-value'));
    if (!els.length) return;

    function run(el) {
      const target = parseInt(el.textContent, 10);
      if (isNaN(target) || el._target === target) return;
      el._target = target;
      if (reduce || target === 0) return;
      const start = performance.now();
      const dur = 1100;
      el.dataset.counting = '1';
      el.firstChild.nodeValue = '0';
      const step = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const node = el.firstChild;
        if (node) node.nodeValue = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf(step); else delete el.dataset.counting;
      };
      raf(step);
    }

    const seen = new WeakSet();
    const io = hasIO ? new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { io.unobserve(e.target); seen.add(e.target); run(e.target); }
      });
    }, { threshold: 0.6 }) : null;

    els.forEach((el) => {
      if (io) io.observe(el); else el._target = parseInt(el.textContent, 10);
      /* Values are written by pages.js after fetch: animate the real number */
      new MutationObserver(() => { if (seen.has(el) && !el.dataset.counting) run(el); })
        .observe(el, { childList: true });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Hero: network canvas                                                */
  /* ------------------------------------------------------------------ */
  function initHeroCanvas() {
    const hero = document.querySelector('.hero');
    if (!hero || reduce) return;
    const cv = document.createElement('canvas');
    cv.className = 'hero-canvas';
    cv.setAttribute('aria-hidden', 'true');
    hero.insertBefore(cv, hero.firstChild);
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let w = 1, h = 1, dpr = 1, nodes = [], packets = [];
    let running = false, inView = true, last = 0, rafId = 0, nextPkt = 0;

    const maxDist = () => (isSmall() ? 105 : 150);

    function makeNode() {
      const a = Math.random() * Math.PI * 2;
      const s = 7 + Math.random() * 13;
      return { x: Math.random() * w, y: Math.random() * h, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        r: 1 + Math.random() * 1.3, hub: Math.random() < 0.12, ph: Math.random() * 6.28 };
    }

    function build() {
      const r = hero.getBoundingClientRect();
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(isSmall() ? 26 : 64, (w * h) / 17000));
      while (nodes.length > target) nodes.pop();
      while (nodes.length < target) nodes.push(makeNode());
      nodes.forEach((n) => { if (n.x > w) n.x = Math.random() * w; if (n.y > h) n.y = Math.random() * h; });
      draw(performance.now());
    }

    function step(dt) {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx * dt; n.y += n.vy * dt;
        if (n.x < 0) { n.x = 0; n.vx = Math.abs(n.vx); } else if (n.x > w) { n.x = w; n.vx = -Math.abs(n.vx); }
        if (n.y < 0) { n.y = 0; n.vy = Math.abs(n.vy); } else if (n.y > h) { n.y = h; n.vy = -Math.abs(n.vy); }
      }
    }

    function draw(now) {
      ctx.clearRect(0, 0, w, h);
      const max = maxDist(), max2 = max * max;
      const buckets = [[], [], [], []];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
          const d2 = dx * dx + dy * dy;
          if (d2 < max2) {
            const q = Math.min(3, Math.floor((1 - Math.sqrt(d2) / max) * 4));
            buckets[q].push(nodes[i], nodes[j]);
          }
        }
      }
      ctx.lineWidth = 1;
      const alphas = [0.06, 0.13, 0.22, 0.34];
      for (let q = 0; q < 4; q++) {
        const seg = buckets[q];
        if (!seg.length) continue;
        ctx.strokeStyle = 'rgba(34,211,238,' + alphas[q] + ')';
        ctx.beginPath();
        for (let k = 0; k < seg.length; k += 2) { ctx.moveTo(seg[k].x, seg[k].y); ctx.lineTo(seg[k + 1].x, seg[k + 1].y); }
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(103,232,249,0.75)';
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        ctx.beginPath(); ctx.arc(n.x, n.y, n.hub ? n.r + 1.4 : n.r, 0, 6.2832); ctx.fill();
        if (n.hub) {
          const pulse = 0.5 + 0.5 * Math.sin(now / 900 + n.ph);
          ctx.strokeStyle = 'rgba(34,211,238,' + (0.12 + pulse * 0.25).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(n.x, n.y, 5 + pulse * 5, 0, 6.2832); ctx.stroke();
        }
      }
      /* Packets travelling along live links */
      for (let k = packets.length - 1; k >= 0; k--) {
        const p = packets[k];
        const dx = p.b.x - p.a.x, dy = p.b.y - p.a.y;
        if (dx * dx + dy * dy > max2 * 1.3 || p.t >= 1) { packets.splice(k, 1); continue; }
        const x = p.a.x + dx * p.t, y = p.a.y + dy * p.t;
        ctx.fillStyle = 'rgba(34,211,238,0.16)';
        ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.2832); ctx.fill();
        ctx.fillStyle = 'rgba(165,243,252,0.95)';
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 6.2832); ctx.fill();
      }
    }

    function spawnPacket(now) {
      if (now < nextPkt || packets.length >= (isSmall() ? 2 : 4) || nodes.length < 2) return;
      nextPkt = now + 900 + Math.random() * 900;
      const a = nodes[Math.floor(Math.random() * nodes.length)];
      const max = maxDist();
      for (let tries = 0; tries < 8; tries++) {
        const b = nodes[Math.floor(Math.random() * nodes.length)];
        const dx = a.x - b.x, dy = a.y - b.y;
        if (b !== a && dx * dx + dy * dy < max * max) { packets.push({ a, b, t: 0 }); return; }
      }
    }

    function frame(now) {
      if (!running) return;
      rafId = raf(frame);
      if (isSmall() && now - last < 33) return; /* ~30fps on phones */
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      step(dt);
      spawnPacket(now);
      for (let k = 0; k < packets.length; k++) packets[k].t += dt * 0.75;
      draw(now);
    }

    function start() {
      if (running || document.hidden || !inView) return;
      running = true; last = performance.now(); rafId = raf(frame);
    }
    function stop() { running = false; cancelAnimationFrame(rafId); }

    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    if (hasIO) {
      new IntersectionObserver((es) => {
        inView = es[0].isIntersecting;
        hero.classList.toggle('is-offscreen', !inView);
        if (inView) start(); else stop();
      }, { threshold: 0 }).observe(hero);
    }

    let rt = 0;
    const onResize = () => { clearTimeout(rt); rt = setTimeout(build, 160); };
    if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(hero);
    else window.addEventListener('resize', onResize);

    build();
    start();
  }

  /* ------------------------------------------------------------------ */
  /* Hero terminal typing                                                */
  /* ------------------------------------------------------------------ */
  function initTyping() {
    const el = document.getElementById('hero-typed');
    if (!el) return;
    const cmds = [
      'show ip ospf neighbor',
      'nmap -sV --top-ports 100 10.10.20.0/24',
      'sudo ufw status verbose',
      '/ip firewall filter print stats',
      'sudo tail -f /var/ossec/logs/alerts/alerts.json'
    ];
    const node = document.createTextNode('');
    el.appendChild(node);
    if (reduce) { node.nodeValue = cmds[0]; return; }

    let ci = 0, n = 0, mode = 'type', vis = true;
    if (hasIO) new IntersectionObserver((es) => { vis = es[0].isIntersecting; }).observe(el.parentElement);

    function tick() {
      if (document.hidden || !vis) { setTimeout(tick, 400); return; }
      const cmd = cmds[ci];
      if (mode === 'type') {
        n++; node.nodeValue = cmd.slice(0, n);
        if (n >= cmd.length) { mode = 'erase'; setTimeout(tick, 2100); return; }
        setTimeout(tick, 42 + Math.random() * 48);
      } else {
        n--; node.nodeValue = cmd.slice(0, Math.max(0, n));
        if (n <= 0) { mode = 'type'; ci = (ci + 1) % cmds.length; setTimeout(tick, 380); return; }
        setTimeout(tick, 16);
      }
    }
    setTimeout(tick, 900);
  }

  /* CLI panel: lines appear one by one when scrolled into view */
  function initCliTyping() {
    const body = document.getElementById('home-cli-body');
    if (!body || reduce || !hasIO) return;
    const prepare = () => {
      const code = body.querySelector('pre code');
      if (!code || code.dataset.lines) return;
      code.dataset.lines = '1';
      const lines = code.innerHTML.split('\n');
      code.innerHTML = lines.map((l, i) =>
        '<span class="cli-ln" style="--d:' + (i * 90) + 'ms">' + (l || ' ') +
        (i === lines.length - 1 ? '<span class="term-caret" aria-hidden="true"></span>' : '') + '</span>'
      ).join('');
    };
    new MutationObserver(prepare).observe(body, { childList: true });
    prepare();
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting) { body.classList.add('cli-play'); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(body);
  }

  /* ------------------------------------------------------------------ */
  /* Article: TOC indicator, anchor flash, copy flash                    */
  /* ------------------------------------------------------------------ */
  function initTocIndicator() {
    const list = document.querySelector('.toc-list');
    if (!list || list.querySelector('.toc-indicator')) return;
    const ind = document.createElement('li');
    ind.className = 'toc-indicator';
    ind.setAttribute('aria-hidden', 'true');
    list.appendChild(ind);
    list.classList.add('has-ind');

    const place = () => {
      const a = list.querySelector('.toc-link.active');
      if (!a) { ind.style.opacity = '0'; return; }
      const lr = list.getBoundingClientRect(), ar = a.getBoundingClientRect();
      if (!ar.height) return;
      ind.style.height = ar.height + 'px';
      ind.style.transform = 'translateY(' + (ar.top - lr.top) + 'px)';
      ind.style.opacity = '1';
    };
    new MutationObserver(place).observe(list, { attributes: true, attributeFilter: ['class'], subtree: true });
    place();
  }

  function initClickEffects() {
    document.addEventListener('click', (e) => {
      const copy = e.target.closest('.copy-btn');
      if (copy) {
        const block = copy.closest('.code-block');
        if (block) {
          block.classList.add('copy-flash');
          setTimeout(() => block.classList.remove('copy-flash'), 700);
        }
        return;
      }
      const a = e.target.closest('a[href^="#"]');
      if (a && a.getAttribute('href').length > 1) {
        let id = a.getAttribute('href').slice(1);
        try { id = decodeURIComponent(id); } catch (_) { /* keep raw */ }
        const target = document.getElementById(id);
        if (target) {
          target.classList.remove('target-flash');
          void target.offsetWidth;
          target.classList.add('target-flash');
          setTimeout(() => target.classList.remove('target-flash'), 1900);
        }
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                                */
  /* ------------------------------------------------------------------ */
  function boot() {
    safe(initHeader);
    safe(initDropdown);
    safe(initNavIndicator);
    safe(initTyping);
    safe(initCounters);
    safe(initCliTyping);
    safe(initHeroCanvas);
    safe(initClickEffects);
    safe(initReveal);
    safe(initTocIndicator);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* ==========================================================================
   NetSec Knowledge — Public REST API Client (Stage 8)
   Connects the static frontend to the PHP/MySQL backend using Vanilla fetch().
   Contains ZERO admin or database credentials.
   ========================================================================== */

(function () {
  'use strict';

  function getApiBase() {
    const cfg = (window.NETSEC && window.NETSEC.SITE_CONFIG) || {};
    return String(cfg.apiBaseUrl || '').replace(/\/+$/, '');
  }

  function isApiEnabled() {
    return getApiBase() !== '';
  }

  function resolveApiImage(path) {
    if (!path) return '';
    if (/^https?:\/\//i.test(path)) return path;
    const base = getApiBase();
    const clean = String(path).replace(/^\/+/, '');
    return base ? `${base}/${clean}` : clean;
  }

  async function requestJson(endpoint, timeoutMs = 4000) {
    const base = getApiBase();
    if (!base) throw new Error('API base URL is not configured.');

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(`${base}${endpoint}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  async function fetchCategories(lang = 'en') {
    return requestJson(`/api/categories.php?lang=${encodeURIComponent(lang)}`);
  }

  async function fetchLessons({ lang = 'en', category = '', search = '', page = 1, limit = 50 } = {}) {
    const params = new URLSearchParams({ lang, page: String(page), limit: String(limit) });
    if (category && category !== 'all') params.set('category', category);
    if (search) params.set('search', search);
    return requestJson(`/api/lessons.php?${params.toString()}`);
  }

  async function fetchLessonBySlug(slug, lang = 'en') {
    const params = new URLSearchParams({ slug, lang });
    return requestJson(`/api/lesson.php?${params.toString()}`);
  }

  /**
   * Convert an API lesson record into the frontend article card shape.
   */
  function normalizeApiLesson(item) {
    const catSlug = (item.category && item.category.slug) || 'networking';
    const mappedCat = catSlug === 'cybersecurity' ? 'general-security' : catSlug;

    return {
      slug: item.slug,
      source: 'api',
      hasStaticPage: false,
      category: mappedCat,
      subcategory: catSlug,
      title: {
        en: item.title_en || item.title || item.slug,
        km: item.title_km || item.title_en || item.title || item.slug,
      },
      description: {
        en: item.excerpt_en || item.excerpt || '',
        km: item.excerpt_km || item.excerpt_en || item.excerpt || '',
      },
      author: item.author || 'Admin',
      date: String(item.published_at || item.created_at || '').slice(0, 10),
      readingTime: 6,
      difficulty: 'intermediate',
      featured: true,
      image: item.featured_image ? resolveApiImage(item.featured_image) : 'assets/images/cover-security.jpg',
      tags: [catSlug, 'backend'],
    };
  }

  window.NETSEC_API = {
    getApiBase,
    isApiEnabled,
    resolveApiImage,
    fetchCategories,
    fetchLessons,
    fetchLessonBySlug,
    normalizeApiLesson,
  };
})();

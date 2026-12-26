/* ==========================================================================
   NetSec Knowledge — Standalone Frontend fetch() Integration Examples
   Safe public REST API usage (zero admin/database credentials).
   ========================================================================== */

const API_BASE = 'http://127.0.0.1:8080'; // Replace with https://your-site.infinityfreeapp.com on deploy

// 1. Load all categories (English or Khmer)
async function loadCategories(lang = 'en') {
  const res = await fetch(`${API_BASE}/api/categories.php?lang=${encodeURIComponent(lang)}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.error);
  return json.data;
}

// 2. Load published lessons with search, category filter, and pagination
async function loadPublishedLessons({ lang = 'en', category = '', search = '', page = 1, limit = 10 } = {}) {
  const params = new URLSearchParams({ lang, page: String(page), limit: String(limit) });
  if (category) params.set('category', category);
  if (search) params.set('search', search);

  const res = await fetch(`${API_BASE}/api/lessons.php?${params.toString()}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.error);
  return json; // { data: [...], pagination: { page, limit, total, total_pages } }
}

// 3. Load one published lesson by slug (including sanitized HTML content & related lessons)
async function loadLessonDetail(slug, lang = 'en') {
  const params = new URLSearchParams({ slug, lang });
  const res = await fetch(`${API_BASE}/api/lesson.php?${params.toString()}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.error);
  return json.data;
}

// 4. Build full image URL for lesson thumbnails
function getLessonImageUrl(featuredImage) {
  if (!featuredImage) return './assets/images/cover-security.jpg';
  return `${API_BASE}/${featuredImage.replace(/^\/+/, '')}`;
}

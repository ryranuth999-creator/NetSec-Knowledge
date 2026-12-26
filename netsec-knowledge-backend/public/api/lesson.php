<?php
/**
 * NetSec Knowledge — Public REST API: Single Published Lesson (Stage 7)
 *
 * GET /api/lesson.php?slug=example&lang=en
 */

declare(strict_types=1);

define('NETSEC_APP', true);

require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/functions.php';
require_once __DIR__ . '/../../includes/sanitizer.php';

applyCorsHeaders(['GET', 'OPTIONS']);

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    jsonError('Method not allowed. Use GET.', 405);
}

$slug = trim((string) ($_GET['slug'] ?? ''));
$lang = (($_GET['lang'] ?? 'en') === 'km') ? 'km' : 'en';

if ($slug === '' || !preg_match('/^[a-z0-9-]+$/', $slug)) {
    jsonError('A valid lesson slug parameter is required.', 400);
}

try {
    $pdo = getDBConnection();

    $stmt = $pdo->prepare(
        "SELECT l.id, l.category_id, l.slug, l.title_en, l.title_km,
                l.excerpt_en, l.excerpt_km, l.content_en, l.content_km,
                l.featured_image, l.published_at, l.created_at, l.updated_at,
                c.name_en AS category_name_en, c.name_km AS category_name_km, c.slug AS category_slug,
                a.username AS author
         FROM lessons l
         INNER JOIN categories c ON c.id = l.category_id
         INNER JOIN admins a ON a.id = l.admin_id
         WHERE l.slug = :slug AND l.status = 'published'
         LIMIT 1"
    );
    $stmt->execute([':slug' => $slug]);
    $row = $stmt->fetch();

    if (!$row) {
        jsonError('Lesson not found.', 404);
    }

    // Defense-in-depth HTML sanitization before returning content
    $contentEn = sanitizeLessonHtml((string) $row['content_en']);
    $contentKm = sanitizeLessonHtml((string) $row['content_km']);

    $plainWords = str_word_count(strip_tags($contentEn));
    $readingTime = max(2, (int) round($plainWords / 180));

    // Fetch up to 3 related published lessons in the same category
    $relStmt = $pdo->prepare(
        "SELECT id, slug, title_en, title_km, excerpt_en, excerpt_km, featured_image, published_at
         FROM lessons
         WHERE category_id = :cat_id AND id != :id AND status = 'published'
         ORDER BY COALESCE(published_at, created_at) DESC
         LIMIT 3"
    );
    $relStmt->execute([
        ':cat_id' => (int) $row['category_id'],
        ':id'     => (int) $row['id'],
    ]);
    $related = array_map(static function (array $r) use ($lang): array {
        return [
            'id'             => (int) $r['id'],
            'slug'           => (string) $r['slug'],
            'title'          => (string) ($lang === 'km' ? $r['title_km'] : $r['title_en']),
            'excerpt'        => (string) ($lang === 'km' ? $r['excerpt_km'] : $r['excerpt_en']),
            'featured_image' => $r['featured_image'] ?: null,
            'published_at'   => $r['published_at'],
        ];
    }, $relStmt->fetchAll());

    jsonResponse([
        'success' => true,
        'lang'    => $lang,
        'data'    => [
            'id'             => (int) $row['id'],
            'slug'           => (string) $row['slug'],
            'title'          => (string) ($lang === 'km' ? $row['title_km'] : $row['title_en']),
            'excerpt'        => (string) ($lang === 'km' ? $row['excerpt_km'] : $row['excerpt_en']),
            'content'        => $lang === 'km' ? $contentKm : $contentEn,
            'title_en'       => (string) $row['title_en'],
            'title_km'       => (string) $row['title_km'],
            'excerpt_en'     => (string) $row['excerpt_en'],
            'excerpt_km'     => (string) $row['excerpt_km'],
            'content_en'     => $contentEn,
            'content_km'     => $contentKm,
            'featured_image' => $row['featured_image'] ?: null,
            'reading_time'   => $readingTime,
            'author'         => (string) $row['author'],
            'published_at'   => $row['published_at'],
            'created_at'     => $row['created_at'],
            'updated_at'     => $row['updated_at'],
            'category'       => [
                'id'      => (int) $row['category_id'],
                'slug'    => (string) $row['category_slug'],
                'name'    => (string) ($lang === 'km' ? $row['category_name_km'] : $row['category_name_en']),
                'name_en' => (string) $row['category_name_en'],
                'name_km' => (string) $row['category_name_km'],
            ],
            'related_lessons' => $related,
        ],
    ], 200);
} catch (Throwable $e) {
    error_log('[API lesson.php] ' . $e->getMessage());
    jsonError('Unable to load lesson right now.', 500);
}

<?php
/**
 * NetSec Knowledge — Public REST API: Categories List (Stage 7)
 *
 * GET /api/categories.php?lang=en
 */

declare(strict_types=1);

define('NETSEC_APP', true);

require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/functions.php';

applyCorsHeaders(['GET', 'OPTIONS']);

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    jsonError('Method not allowed. Use GET.', 405);
}

try {
    $pdo = getDBConnection();
    $lang = (($_GET['lang'] ?? 'en') === 'km') ? 'km' : 'en';

    $stmt = $pdo->query(
        "SELECT c.id, c.name_en, c.name_km, c.slug, c.created_at,
                COUNT(l.id) AS published_lessons
         FROM categories c
         LEFT JOIN lessons l ON l.category_id = c.id AND l.status = 'published'
         GROUP BY c.id
         ORDER BY c.id ASC"
    );

    $items = array_map(static function (array $row) use ($lang): array {
        return [
            'id'                => (int) $row['id'],
            'slug'              => (string) $row['slug'],
            'name'              => (string) ($lang === 'km' ? $row['name_km'] : $row['name_en']),
            'name_en'           => (string) $row['name_en'],
            'name_km'           => (string) $row['name_km'],
            'published_lessons' => (int) $row['published_lessons'],
        ];
    }, $stmt->fetchAll());

    jsonResponse([
        'success' => true,
        'lang'    => $lang,
        'data'    => $items,
    ], 200);
} catch (Throwable $e) {
    error_log('[API categories.php] ' . $e->getMessage());
    jsonError('Unable to load categories right now.', 500);
}

<?php
/**
 * NetSec Knowledge — Public REST API: Published Lessons List (Stage 7)
 *
 * GET /api/lessons.php
 * Query params:
 *   - lang:     en | km (default: en)
 *   - category: category slug or numeric ID
 *   - search:   keyword (also accepts `q`)
 *   - page:     page number (default: 1)
 *   - limit:    items per page (1..50, default: 10)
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

    $lang     = (($_GET['lang'] ?? 'en') === 'km') ? 'km' : 'en';
    $category = trim((string) ($_GET['category'] ?? ''));
    $search   = trim((string) ($_GET['search'] ?? $_GET['q'] ?? ''));
    $page     = max(1, (int) ($_GET['page'] ?? 1));
    $limit    = min(50, max(1, (int) ($_GET['limit'] ?? 10)));

    $where  = ["l.status = 'published'"];
    $params = [];

    if ($category !== '' && $category !== 'all') {
        if (ctype_digit($category)) {
            $where[] = 'c.id = :cat_id';
            $params[':cat_id'] = (int) $category;
        } else {
            $where[] = 'c.slug = :cat_slug';
            $params[':cat_slug'] = $category;
        }
    }

    if ($search !== '') {
        $where[] = '(l.title_en LIKE :q1 OR l.title_km LIKE :q2 OR l.excerpt_en LIKE :q3 OR l.excerpt_km LIKE :q4 OR l.slug LIKE :q5)';
        $like = '%' . $search . '%';
        $params[':q1'] = $like;
        $params[':q2'] = $like;
        $params[':q3'] = $like;
        $params[':q4'] = $like;
        $params[':q5'] = $like;
    }

    $whereSql = 'WHERE ' . implode(' AND ', $where);

    $countSql = "SELECT COUNT(*)
                 FROM lessons l
                 INNER JOIN categories c ON c.id = l.category_id
                 {$whereSql}";
    $countStmt = $pdo->prepare($countSql);
    $countStmt->execute($params);
    $total = (int) $countStmt->fetchColumn();
    $totalPages = max(1, (int) ceil($total / $limit));
    $page = min($page, $totalPages);
    $offset = ($page - 1) * $limit;

    $sql = "SELECT l.id, l.slug, l.title_en, l.title_km, l.excerpt_en, l.excerpt_km,
                   l.featured_image, l.published_at, l.created_at, l.updated_at,
                   c.id AS category_id, c.name_en AS category_name_en, c.name_km AS category_name_km, c.slug AS category_slug,
                   a.username AS author
            FROM lessons l
            INNER JOIN categories c ON c.id = l.category_id
            INNER JOIN admins a ON a.id = l.admin_id
            {$whereSql}
            ORDER BY COALESCE(l.published_at, l.created_at) DESC, l.id DESC
            LIMIT :limit OFFSET :offset";

    $stmt = $pdo->prepare($sql);
    foreach ($params as $k => $v) {
        $stmt->bindValue($k, $v, is_int($v) ? PDO::PARAM_INT : PDO::PARAM_STR);
    }
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();

    $rows = $stmt->fetchAll();
    $items = array_map(static function (array $row) use ($lang): array {
        return [
            'id'             => (int) $row['id'],
            'slug'           => (string) $row['slug'],
            'title'          => (string) ($lang === 'km' ? $row['title_km'] : $row['title_en']),
            'excerpt'        => (string) ($lang === 'km' ? $row['excerpt_km'] : $row['excerpt_en']),
            'title_en'       => (string) $row['title_en'],
            'title_km'       => (string) $row['title_km'],
            'excerpt_en'     => (string) $row['excerpt_en'],
            'excerpt_km'     => (string) $row['excerpt_km'],
            'featured_image' => $row['featured_image'] ?: null,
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
        ];
    }, $rows);

    jsonResponse([
        'success'    => true,
        'lang'       => $lang,
        'data'       => $items,
        'pagination' => [
            'page'        => $page,
            'limit'       => $limit,
            'total'       => $total,
            'total_pages' => $totalPages,
        ],
    ], 200);
} catch (Throwable $e) {
    error_log('[API lessons.php] ' . $e->getMessage());
    jsonError('Unable to load lessons right now.', 500);
}

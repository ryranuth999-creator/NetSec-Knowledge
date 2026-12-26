<?php
/**
 * NetSec Knowledge — Protected Admin REST API: Categories CRUD (Stage 7)
 *
 * Requires authenticated admin session + X-CSRF-Token on write methods.
 *   GET    /api/admin/categories.php       -> List all categories
 *   POST   /api/admin/categories.php       -> Create category
 *   PUT    /api/admin/categories.php?id=1  -> Update category
 *   DELETE /api/admin/categories.php?id=1  -> Delete category (if unused)
 */

declare(strict_types=1);

define('NETSEC_APP', true);

require_once __DIR__ . '/../../../config/config.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/functions.php';
require_once __DIR__ . '/../../../includes/auth.php';
require_once __DIR__ . '/../../../includes/csrf.php';

requireAdminApi();
$pdo = getDBConnection();
$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));

if (in_array($method, ['POST', 'PUT', 'DELETE'], true) && !verifyCsrfToken()) {
    jsonError('Invalid CSRF token.', 403);
}

$rawBody = file_get_contents('php://input');
$payload = is_string($rawBody) && $rawBody !== '' ? json_decode($rawBody, true) : [];
if (!is_array($payload)) {
    jsonError('Invalid JSON request body.', 400);
}

try {
    if ($method === 'GET') {
        $rows = $pdo->query(
            'SELECT c.id, c.name_en, c.name_km, c.slug, COUNT(l.id) AS lesson_count
             FROM categories c
             LEFT JOIN lessons l ON l.category_id = c.id
             GROUP BY c.id
             ORDER BY c.id ASC'
        )->fetchAll();
        jsonResponse(['success' => true, 'data' => $rows], 200);
    }

    if ($method === 'POST') {
        $nameEn = trim((string) ($payload['name_en'] ?? ''));
        $nameKm = trim((string) ($payload['name_km'] ?? '')) ?: $nameEn;
        $slug   = slugify((string) ($payload['slug'] ?? '') ?: $nameEn);

        if ($nameEn === '') {
            jsonError('name_en is required.', 422);
        }

        $stmt = $pdo->prepare('INSERT INTO categories (name_en, name_km, slug) VALUES (:en, :km, :slug)');
        $stmt->execute([':en' => $nameEn, ':km' => $nameKm, ':slug' => $slug]);

        jsonResponse(['success' => true, 'id' => (int) $pdo->lastInsertId(), 'slug' => $slug], 201);
    }

    $id = (int) ($_GET['id'] ?? $payload['id'] ?? 0);
    if ($id <= 0) {
        jsonError('Valid category id is required.', 400);
    }

    if ($method === 'PUT') {
        $nameEn = trim((string) ($payload['name_en'] ?? ''));
        $nameKm = trim((string) ($payload['name_km'] ?? '')) ?: $nameEn;
        $slug   = slugify((string) ($payload['slug'] ?? '') ?: $nameEn);

        if ($nameEn === '') {
            jsonError('name_en is required.', 422);
        }

        $stmt = $pdo->prepare('UPDATE categories SET name_en = :en, name_km = :km, slug = :slug WHERE id = :id');
        $stmt->execute([':en' => $nameEn, ':km' => $nameKm, ':slug' => $slug, ':id' => $id]);

        jsonResponse(['success' => true, 'id' => $id, 'slug' => $slug], 200);
    }

    if ($method === 'DELETE') {
        $cnt = $pdo->prepare('SELECT COUNT(*) FROM lessons WHERE category_id = :id');
        $cnt->execute([':id' => $id]);
        if ((int) $cnt->fetchColumn() > 0) {
            jsonError('Cannot delete category while lessons are assigned to it.', 409);
        }

        $del = $pdo->prepare('DELETE FROM categories WHERE id = :id');
        $del->execute([':id' => $id]);
        jsonResponse(['success' => true, 'deleted_id' => $id], 200);
    }

    jsonError('Method not allowed.', 405);
} catch (PDOException $ex) {
    if ($ex->getCode() === '23000') {
        jsonError('Duplicate category slug.', 409);
    }
    error_log('[Admin API categories.php] ' . $ex->getMessage());
    jsonError('Database operation failed.', 500);
}

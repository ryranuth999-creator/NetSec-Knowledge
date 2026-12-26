<?php
/**
 * NetSec Knowledge — Protected Admin REST API: Lessons CRUD (Stage 7)
 *
 * Requires authenticated admin session + X-CSRF-Token on write methods.
 *   GET    /api/admin/lessons.php             -> List all lessons (draft + published)
 *   POST   /api/admin/lessons.php             -> Create lesson
 *   PUT    /api/admin/lessons.php?id=1        -> Update lesson
 *   PATCH  /api/admin/lessons.php?id=1        -> Publish / Unpublish lesson
 *   DELETE /api/admin/lessons.php?id=1        -> Delete lesson
 */

declare(strict_types=1);

define('NETSEC_APP', true);

require_once __DIR__ . '/../../../config/config.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/functions.php';
require_once __DIR__ . '/../../../includes/auth.php';
require_once __DIR__ . '/../../../includes/csrf.php';
require_once __DIR__ . '/../../../includes/sanitizer.php';
require_once __DIR__ . '/../../../includes/uploader.php';

$admin = requireAdminApi();
$pdo = getDBConnection();
$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));

// Require CSRF token on all state-changing HTTP methods
if (in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE'], true) && !verifyCsrfToken()) {
    jsonError('Invalid CSRF token.', 403);
}

$rawBody = file_get_contents('php://input');
$payload = is_string($rawBody) && $rawBody !== '' ? json_decode($rawBody, true) : [];
if (!is_array($payload)) {
    jsonError('Invalid JSON request body.', 400);
}

try {
    if ($method === 'GET') {
        $stmt = $pdo->query(
            'SELECT l.id, l.category_id, l.title_en, l.title_km, l.slug, l.status,
                    l.featured_image, l.published_at, l.updated_at, c.name_en AS category_name
             FROM lessons l
             INNER JOIN categories c ON c.id = l.category_id
             ORDER BY l.updated_at DESC'
        );
        jsonResponse(['success' => true, 'data' => $stmt->fetchAll()], 200);
    }

    if ($method === 'POST') {
        $categoryId = (int) ($payload['category_id'] ?? 0);
        $titleEn    = trim((string) ($payload['title_en'] ?? ''));
        $titleKm    = trim((string) ($payload['title_km'] ?? '')) ?: $titleEn;
        $slug       = slugify((string) ($payload['slug'] ?? '') ?: $titleEn);
        $excerptEn  = trim((string) ($payload['excerpt_en'] ?? ''));
        $excerptKm  = trim((string) ($payload['excerpt_km'] ?? '')) ?: $excerptEn;
        $contentEn  = sanitizeLessonHtml((string) ($payload['content_en'] ?? ''));
        $contentKm  = sanitizeLessonHtml((string) ($payload['content_km'] ?? '')) ?: $contentEn;
        $status     = ($payload['status'] ?? 'draft') === 'published' ? 'published' : 'draft';
        $image      = trim((string) ($payload['featured_image'] ?? ''));

        if ($categoryId <= 0 || $titleEn === '' || $excerptEn === '' || $contentEn === '') {
            jsonError('Missing required lesson fields (category_id, title_en, excerpt_en, content_en).', 422);
        }

        $stmt = $pdo->prepare(
            'INSERT INTO lessons
                (category_id, admin_id, title_en, title_km, slug, excerpt_en, excerpt_km, content_en, content_km, featured_image, status, published_at)
             VALUES
                (:cat, :admin, :ten, :tkm, :slug, :een, :ekm, :cen, :ckm, :img, :st, :pub)'
        );
        $stmt->execute([
            ':cat'   => $categoryId,
            ':admin' => $admin['id'],
            ':ten'   => $titleEn,
            ':tkm'   => $titleKm,
            ':slug'  => $slug,
            ':een'   => $excerptEn,
            ':ekm'   => $excerptKm,
            ':cen'   => $contentEn,
            ':ckm'   => $contentKm,
            ':img'   => $image !== '' ? $image : null,
            ':st'    => $status,
            ':pub'   => $status === 'published' ? date('Y-m-d H:i:s') : null,
        ]);

        jsonResponse([
            'success' => true,
            'id'      => (int) $pdo->lastInsertId(),
            'slug'    => $slug,
        ], 201);
    }

    $id = (int) ($_GET['id'] ?? $payload['id'] ?? 0);
    if ($id <= 0) {
        jsonError('Valid lesson id is required.', 400);
    }

    if ($method === 'PATCH') {
        $status = ($payload['status'] ?? '') === 'published' ? 'published' : 'draft';
        $stmt = $pdo->prepare(
            "UPDATE lessons
             SET status = :st,
                 published_at = CASE WHEN :st2 = 'published' AND published_at IS NULL THEN NOW() ELSE published_at END
             WHERE id = :id"
        );
        $stmt->execute([':st' => $status, ':st2' => $status, ':id' => $id]);
        if ($stmt->rowCount() === 0) {
            jsonError('Lesson not found or status unchanged.', 404);
        }
        jsonResponse(['success' => true, 'id' => $id, 'status' => $status], 200);
    }

    if ($method === 'PUT') {
        $categoryId = (int) ($payload['category_id'] ?? 0);
        $titleEn    = trim((string) ($payload['title_en'] ?? ''));
        $titleKm    = trim((string) ($payload['title_km'] ?? '')) ?: $titleEn;
        $slug       = slugify((string) ($payload['slug'] ?? '') ?: $titleEn);
        $excerptEn  = trim((string) ($payload['excerpt_en'] ?? ''));
        $excerptKm  = trim((string) ($payload['excerpt_km'] ?? '')) ?: $excerptEn;
        $contentEn  = sanitizeLessonHtml((string) ($payload['content_en'] ?? ''));
        $contentKm  = sanitizeLessonHtml((string) ($payload['content_km'] ?? '')) ?: $contentEn;
        $status     = ($payload['status'] ?? 'draft') === 'published' ? 'published' : 'draft';

        if ($categoryId <= 0 || $titleEn === '' || $excerptEn === '' || $contentEn === '') {
            jsonError('Missing required lesson fields (category_id, title_en, excerpt_en, content_en).', 422);
        }

        $stmt = $pdo->prepare(
            "UPDATE lessons
             SET category_id = :cat, title_en = :ten, title_km = :tkm, slug = :slug,
                 excerpt_en = :een, excerpt_km = :ekm, content_en = :cen, content_km = :ckm,
                 status = :st,
                 published_at = CASE WHEN :st2 = 'published' AND published_at IS NULL THEN NOW() ELSE published_at END
             WHERE id = :id"
        );
        $stmt->execute([
            ':cat'  => $categoryId,
            ':ten'  => $titleEn,
            ':tkm'  => $titleKm,
            ':slug' => $slug,
            ':een'  => $excerptEn,
            ':ekm'  => $excerptKm,
            ':cen'  => $contentEn,
            ':ckm'  => $contentKm,
            ':st'   => $status,
            ':st2'  => $status,
            ':id'   => $id,
        ]);

        jsonResponse(['success' => true, 'id' => $id, 'slug' => $slug], 200);
    }

    if ($method === 'DELETE') {
        $sel = $pdo->prepare('SELECT featured_image FROM lessons WHERE id = :id LIMIT 1');
        $sel->execute([':id' => $id]);
        $row = $sel->fetch();
        if (!$row) {
            jsonError('Lesson not found.', 404);
        }

        $del = $pdo->prepare('DELETE FROM lessons WHERE id = :id');
        $del->execute([':id' => $id]);
        deleteLessonImageIfLocal($row['featured_image'] ?? null);

        jsonResponse(['success' => true, 'deleted_id' => $id], 200);
    }

    jsonError('Method not allowed.', 405);
} catch (PDOException $ex) {
    if ($ex->getCode() === '23000') {
        jsonError('Duplicate slug or invalid foreign key.', 409);
    }
    error_log('[Admin API lessons.php] ' . $ex->getMessage());
    jsonError('Database operation failed.', 500);
}

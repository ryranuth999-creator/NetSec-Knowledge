<?php
/**
 * NetSec Knowledge — Admin Lessons List (Stage 5)
 * Supports search, category filter, status filter, pagination,
 * quick publish/unpublish toggle, and secure CSRF-protected delete.
 */

declare(strict_types=1);

define('NETSEC_APP', true);

require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/functions.php';
require_once __DIR__ . '/../../includes/auth.php';
require_once __DIR__ . '/../../includes/csrf.php';
require_once __DIR__ . '/../../includes/admin_layout.php';

$admin = requireAdmin();
$pdo = getDBConnection();

$flashSuccess = '';
$flashError = '';

if (($_GET['msg'] ?? '') === 'created') {
    $flashSuccess = 'Lesson created successfully.';
} elseif (($_GET['msg'] ?? '') === 'updated') {
    $flashSuccess = 'Lesson updated successfully.';
}

// Handle POST actions: toggle_status & delete
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    if (!verifyCsrfToken()) {
        $flashError = 'Invalid security token. Please refresh and try again.';
    } else {
        $action   = (string) ($_POST['action'] ?? '');
        $lessonId = (int) ($_POST['id'] ?? 0);

        if ($action === 'toggle_status' && $lessonId > 0) {
            $stmt = $pdo->prepare('SELECT status, published_at FROM lessons WHERE id = :id LIMIT 1');
            $stmt->execute([':id' => $lessonId]);
            $row = $stmt->fetch();

            if ($row) {
                $newStatus = $row['status'] === 'published' ? 'draft' : 'published';
                $publishedAt = $newStatus === 'published'
                    ? ($row['published_at'] ?: date('Y-m-d H:i:s'))
                    : $row['published_at'];

                $upd = $pdo->prepare(
                    'UPDATE lessons SET status = :st, published_at = :pub WHERE id = :id'
                );
                $upd->execute([
                    ':st'  => $newStatus,
                    ':pub' => $publishedAt,
                    ':id'  => $lessonId,
                ]);
                $flashSuccess = $newStatus === 'published'
                    ? 'Lesson published successfully.'
                    : 'Lesson moved to Draft.';
            }
        } elseif ($action === 'delete' && $lessonId > 0) {
            $stmt = $pdo->prepare('SELECT featured_image FROM lessons WHERE id = :id LIMIT 1');
            $stmt->execute([':id' => $lessonId]);
            $row = $stmt->fetch();

            if ($row) {
                $del = $pdo->prepare('DELETE FROM lessons WHERE id = :id');
                $del->execute([':id' => $lessonId]);

                // Safely remove locally uploaded thumbnail if present
                $img = (string) ($row['featured_image'] ?? '');
                if (str_starts_with($img, 'uploads/lessons/')) {
                    $fullPath = UPLOAD_LESSONS_DIR . '/' . basename($img);
                    if (is_file($fullPath)) {
                        @unlink($fullPath);
                    }
                }
                $flashSuccess = 'Lesson deleted successfully.';
            }
        }
    }
}

// Filters & Pagination
$search     = trim((string) ($_GET['q'] ?? ''));
$categoryId = (int) ($_GET['category'] ?? 0);
$status     = (string) ($_GET['status'] ?? 'all');
$page       = max(1, (int) ($_GET['page'] ?? 1));
$perPage    = 10;

$where  = [];
$params = [];

if ($search !== '') {
    $where[] = '(l.title_en LIKE :q1 OR l.title_km LIKE :q2 OR l.slug LIKE :q3)';
    $like = '%' . $search . '%';
    $params[':q1'] = $like;
    $params[':q2'] = $like;
    $params[':q3'] = $like;
}

if ($categoryId > 0) {
    $where[] = 'l.category_id = :cat';
    $params[':cat'] = $categoryId;
}

if ($status === 'published' || $status === 'draft') {
    $where[] = 'l.status = :st';
    $params[':st'] = $status;
}

$whereSql = $where !== [] ? 'WHERE ' . implode(' AND ', $where) : '';

$countStmt = $pdo->prepare("SELECT COUNT(*) FROM lessons l {$whereSql}");
$countStmt->execute($params);
$totalRows  = (int) $countStmt->fetchColumn();
$totalPages = max(1, (int) ceil($totalRows / $perPage));
$page       = min($page, $totalPages);
$offset     = ($page - 1) * $perPage;

$listSql = "SELECT l.id, l.title_en, l.title_km, l.slug, l.featured_image, l.status, l.published_at, l.updated_at,
                   c.name_en AS category_name, a.username AS author_name
            FROM lessons l
            INNER JOIN categories c ON c.id = l.category_id
            INNER JOIN admins a ON a.id = l.admin_id
            {$whereSql}
            ORDER BY l.updated_at DESC, l.id DESC
            LIMIT :limit OFFSET :offset";

$listStmt = $pdo->prepare($listSql);
foreach ($params as $k => $v) {
    $listStmt->bindValue($k, $v, is_int($v) ? PDO::PARAM_INT : PDO::PARAM_STR);
}
$listStmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
$listStmt->bindValue(':offset', $offset, PDO::PARAM_INT);
$listStmt->execute();
$lessons = $listStmt->fetchAll();

$categories = $pdo->query('SELECT id, name_en FROM categories ORDER BY name_en ASC')->fetchAll();

$extraHead = '<meta name="csrf-token" content="' . e(csrfToken()) . '">';
renderAdminHeader('Manage Lessons', 'lessons', $admin, $extraHead);
?>

<?php if ($flashSuccess !== ''): ?>
  <div class="alert alert-success alert-dismissible fade show" role="alert">
    <?= e($flashSuccess) ?>
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
  </div>
<?php endif; ?>

<?php if ($flashError !== ''): ?>
  <div class="alert alert-danger alert-dismissible fade show" role="alert">
    <?= e($flashError) ?>
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
  </div>
<?php endif; ?>

<!-- Filter Bar -->
<div class="panel-card p-3 mb-4">
  <form method="get" action="lessons.php" class="row g-2 align-items-end">
    <div class="col-md-4">
      <label class="form-label small fw-semibold mb-1" for="q">Search</label>
      <input class="form-control form-control-sm" id="q" name="q" value="<?= e($search) ?>" placeholder="Title (EN/KM) or slug...">
    </div>
    <div class="col-md-3">
      <label class="form-label small fw-semibold mb-1" for="category">Category</label>
      <select class="form-select form-select-sm" id="category" name="category">
        <option value="0">All Categories</option>
        <?php foreach ($categories as $c): ?>
          <option value="<?= (int) $c['id'] ?>" <?= $categoryId === (int) $c['id'] ? 'selected' : '' ?>>
            <?= e($c['name_en']) ?>
          </option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="col-md-2">
      <label class="form-label small fw-semibold mb-1" for="status">Status</label>
      <select class="form-select form-select-sm" id="status" name="status">
        <option value="all" <?= $status === 'all' ? 'selected' : '' ?>>All</option>
        <option value="published" <?= $status === 'published' ? 'selected' : '' ?>>Published</option>
        <option value="draft" <?= $status === 'draft' ? 'selected' : '' ?>>Draft</option>
      </select>
    </div>
    <div class="col-md-3 d-flex gap-2">
      <button type="submit" class="btn btn-cyan btn-sm flex-grow-1"><i class="bi bi-search me-1"></i>Filter</button>
      <a href="lessons.php" class="btn btn-outline-secondary btn-sm">Reset</a>
    </div>
  </form>
</div>

<!-- Lessons Table -->
<div class="panel-card overflow-hidden">
  <div class="p-3 px-4 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2">
    <h2 class="h6 fw-bold mb-0">Lessons (<?= $totalRows ?>)</h2>
    <a href="lesson-create.php" class="btn btn-cyan btn-sm">
      <i class="bi bi-plus-lg me-1"></i>New Lesson
    </a>
  </div>

  <?php if ($lessons === []): ?>
    <div class="p-5 text-center">
      <i class="bi bi-journal-x fs-1 text-secondary d-block mb-2"></i>
      <h3 class="h6 fw-bold mb-1">No matching lessons found</h3>
      <p class="small text-secondary mb-3">Create a new bilingual lesson or adjust your search filters.</p>
      <a href="lesson-create.php" class="btn btn-cyan btn-sm">Create Lesson</a>
    </div>
  <?php else: ?>
    <div class="table-responsive">
      <table class="table table-hover mb-0">
        <thead>
          <tr>
            <th class="ps-4">Lesson (EN / KM)</th>
            <th>Category</th>
            <th>Status</th>
            <th>Updated</th>
            <th class="text-end pe-4">Actions</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($lessons as $item): ?>
            <tr>
              <td class="ps-4">
                <div class="d-flex align-items-center gap-3">
                  <?php if (!empty($item['featured_image'])): ?>
                    <img class="lesson-thumb-sm" src="../<?= e($item['featured_image']) ?>" alt="">
                  <?php endif; ?>
                  <div class="min-w-0">
                    <div class="fw-semibold"><?= e($item['title_en']) ?></div>
                    <div class="small text-secondary"><?= e($item['title_km']) ?></div>
                    <div class="small font-monospace text-muted">/<?= e($item['slug']) ?></div>
                  </div>
                </div>
              </td>
              <td><span class="badge text-bg-light border"><?= e($item['category_name']) ?></span></td>
              <td>
                <?php $isPub = $item['status'] === 'published'; ?>
                <span class="badge status-badge <?= $isPub ? 'text-bg-info text-dark' : 'text-bg-secondary' ?>"
                      id="status-badge-<?= (int) $item['id'] ?>">
                  <?= $isPub ? 'Published' : 'Draft' ?>
                </span>
              </td>
              <td class="small text-secondary text-nowrap">
                <?= e(substr((string) $item['updated_at'], 0, 10)) ?>
                <div class="text-muted">by <?= e($item['author_name']) ?></div>
              </td>
              <td class="text-end pe-4 text-nowrap">
                <div class="actions-group">
                  <label class="status-toggle-wrap" title="<?= $isPub ? 'Published (click to Draft)' : 'Draft (click to Publish)' ?>">
                    <input type="checkbox"
                           class="status-toggle-input"
                           data-lesson-id="<?= (int) $item['id'] ?>"
                           <?= $isPub ? 'checked' : '' ?>>
                    <span class="status-switch" aria-hidden="true"></span>
                  </label>
                  <a href="lesson-edit.php?id=<?= (int) $item['id'] ?>" data-edit-lesson="<?= (int) $item['id'] ?>" class="btn btn-sm btn-outline-primary" title="Edit">
                    <i class="bi bi-pencil"></i>
                  </a>
                  <form method="post" action="lessons.php" class="d-inline m-0"
                        data-confirm="Permanently delete '<?= e($item['title_en']) ?>'?">
                    <?= csrfField() ?>
                    <input type="hidden" name="action" value="delete">
                    <input type="hidden" name="id" value="<?= (int) $item['id'] ?>">
                    <button type="submit" class="btn btn-sm btn-outline-danger" title="Delete">
                      <i class="bi bi-trash"></i>
                    </button>
                  </form>
                </div>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>

    <?php if ($totalPages > 1): ?>
      <div class="p-3 px-4 border-top d-flex align-items-center justify-content-between">
        <span class="small text-secondary">Page <?= $page ?> of <?= $totalPages ?></span>
        <nav aria-label="Lessons pagination">
          <ul class="pagination pagination-sm mb-0">
            <?php for ($p = 1; $p <= $totalPages; $p++): ?>
              <?php
                $qs = http_build_query([
                    'q'        => $search,
                    'category' => $categoryId,
                    'status'   => $status,
                    'page'     => $p,
                ]);
              ?>
              <li class="page-item <?= $p === $page ? 'active' : '' ?>">
                <a class="page-link" href="lessons.php?<?= e($qs) ?>"><?= $p ?></a>
              </li>
            <?php endfor; ?>
          </ul>
        </nav>
      </div>
    <?php endif; ?>
  <?php endif; ?>
</div>

<?php renderAdminFooter(); ?>

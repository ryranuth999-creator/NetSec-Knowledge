<?php
/**
 * NetSec Knowledge — Categories Management (Stage 4)
 * Full bilingual CRUD (Create, Edit, Delete) with CSRF protection & FK safety.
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
$editCategory = null;

// Handle Create / Update / Delete POST actions
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    if (!verifyCsrfToken()) {
        $flashError = 'Invalid security token. Please refresh and try again.';
    } else {
        $action = (string) ($_POST['action'] ?? '');

        if ($action === 'create' || $action === 'update') {
            $id     = (int) ($_POST['id'] ?? 0);
            $nameEn = trim((string) ($_POST['name_en'] ?? ''));
            $nameKm = trim((string) ($_POST['name_km'] ?? '')) ?: $nameEn;
            $slug   = slugify((string) ($_POST['slug'] ?? '') ?: $nameEn);

            if ($nameEn === '') {
                $flashError = 'English name is required.';
            } elseif (mb_strlen($nameEn) > 120 || mb_strlen($nameKm) > 180) {
                $flashError = 'Category name is too long.';
            } else {
                try {
                    if ($action === 'create') {
                        $stmt = $pdo->prepare(
                            'INSERT INTO categories (name_en, name_km, slug) VALUES (:en, :km, :slug)'
                        );
                        $stmt->execute([':en' => $nameEn, ':km' => $nameKm, ':slug' => $slug]);
                        $flashSuccess = 'Category "' . $nameEn . '" created successfully.';
                    } else {
                        $stmt = $pdo->prepare(
                            'UPDATE categories SET name_en = :en, name_km = :km, slug = :slug WHERE id = :id'
                        );
                        $stmt->execute([':en' => $nameEn, ':km' => $nameKm, ':slug' => $slug, ':id' => $id]);
                        $flashSuccess = 'Category updated successfully.';
                    }
                } catch (PDOException $ex) {
                    if ($ex->getCode() === '23000') {
                        $flashError = 'A category with slug "' . $slug . '" already exists.';
                    } else {
                        error_log('[Category Save Error] ' . $ex->getMessage());
                        $flashError = 'Unable to save category.';
                    }
                }
            }
        } elseif ($action === 'delete') {
            $id = (int) ($_POST['id'] ?? 0);
            $cntStmt = $pdo->prepare('SELECT COUNT(*) FROM lessons WHERE category_id = :id');
            $cntStmt->execute([':id' => $id]);
            $usedCount = (int) $cntStmt->fetchColumn();

            if ($usedCount > 0) {
                $flashError = 'Cannot delete this category because ' . $usedCount . ' lesson(s) are assigned to it.';
            } else {
                $del = $pdo->prepare('DELETE FROM categories WHERE id = :id');
                $del->execute([':id' => $id]);
                $flashSuccess = 'Category deleted successfully.';
            }
        }
    }
}

// Check if editing an existing category
$editId = (int) ($_GET['edit'] ?? 0);
if ($editId > 0) {
    $stmt = $pdo->prepare('SELECT id, name_en, name_km, slug FROM categories WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $editId]);
    $editCategory = $stmt->fetch() ?: null;
}

// Load all categories with lesson counts
$categories = $pdo->query(
    'SELECT c.id, c.name_en, c.name_km, c.slug, c.created_at, COUNT(l.id) AS lesson_count
     FROM categories c
     LEFT JOIN lessons l ON l.category_id = c.id
     GROUP BY c.id
     ORDER BY c.id ASC'
)->fetchAll();

renderAdminHeader('Manage Categories', 'categories', $admin);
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

<div class="row g-4">
  <!-- Create / Edit Form -->
  <div class="col-lg-4">
    <div class="panel-card p-4">
      <h2 class="h6 fw-bold mb-3">
        <?= $editCategory ? 'Edit Category' : 'Add New Category' ?>
      </h2>
      <form method="post" action="categories.php">
        <?= csrfField() ?>
        <input type="hidden" name="action" value="<?= $editCategory ? 'update' : 'create' ?>">
        <?php if ($editCategory): ?>
          <input type="hidden" name="id" value="<?= (int) $editCategory['id'] ?>">
        <?php endif; ?>

        <div class="mb-3">
          <label class="form-label small fw-semibold" for="name_en">English Name *</label>
          <input class="form-control" id="name_en" name="name_en"
                 data-slug-source="slug"
                 value="<?= e($editCategory['name_en'] ?? '') ?>"
                 placeholder="e.g., Cloud Security" required>
        </div>

        <div class="mb-3">
          <div class="d-flex align-items-center justify-content-between mb-1">
            <label class="form-label small fw-semibold mb-0" for="name_km">Khmer Name (Optional)</label>
            <button type="button" id="catAutoTranslateBtn" class="btn btn-outline-primary btn-sm py-0 px-2" style="font-size:0.75rem;">
              <i class="bi bi-translate me-1"></i>EN &rarr; ខ្មែរ
            </button>
          </div>
          <input class="form-control" id="name_km" name="name_km"
                 value="<?= e($editCategory['name_km'] ?? '') ?>"
                 placeholder="Leave blank to use English name">
        </div>

        <div class="mb-4">
          <label class="form-label small fw-semibold" for="slug">Slug (URL)</label>
          <input class="form-control font-monospace" id="slug" name="slug"
                 value="<?= e($editCategory['slug'] ?? '') ?>"
                 placeholder="cloud-security">
          <div class="form-text">Auto-generated from English name if left blank.</div>
        </div>

        <div class="d-flex gap-2">
          <button type="submit" class="btn btn-cyan flex-grow-1">
            <?= $editCategory ? 'Save Changes' : 'Create Category' ?>
          </button>
          <?php if ($editCategory): ?>
            <a href="categories.php" class="btn btn-outline-secondary">Cancel</a>
          <?php endif; ?>
        </div>
      </form>
    </div>
  </div>

  <!-- Categories Table -->
  <div class="col-lg-8">
    <div class="panel-card overflow-hidden">
      <div class="p-3 px-4 border-bottom d-flex align-items-center justify-content-between">
        <h2 class="h6 fw-bold mb-0">All Categories (<?= count($categories) ?>)</h2>
      </div>
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead>
            <tr>
              <th class="ps-4">Name (EN / KM)</th>
              <th>Slug</th>
              <th>Lessons</th>
              <th class="text-end pe-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            <?php foreach ($categories as $cat): ?>
              <tr>
                <td class="ps-4">
                  <div class="fw-semibold"><?= e($cat['name_en']) ?></div>
                  <div class="small text-secondary"><?= e($cat['name_km']) ?></div>
                </td>
                <td><code><?= e($cat['slug']) ?></code></td>
                <td><span class="badge text-bg-light border"><?= (int) $cat['lesson_count'] ?></span></td>
                <td class="text-end pe-4 text-nowrap">
                  <a href="categories.php?edit=<?= (int) $cat['id'] ?>" class="btn btn-sm btn-outline-primary me-1">
                    <i class="bi bi-pencil"></i>
                  </a>
                  <form method="post" action="categories.php" class="d-inline"
                        data-confirm="Delete category '<?= e($cat['name_en']) ?>'?">
                    <?= csrfField() ?>
                    <input type="hidden" name="action" value="delete">
                    <input type="hidden" name="id" value="<?= (int) $cat['id'] ?>">
                    <button type="submit" class="btn btn-sm btn-outline-danger" <?= ((int) $cat['lesson_count']) > 0 ? 'disabled title="Category has lessons"' : '' ?>>
                      <i class="bi bi-trash"></i>
                    </button>
                  </form>
                </td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>

<?php renderAdminFooter(); ?>

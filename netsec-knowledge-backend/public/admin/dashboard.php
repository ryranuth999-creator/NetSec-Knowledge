<?php
/**
 * NetSec Knowledge — Admin Dashboard Overview (Stage 4)
 * Displays live statistics, recent lessons, and category breakdown.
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

// Fetch dashboard statistics
$stats = [
    'total_lessons'     => (int) $pdo->query('SELECT COUNT(*) FROM lessons')->fetchColumn(),
    'published_lessons' => (int) $pdo->query("SELECT COUNT(*) FROM lessons WHERE status = 'published'")->fetchColumn(),
    'draft_lessons'     => (int) $pdo->query("SELECT COUNT(*) FROM lessons WHERE status = 'draft'")->fetchColumn(),
    'total_categories'  => (int) $pdo->query('SELECT COUNT(*) FROM categories')->fetchColumn(),
];

// Fetch 8 most recent lessons
$recentLessons = $pdo->query(
    'SELECT l.id, l.title_en, l.title_km, l.slug, l.status, l.updated_at, c.name_en AS category_name
     FROM lessons l
     INNER JOIN categories c ON c.id = l.category_id
     ORDER BY l.updated_at DESC
     LIMIT 8'
)->fetchAll();

// Fetch categories with lesson counts
$categoryStats = $pdo->query(
    'SELECT c.id, c.name_en, c.name_km, c.slug, COUNT(l.id) AS lesson_count
     FROM categories c
     LEFT JOIN lessons l ON l.category_id = c.id
     GROUP BY c.id
     ORDER BY c.name_en ASC'
)->fetchAll();

renderAdminHeader('Dashboard', 'dashboard', $admin);
?>

<!-- Statistics Row -->
<div class="row g-3 mb-4">
  <div class="col-sm-6 col-xl-3">
    <div class="stat-card">
      <div>
        <div class="stat-label">Total Lessons</div>
        <div class="stat-number"><?= $stats['total_lessons'] ?></div>
      </div>
      <div class="stat-icon stat-icon-cyan"><i class="bi bi-journal-text"></i></div>
    </div>
  </div>
  <div class="col-sm-6 col-xl-3">
    <div class="stat-card">
      <div>
        <div class="stat-label">Published Lessons</div>
        <div class="stat-number"><?= $stats['published_lessons'] ?></div>
      </div>
      <div class="stat-icon stat-icon-green"><i class="bi bi-check-circle"></i></div>
    </div>
  </div>
  <div class="col-sm-6 col-xl-3">
    <div class="stat-card">
      <div>
        <div class="stat-label">Draft Lessons</div>
        <div class="stat-number"><?= $stats['draft_lessons'] ?></div>
      </div>
      <div class="stat-icon stat-icon-amber"><i class="bi bi-pencil-square"></i></div>
    </div>
  </div>
  <div class="col-sm-6 col-xl-3">
    <div class="stat-card">
      <div>
        <div class="stat-label">Total Categories</div>
        <div class="stat-number"><?= $stats['total_categories'] ?></div>
      </div>
      <div class="stat-icon stat-icon-indigo"><i class="bi bi-folder2-open"></i></div>
    </div>
  </div>
</div>

<div class="row g-4">
  <!-- Recent Lessons Table -->
  <div class="col-lg-8">
    <div class="panel-card overflow-hidden">
      <div class="p-3 px-4 border-bottom d-flex align-items-center justify-content-between">
        <h2 class="h6 fw-bold mb-0">Recent Lessons</h2>
        <a href="lessons.php" class="btn btn-sm btn-outline-secondary">Manage All</a>
      </div>

      <?php if ($recentLessons === []): ?>
        <div class="p-5 text-center">
          <i class="bi bi-journal-plus fs-1 text-secondary d-block mb-2"></i>
          <h3 class="h6 fw-bold mb-1">No lessons yet</h3>
          <p class="small text-secondary mb-3">Create your first bilingual cybersecurity or networking lesson to get started.</p>
          <a href="lesson-create.php" class="btn btn-cyan btn-sm">
            <i class="bi bi-plus-lg me-1"></i>Create First Lesson
          </a>
        </div>
      <?php else: ?>
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead>
              <tr>
                <th class="ps-4">Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Updated</th>
                <th class="text-end pe-4">Action</th>
              </tr>
            </thead>
            <tbody>
              <?php foreach ($recentLessons as $lesson): ?>
                <tr>
                  <td class="ps-4">
                    <div class="fw-semibold"><?= e($lesson['title_en']) ?></div>
                    <div class="small text-secondary"><?= e($lesson['title_km']) ?></div>
                  </td>
                  <td><span class="badge text-bg-light border"><?= e($lesson['category_name']) ?></span></td>
                  <td>
                    <?php if ($lesson['status'] === 'published'): ?>
                      <span class="badge text-bg-success">Published</span>
                    <?php else: ?>
                      <span class="badge text-bg-warning">Draft</span>
                    <?php endif; ?>
                  </td>
                  <td class="small text-secondary text-nowrap"><?= e(substr((string) $lesson['updated_at'], 0, 10)) ?></td>
                  <td class="text-end pe-4">
                    <a href="lesson-edit.php?id=<?= (int) $lesson['id'] ?>" data-edit-lesson="<?= (int) $lesson['id'] ?>" class="btn btn-sm btn-outline-primary">Edit</a>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
      <?php endif; ?>
    </div>
  </div>

  <!-- Categories Summary -->
  <div class="col-lg-4">
    <div class="panel-card overflow-hidden">
      <div class="p-3 px-4 border-bottom d-flex align-items-center justify-content-between">
        <h2 class="h6 fw-bold mb-0">Categories</h2>
        <a href="categories.php" class="btn btn-sm btn-outline-secondary">Manage</a>
      </div>
      <div class="list-group list-group-flush">
        <?php foreach ($categoryStats as $cat): ?>
          <div class="list-group-item d-flex align-items-center justify-content-between px-4 py-3">
            <div class="min-w-0 me-2">
              <div class="fw-semibold small text-truncate"><?= e($cat['name_en']) ?></div>
              <div class="text-secondary small text-truncate"><?= e($cat['name_km']) ?></div>
            </div>
            <span class="badge rounded-pill text-bg-dark"><?= (int) $cat['lesson_count'] ?></span>
          </div>
        <?php endforeach; ?>
      </div>
    </div>
  </div>
</div>

<?php renderAdminFooter(); ?>

<?php
/**
 * NetSec Knowledge — Shared Admin Dashboard Layout (Stage 4)
 * Reusable dark-navy sidebar + responsive topbar for all admin pages.
 */

declare(strict_types=1);

if (!defined('NETSEC_APP')) {
    http_response_code(403);
    exit('Direct access forbidden.');
}

function renderAdminHeader(string $pageTitle, string $activeNav, array $admin, string $extraHead = ''): void
{
    $navItems = [
        ['key' => 'dashboard',     'label' => 'Dashboard',  'href' => 'dashboard.php',     'icon' => 'bi-speedometer2'],
        ['key' => 'lessons',       'label' => 'Lessons',    'href' => 'lessons.php',       'icon' => 'bi-journal-code'],
        ['key' => 'lesson-create', 'label' => 'New Lesson', 'href' => 'lesson-create.php', 'icon' => 'bi-plus-square'],
        ['key' => 'categories',    'label' => 'Categories', 'href' => 'categories.php',    'icon' => 'bi-folder2-open'],
    ];
    ?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= e($pageTitle) ?> — <?= e(APP_NAME) ?> Admin</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Kantumruy+Pro:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
  <link href="../assets/css/admin.css?v=2" rel="stylesheet">
  <?= $extraHead ?>
</head>
<body>
  <div class="sidebar-backdrop" id="sidebarBackdrop"></div>

  <div class="admin-shell">
    <aside class="admin-sidebar" id="adminSidebar" aria-label="Admin navigation">
      <div class="sidebar-brand">
        <a href="dashboard.php">
          <i class="bi bi-shield-lock-fill me-2" style="color:#06B6D4;"></i>NetSec <span>Admin</span>
        </a>
        <button type="button" class="btn btn-sm text-secondary d-lg-none p-0" id="sidebarCloseBtn" aria-label="Close menu">
          <i class="bi bi-x-lg fs-5"></i>
        </button>
      </div>

      <nav class="sidebar-nav">
        <div class="sidebar-section-label">Management</div>
        <?php foreach ($navItems as $item): ?>
          <a class="sidebar-link<?= $activeNav === $item['key'] ? ' active' : '' ?>" href="<?= e($item['href']) ?>">
            <i class="bi <?= e($item['icon']) ?>"></i>
            <span><?= e($item['label']) ?></span>
          </a>
        <?php endforeach; ?>

        <div class="sidebar-section-label mt-2">System</div>
        <a class="sidebar-link" href="../index.php" target="_blank" rel="noopener">
          <i class="bi bi-braces"></i>
          <span>API Status</span>
        </a>
      </nav>

      <div class="sidebar-footer">
        <div class="fw-semibold text-white text-truncate"><?= e($admin['username']) ?></div>
        <div class="small text-truncate"><?= e($admin['email']) ?></div>
      </div>
    </aside>

    <div class="admin-main">
      <header class="admin-topbar">
        <div class="d-flex align-items-center gap-3">
          <button type="button" class="btn btn-outline-secondary btn-sm d-lg-none" id="sidebarToggleBtn" aria-label="Open menu">
            <i class="bi bi-list fs-5"></i>
          </button>
          <h1 class="h5 fw-bold mb-0"><?= e($pageTitle) ?></h1>
        </div>

        <div class="d-flex align-items-center gap-2">
          <a href="lesson-create.php" class="btn btn-cyan btn-sm d-none d-sm-inline-flex align-items-center gap-1">
            <i class="bi bi-plus-lg"></i> New Lesson
          </a>
          <form method="post" action="logout.php" class="m-0">
            <?= csrfField() ?>
            <button type="submit" class="btn btn-outline-secondary btn-sm">
              <i class="bi bi-box-arrow-right me-1"></i>Logout
            </button>
          </form>
        </div>
      </header>

      <main class="admin-content">
    <?php
}

function renderAdminFooter(string $extraScripts = ''): void
{
    ?>
      </main>
    </div>
  </div>

  <!-- Edit Lesson Modal Popup -->
  <div class="modal fade" id="editLessonModal" tabindex="-1" aria-labelledby="editLessonModalTitle" aria-hidden="true">
    <div class="modal-dialog modal-xl modal-dialog-centered">
      <div class="modal-content border-0 shadow-lg" style="border-radius:12px;overflow:hidden;">
        <div class="modal-header py-3 px-4" style="background:#0B172A;color:#FFFFFF;">
          <h2 class="modal-title h6 fw-bold mb-0" id="editLessonModalTitle">
            <i class="bi bi-pencil-square me-2" style="color:#06B6D4;"></i>Edit Lesson
          </h2>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body p-0" style="background:#F8FAFC;">
          <iframe id="editLessonFrame" src="about:blank" title="Edit Lesson"
                  style="width:100%;height:78vh;border:0;display:block;"></iframe>
        </div>
      </div>
    </div>
  </div>

  <!-- Custom Delete Confirmation Modal -->
  <div class="modal fade" id="deleteConfirmModal" tabindex="-1" aria-labelledby="deleteConfirmTitle" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered confirm-modal-dialog">
      <div class="modal-content confirm-modal-card border-0 shadow-lg">
        <button type="button" class="confirm-modal-close" data-bs-dismiss="modal" aria-label="Close">&times;</button>
        <div class="modal-body text-center px-4 px-md-5 py-5">
          <h2 class="confirm-modal-title mb-3" id="deleteConfirmTitle">CONFIRM DELETE</h2>
          <p class="confirm-modal-desc mb-4" id="deleteConfirmDesc">Are you sure you want to delete this item?</p>
          <div class="confirm-modal-actions">
            <button type="button" class="btn confirm-btn-cancel" data-bs-dismiss="modal">Cancel</button>
            <button type="button" class="btn confirm-btn-delete" id="deleteConfirmOkBtn">DELETE</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
  <script src="../assets/js/admin.js?v=2"></script>
  <?= $extraScripts ?>
</body>
</html>
    <?php
}

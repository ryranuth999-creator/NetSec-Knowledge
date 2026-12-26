<?php
/**
 * NetSec Knowledge — Edit Bilingual Lesson (Stage 6: TinyMCE + Thumbnail Upload)
 */

declare(strict_types=1);

define('NETSEC_APP', true);

require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/functions.php';
require_once __DIR__ . '/../../includes/auth.php';
require_once __DIR__ . '/../../includes/csrf.php';
require_once __DIR__ . '/../../includes/sanitizer.php';
require_once __DIR__ . '/../../includes/uploader.php';
require_once __DIR__ . '/../../includes/admin_layout.php';

$admin = requireAdmin();
$pdo = getDBConnection();

$lessonId = (int) ($_GET['id'] ?? $_POST['id'] ?? 0);
$isEmbed  = (($_GET['embed'] ?? $_POST['embed'] ?? '') === '1');
if ($lessonId <= 0) {
    header('Location: lessons.php');
    exit;
}

$stmt = $pdo->prepare('SELECT * FROM lessons WHERE id = :id LIMIT 1');
$stmt->execute([':id' => $lessonId]);
$lesson = $stmt->fetch();

if (!$lesson) {
    header('Location: lessons.php');
    exit;
}

$categories = $pdo->query('SELECT id, name_en, name_km FROM categories ORDER BY name_en ASC')->fetchAll();
$errors = [];

$form = [
    'category_id'    => (int) $lesson['category_id'],
    'title_en'       => (string) $lesson['title_en'],
    'title_km'       => (string) $lesson['title_km'],
    'slug'           => (string) $lesson['slug'],
    'excerpt_en'     => (string) $lesson['excerpt_en'],
    'excerpt_km'     => (string) $lesson['excerpt_km'],
    'content_en'     => (string) $lesson['content_en'],
    'content_km'     => (string) $lesson['content_km'],
    'featured_image' => (string) ($lesson['featured_image'] ?? ''),
    'status'         => (string) $lesson['status'],
];

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    if (!verifyCsrfToken()) {
        $errors[] = 'Invalid security token. Please refresh and try again.';
    } else {
        $form['category_id'] = (int) ($_POST['category_id'] ?? 0);
        $form['title_en']    = trim((string) ($_POST['title_en'] ?? ''));
        $form['title_km']    = trim((string) ($_POST['title_km'] ?? ''));
        $form['slug']        = slugify((string) ($_POST['slug'] ?? '') ?: $form['title_en']);
        $form['excerpt_en']  = trim((string) ($_POST['excerpt_en'] ?? ''));
        $form['excerpt_km']  = trim((string) ($_POST['excerpt_km'] ?? ''));
        $form['content_en']  = sanitizeLessonHtml((string) ($_POST['content_en'] ?? ''));
        $form['content_km']  = sanitizeLessonHtml((string) ($_POST['content_km'] ?? ''));
        $form['status']      = ($_POST['status'] ?? 'draft') === 'published' ? 'published' : 'draft';
        $removeThumb         = !empty($_POST['remove_thumbnail']);

        if ($form['category_id'] <= 0) {
            $errors[] = 'Please select a valid category.';
        }
        if ($form['title_en'] === '') {
            $errors[] = 'English title is required.';
        }
        if ($form['excerpt_en'] === '') {
            $errors[] = 'English excerpt is required.';
        }
        if ($form['content_en'] === '') {
            $errors[] = 'English lesson content is required.';
        }

        // Khmer fields are optional — default cleanly to English if left blank
        if ($form['title_km'] === '') {
            $form['title_km'] = $form['title_en'];
        }
        if ($form['excerpt_km'] === '') {
            $form['excerpt_km'] = $form['excerpt_en'];
        }
        if ($form['content_km'] === '') {
            $form['content_km'] = $form['content_en'];
        }

        $oldImage = (string) ($lesson['featured_image'] ?? '');
        $newImage = $removeThumb ? '' : $oldImage;
        $uploadedPath = null;

        if ($errors === [] && isset($_FILES['thumbnail']) && (int) ($_FILES['thumbnail']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            $upload = handleLessonImageUpload($_FILES['thumbnail']);
            if (!$upload['ok']) {
                $errors[] = (string) ($upload['error'] ?? 'Thumbnail upload failed.');
            } else {
                $uploadedPath = (string) $upload['path'];
                $newImage = $uploadedPath;
            }
        }

        if ($errors === []) {
            try {
                $publishedAt = $form['status'] === 'published'
                    ? ($lesson['published_at'] ?: date('Y-m-d H:i:s'))
                    : $lesson['published_at'];

                $upd = $pdo->prepare(
                    'UPDATE lessons
                     SET category_id = :category_id,
                         title_en = :title_en,
                         title_km = :title_km,
                         slug = :slug,
                         excerpt_en = :excerpt_en,
                         excerpt_km = :excerpt_km,
                         content_en = :content_en,
                         content_km = :content_km,
                         featured_image = :featured_image,
                         status = :status,
                         published_at = :published_at
                     WHERE id = :id'
                );
                $upd->execute([
                    ':category_id'    => $form['category_id'],
                    ':title_en'       => $form['title_en'],
                    ':title_km'       => $form['title_km'],
                    ':slug'           => $form['slug'],
                    ':excerpt_en'     => $form['excerpt_en'],
                    ':excerpt_km'     => $form['excerpt_km'],
                    ':content_en'     => $form['content_en'],
                    ':content_km'     => $form['content_km'],
                    ':featured_image' => $newImage !== '' ? $newImage : null,
                    ':status'         => $form['status'],
                    ':published_at'   => $publishedAt,
                    ':id'             => $lessonId,
                ]);

                // Remove old thumbnail file if replaced or removed
                if ($oldImage !== '' && $oldImage !== $newImage) {
                    deleteLessonImageIfLocal($oldImage);
                }

                if ($isEmbed) {
                    echo '<!DOCTYPE html><html><body><script>window.parent.postMessage({type:"netsec:lessonUpdated"}, window.location.origin);</script></body></html>';
                    exit;
                }

                header('Location: lessons.php?msg=updated');
                exit;
            } catch (PDOException $ex) {
                deleteLessonImageIfLocal($uploadedPath);
                if ($ex->getCode() === '23000') {
                    $errors[] = 'Another lesson already uses the slug "' . $form['slug'] . '".';
                } else {
                    error_log('[Lesson Update Error] ' . $ex->getMessage());
                    $errors[] = 'Failed to update lesson. Please check server logs.';
                }
            }
        }
    }
}

$extraHead = '<meta name="csrf-token" content="' . e(csrfToken()) . '">';
$extraScripts = '<script src="https://cdn.jsdelivr.net/npm/tinymce@6.8.4/tinymce.min.js" referrerpolicy="origin"></script>'
              . '<script src="../assets/js/editor.js"></script>';

if ($isEmbed):
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Edit Lesson — <?= e(APP_NAME) ?></title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
  <link href="../assets/css/admin.css" rel="stylesheet">
  <?= $extraHead ?>
</head>
<body class="p-3 p-md-4" style="background:#F8FAFC;min-height:auto;">
<?php else:
    renderAdminHeader('Edit Lesson', 'lessons', $admin, $extraHead);
endif;
?>

<?php if ($errors !== []): ?>
  <div class="alert alert-danger">
    <ul class="mb-0 ps-3 small">
      <?php foreach ($errors as $err): ?>
        <li><?= e($err) ?></li>
      <?php endforeach; ?>
    </ul>
  </div>
<?php endif; ?>

<form id="lessonForm" method="post" action="lesson-edit.php?id=<?= $lessonId ?><?= $isEmbed ? '&embed=1' : '' ?>" enctype="multipart/form-data" novalidate>
  <?= csrfField() ?>
  <input type="hidden" name="id" value="<?= $lessonId ?>">
  <?php if ($isEmbed): ?>
    <input type="hidden" name="embed" value="1">
  <?php endif; ?>

  <div class="row g-4">
    <div class="col-lg-8">
      <div class="panel-card p-4 mb-4">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 border-bottom mb-4 pb-2">
          <ul class="nav nav-tabs border-0 mb-0" role="tablist">
            <li class="nav-item" role="presentation">
              <button class="nav-link active fw-semibold" data-bs-toggle="tab" data-bs-target="#tab-en" type="button" role="tab">
                English Content
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button class="nav-link fw-semibold" data-bs-toggle="tab" data-bs-target="#tab-km" type="button" role="tab">
                Khmer Content (Optional)
              </button>
            </li>
          </ul>
          <button type="button" id="autoTranslateBtn" class="btn btn-outline-primary btn-sm">
            <i class="bi bi-translate me-1"></i>Auto-Translate EN &rarr; ខ្មែរ
          </button>
        </div>

        <div class="tab-content">
          <div class="tab-pane fade show active" id="tab-en" role="tabpanel">
            <div class="mb-3">
              <label class="form-label small fw-semibold" for="title_en">Title (English) *</label>
              <input class="form-control" id="title_en" name="title_en" value="<?= e($form['title_en']) ?>" required>
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold" for="excerpt_en">Short Excerpt (English) *</label>
              <textarea class="form-control" id="excerpt_en" name="excerpt_en" rows="2" required><?= e($form['excerpt_en']) ?></textarea>
            </div>
            <div class="mb-0">
              <label class="form-label small fw-semibold" for="content_en">Lesson Content (English) *</label>
              <textarea class="form-control rich-editor" id="content_en" name="content_en" rows="12"><?= e($form['content_en']) ?></textarea>
            </div>
          </div>

          <div class="tab-pane fade" id="tab-km" role="tabpanel">
            <p class="small text-secondary mb-3">Optional — leave blank to automatically use the English version.</p>
            <div class="mb-3">
              <label class="form-label small fw-semibold" for="title_km">Title (Khmer / Optional)</label>
              <input class="form-control" id="title_km" name="title_km" value="<?= e($form['title_km']) ?>">
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold" for="excerpt_km">Short Excerpt (Khmer / Optional)</label>
              <textarea class="form-control" id="excerpt_km" name="excerpt_km" rows="2"><?= e($form['excerpt_km']) ?></textarea>
            </div>
            <div class="mb-0">
              <label class="form-label small fw-semibold" for="content_km">Lesson Content (Khmer / Optional)</label>
              <textarea class="form-control rich-editor" id="content_km" name="content_km" rows="12"><?= e($form['content_km']) ?></textarea>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="col-lg-4">
      <div class="panel-card p-4">
        <h2 class="h6 fw-bold mb-3">Publishing Settings</h2>

        <div class="mb-3">
          <label class="form-label small fw-semibold" for="category_id">Category *</label>
          <select class="form-select" id="category_id" name="category_id" required>
            <?php foreach ($categories as $c): ?>
              <option value="<?= (int) $c['id'] ?>" <?= $form['category_id'] === (int) $c['id'] ? 'selected' : '' ?>>
                <?= e($c['name_en']) ?> (<?= e($c['name_km']) ?>)
              </option>
            <?php endforeach; ?>
          </select>
        </div>

        <div class="mb-3">
          <label class="form-label small fw-semibold" for="slug">URL Slug</label>
          <input class="form-control font-monospace" id="slug" name="slug" value="<?= e($form['slug']) ?>" required>
        </div>

        <div class="mb-3">
          <label class="form-label small fw-semibold" for="status">Status</label>
          <select class="form-select" id="status" name="status">
            <option value="draft" <?= $form['status'] === 'draft' ? 'selected' : '' ?>>Draft</option>
            <option value="published" <?= $form['status'] === 'published' ? 'selected' : '' ?>>Published</option>
          </select>
        </div>

        <div class="mb-4">
          <label class="form-label small fw-semibold" for="thumbnail">Featured Thumbnail (JPG/PNG/WebP, max 2 MB)</label>
          <input class="form-control form-control-sm" id="thumbnail" type="file" name="thumbnail" accept="image/jpeg,image/png,image/webp">

          <?php if ($form['featured_image'] !== ''): ?>
            <img id="thumbPreview" src="../<?= e($form['featured_image']) ?>" alt="Current thumbnail"
                 class="img-fluid rounded border mt-2" style="max-height:160px;object-fit:cover;width:100%;">
            <div class="form-check mt-2">
              <input class="form-check-input" type="checkbox" value="1" id="remove_thumbnail" name="remove_thumbnail">
              <label class="form-check-label small text-danger" for="remove_thumbnail">Remove current thumbnail</label>
            </div>
          <?php else: ?>
            <img id="thumbPreview" src="" alt="Thumbnail preview" class="img-fluid rounded border mt-2 d-none" style="max-height:160px;object-fit:cover;width:100%;">
          <?php endif; ?>
        </div>

        <div class="d-grid gap-2">
          <button type="submit" class="btn btn-cyan">
            <i class="bi bi-save me-1"></i>Update Lesson
          </button>
          <?php if ($isEmbed): ?>
            <button type="button" class="btn btn-outline-secondary" onclick="window.parent.postMessage({type:'netsec:closeEditModal'}, window.location.origin)">Cancel</button>
          <?php else: ?>
            <a href="lessons.php" class="btn btn-outline-secondary">Back to Lessons</a>
          <?php endif; ?>
        </div>
      </div>
    </div>
  </div>
</form>

<?php if ($isEmbed): ?>
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
  <script src="../assets/js/admin.js"></script>
  <?= $extraScripts ?>
</body>
</html>
<?php else:
    renderAdminFooter($extraScripts);
endif; ?>

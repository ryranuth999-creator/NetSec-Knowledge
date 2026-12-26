<?php
/**
 * NetSec Knowledge — Admin Login Page (Stage 3)
 * Protected with CSRF tokens, PDO prepared statements, password_verify(),
 * session regeneration, and IP-based login rate limiting.
 */

declare(strict_types=1);

define('NETSEC_APP', true);

require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/functions.php';
require_once __DIR__ . '/../../includes/auth.php';
require_once __DIR__ . '/../../includes/csrf.php';

startSecureSession();
applySecurityHeaders();

if (isAdminLoggedIn()) {
    header('Location: dashboard.php');
    exit;
}

$pdo = getDBConnection();
$adminCount = (int) $pdo->query('SELECT COUNT(*) FROM admins')->fetchColumn();
if ($adminCount === 0) {
    header('Location: setup.php');
    exit;
}

$error = '';
$notice = '';
$identifier = '';

if (($_GET['setup'] ?? '') === 'done') {
    $notice = 'Admin account created successfully. Please sign in below.';
} elseif (($_GET['logged_out'] ?? '') === '1') {
    $notice = 'You have been signed out safely.';
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    if (!verifyCsrfToken()) {
        $error = 'Invalid security token. Please refresh the page and try again.';
    } else {
        $identifier = trim((string) ($_POST['identifier'] ?? ''));
        $password   = (string) ($_POST['password'] ?? '');

        if ($identifier === '' || $password === '') {
            $error = 'Please enter both username/email and password.';
        } else {
            $result = attemptAdminLogin($pdo, $identifier, $password);
            if ($result['ok']) {
                header('Location: dashboard.php');
                exit;
            }
            $error = (string) ($result['error'] ?? 'Login failed.');
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admin Login — <?= e(APP_NAME) ?></title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <style>
    body {
      background: #0B172A;
      color: #F8FAFC;
      min-height: 100vh;
      display: flex;
      align-items: center;
      font-family: Inter, system-ui, -apple-system, sans-serif;
    }
    .auth-card {
      background: #13243A;
      border: 1px solid rgba(6, 182, 212, 0.28);
      border-radius: 14px;
    }
    .brand-accent { color: #06B6D4; }
    .form-control {
      background: #0B172A;
      border-color: #263B59;
      color: #F8FAFC;
    }
    .form-control:focus {
      background: #0B172A;
      color: #F8FAFC;
      border-color: #06B6D4;
      box-shadow: 0 0 0 .2rem rgba(6, 182, 212, .22);
    }
    .btn-cyan {
      background: #06B6D4;
      color: #0B172A;
      font-weight: 600;
      border: none;
    }
    .btn-cyan:hover {
      background: #22D3EE;
      color: #0B172A;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-sm-10 col-md-6 col-lg-4">
        <div class="auth-card p-4 p-md-5 shadow-lg">
          <div class="mb-4 text-center">
            <div class="fw-bold fs-4">NetSec <span class="brand-accent">Knowledge</span></div>
            <p class="small text-secondary mb-0">Admin Control Panel</p>
          </div>

          <?php if ($notice !== ''): ?>
            <div class="alert alert-success py-2 small"><?= e($notice) ?></div>
          <?php endif; ?>

          <?php if ($error !== ''): ?>
            <div class="alert alert-danger py-2 small"><?= e($error) ?></div>
          <?php endif; ?>

          <form method="post" autocomplete="on">
            <?= csrfField() ?>
            <div class="mb-3">
              <label class="form-label small" for="identifier">Username or Email</label>
              <input class="form-control" id="identifier" name="identifier" value="<?= e($identifier) ?>" required autofocus>
            </div>
            <div class="mb-4">
              <label class="form-label small" for="password">Password</label>
              <input class="form-control" id="password" type="password" name="password" required>
            </div>
            <button type="submit" class="btn btn-cyan w-100 py-2">Sign In</button>
          </form>
        </div>
      </div>
    </div>
  </div>
</body>
</html>

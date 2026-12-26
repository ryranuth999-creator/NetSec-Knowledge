<?php
/**
 * NetSec Knowledge — One-Time Initial Admin Setup (Stage 3)
 *
 * InfinityFree-friendly installer: allows creating the FIRST admin account
 * ONLY when the `admins` table is completely empty (0 rows).
 * Automatically locks itself as soon as an admin exists.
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

$pdo = getDBConnection();
$adminCount = (int) $pdo->query('SELECT COUNT(*) FROM admins')->fetchColumn();

// Self-lock once an admin account already exists
if ($adminCount > 0) {
    header('Location: login.php');
    exit;
}

$error = '';
$username = '';
$email = '';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    if (!verifyCsrfToken()) {
        $error = 'Invalid security token. Please refresh and try again.';
    } else {
        $username = trim((string) ($_POST['username'] ?? ''));
        $email    = trim((string) ($_POST['email'] ?? ''));
        $password = (string) ($_POST['password'] ?? '');
        $confirm  = (string) ($_POST['password_confirm'] ?? '');

        if (!preg_match('/^[A-Za-z0-9_.-]{3,50}$/', $username)) {
            $error = 'Username must be 3–50 characters (letters, numbers, ., _, -).';
        } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $error = 'Please enter a valid email address.';
        } elseif (strlen($password) < 10) {
            $error = 'Password must be at least 10 characters long.';
        } elseif ($password !== $confirm) {
            $error = 'Password confirmation does not match.';
        } else {
            try {
                $hash = password_hash($password, PASSWORD_DEFAULT);
                $stmt = $pdo->prepare(
                    'INSERT INTO admins (username, email, password) VALUES (:u, :e, :p)'
                );
                $stmt->execute([
                    ':u' => $username,
                    ':e' => $email,
                    ':p' => $hash,
                ]);

                header('Location: login.php?setup=done');
                exit;
            } catch (PDOException $ex) {
                error_log('[Admin Setup Error] ' . $ex->getMessage());
                $error = 'Unable to create admin account. Please check logs.';
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Initial Admin Setup — <?= e(APP_NAME) ?></title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <style>
    body { background: #0B172A; color: #F8FAFC; min-height: 100vh; display: flex; align-items: center; }
    .auth-card { background: #13243A; border: 1px solid rgba(6, 182, 212, 0.25); border-radius: 14px; }
    .form-control { background: #0B172A; border-color: #263B59; color: #F8FAFC; }
    .form-control:focus { background: #0B172A; color: #F8FAFC; border-color: #06B6D4; box-shadow: 0 0 0 .2rem rgba(6,182,212,.2); }
    .btn-cyan { background: #06B6D4; color: #0B172A; font-weight: 600; border: none; }
    .btn-cyan:hover { background: #22D3EE; color: #0B172A; }
  </style>
</head>
<body>
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-md-5">
        <div class="auth-card p-4 p-md-5 shadow-lg">
          <div class="mb-4">
            <span class="badge text-bg-info mb-2">One-Time Setup</span>
            <h1 class="h4 fw-bold mb-1">Create First Admin</h1>
            <p class="small text-secondary mb-0">NetSec Knowledge Backend · This page locks automatically once created.</p>
          </div>

          <?php if ($error !== ''): ?>
            <div class="alert alert-danger py-2 small"><?= e($error) ?></div>
          <?php endif; ?>

          <form method="post" autocomplete="off">
            <?= csrfField() ?>
            <div class="mb-3">
              <label class="form-label small" for="username">Username</label>
              <input class="form-control" id="username" name="username" value="<?= e($username) ?>" required autofocus>
            </div>
            <div class="mb-3">
              <label class="form-label small" for="email">Email</label>
              <input class="form-control" id="email" type="email" name="email" value="<?= e($email) ?>" required>
            </div>
            <div class="mb-3">
              <label class="form-label small" for="password">Password (min 10 chars)</label>
              <input class="form-control" id="password" type="password" name="password" minlength="10" required>
            </div>
            <div class="mb-4">
              <label class="form-label small" for="password_confirm">Confirm Password</label>
              <input class="form-control" id="password_confirm" type="password" name="password_confirm" minlength="10" required>
            </div>
            <button type="submit" class="btn btn-cyan w-100 py-2">Create Admin Account</button>
          </form>
        </div>
      </div>
    </div>
  </div>
</body>
</html>

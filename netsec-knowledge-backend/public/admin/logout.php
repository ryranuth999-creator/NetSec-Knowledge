<?php
/**
 * NetSec Knowledge — Admin Logout Handler (Stage 3)
 * Requires POST + valid CSRF token to prevent Logout CSRF attacks.
 */

declare(strict_types=1);

define('NETSEC_APP', true);

require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../includes/functions.php';
require_once __DIR__ . '/../../includes/auth.php';
require_once __DIR__ . '/../../includes/csrf.php';

startSecureSession();
applySecurityHeaders();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST' || !verifyCsrfToken()) {
    header('Location: dashboard.php');
    exit;
}

logoutAdmin();
header('Location: login.php?logged_out=1');
exit;

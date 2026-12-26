<?php
/**
 * NetSec Knowledge — Protected Admin Image Upload Endpoint (Stage 6)
 * Used by TinyMCE rich text editor and Admin AJAX uploads.
 * Requires authenticated admin session + valid X-CSRF-Token header.
 */

declare(strict_types=1);

define('NETSEC_APP', true);

require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../includes/functions.php';
require_once __DIR__ . '/../../includes/auth.php';
require_once __DIR__ . '/../../includes/csrf.php';
require_once __DIR__ . '/../../includes/uploader.php';

requireAdminApi();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    jsonError('Method not allowed. Use POST.', 405);
}

if (!verifyCsrfToken()) {
    jsonError('Invalid CSRF token.', 403);
}

if (empty($_FILES['file'])) {
    jsonError('No image file received.', 400);
}

$result = handleLessonImageUpload($_FILES['file']);
if (!$result['ok']) {
    jsonError((string) ($result['error'] ?? 'Upload failed.'), 400);
}

$relativePath = (string) $result['path'];

// TinyMCE expects the `location` key; also return `path` for API consumers
jsonResponse([
    'success'  => true,
    'path'     => $relativePath,
    'location' => '../' . $relativePath,
], 201);

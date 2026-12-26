<?php
/**
 * NetSec Knowledge — Secure Image Upload Helper (Stage 6)
 * Validates upload errors, file size, true MIME type (finfo + getimagesize),
 * and generates safe randomized filenames inside public/uploads/lessons/.
 */

declare(strict_types=1);

if (!defined('NETSEC_APP')) {
    http_response_code(403);
    exit('Direct access forbidden.');
}

/**
 * Handle an uploaded image file from $_FILES[$fieldName].
 *
 * @return array{ok: bool, path?: string, error?: string}
 */
function handleLessonImageUpload(array $file): array
{
    if (!isset($file['error']) || is_array($file['error'])) {
        return ['ok' => false, 'error' => 'Invalid upload payload.'];
    }

    switch ((int) $file['error']) {
        case UPLOAD_ERR_OK:
            break;
        case UPLOAD_ERR_NO_FILE:
            return ['ok' => false, 'error' => 'No file uploaded.'];
        case UPLOAD_ERR_INI_SIZE:
        case UPLOAD_ERR_FORM_SIZE:
            return ['ok' => false, 'error' => 'Image exceeds the 2 MB maximum size limit.'];
        default:
            return ['ok' => false, 'error' => 'File upload failed with an unexpected error.'];
    }

    $tmpPath = (string) ($file['tmp_name'] ?? '');
    if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
        return ['ok' => false, 'error' => 'Invalid uploaded file source.'];
    }

    $size = (int) ($file['size'] ?? 0);
    if ($size <= 0 || $size > UPLOAD_MAX_BYTES) {
        return ['ok' => false, 'error' => 'Image must be smaller than 2 MB.'];
    }

    // Verify true MIME type from file bytes (never trust client filename/type)
    $mime = '';
    if (function_exists('finfo_open')) {
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        if ($finfo !== false) {
            $mime = (string) finfo_file($finfo, $tmpPath);
            finfo_close($finfo);
        }
    }

    // Double-check with getimagesize() to confirm genuine raster image
    $imgInfo = @getimagesize($tmpPath);
    if ($imgInfo === false) {
        return ['ok' => false, 'error' => 'Uploaded file is not a valid image.'];
    }

    if ($mime === '') {
        $mime = (string) ($imgInfo['mime'] ?? '');
    }

    if (!array_key_exists($mime, UPLOAD_ALLOWED_MIME)) {
        return ['ok' => false, 'error' => 'Only JPG, PNG, and WebP images are allowed.'];
    }

    $allowedImageTypes = [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP];
    if (!in_array((int) $imgInfo[2], $allowedImageTypes, true)) {
        return ['ok' => false, 'error' => 'Unsupported image format.'];
    }

    if (!is_dir(UPLOAD_LESSONS_DIR) && !mkdir(UPLOAD_LESSONS_DIR, 0755, true)) {
        return ['ok' => false, 'error' => 'Upload directory is not writable.'];
    }

    $ext = UPLOAD_ALLOWED_MIME[$mime];
    $safeName = 'lesson_' . date('Ymd_His') . '_' . bin2hex(random_bytes(8)) . '.' . $ext;
    $destination = UPLOAD_LESSONS_DIR . '/' . $safeName;

    if (!move_uploaded_file($tmpPath, $destination)) {
        return ['ok' => false, 'error' => 'Failed to save uploaded image on server.'];
    }

    @chmod($destination, 0644);

    return [
        'ok'   => true,
        'path' => 'uploads/lessons/' . $safeName,
    ];
}

/**
 * Safely delete a previously uploaded lesson thumbnail if inside uploads/lessons/.
 */
function deleteLessonImageIfLocal(?string $relativePath): void
{
    $path = (string) $relativePath;
    if (!str_starts_with($path, 'uploads/lessons/')) {
        return;
    }

    $full = UPLOAD_LESSONS_DIR . '/' . basename($path);
    if (is_file($full)) {
        @unlink($full);
    }
}

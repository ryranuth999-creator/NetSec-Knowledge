<?php
/**
 * InfinityFree /htdocs/ Root Entry Point
 * Delegates root requests (/, /?check=db) directly to public/index.php.
 */

declare(strict_types=1);

require __DIR__ . '/public/index.php';

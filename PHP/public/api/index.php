<?php
declare(strict_types=1);

define('BDNEWS_PUBLIC', dirname(__DIR__));

function locate_bootstrap(): string
{
    $here = __DIR__;
    $candidates = [
        dirname($here, 2) . '/app/bootstrap.php',
        dirname($here, 2) . '/bdnews/app/bootstrap.php',
    ];
    foreach ($candidates as $file) {
        if (is_file($file)) {
            return $file;
        }
    }
    http_response_code(500);
    header('Content-Type: text/plain; charset=utf-8');
    echo "bdnews application folder was not found. Keep app/ beside public/, or at ~/bdnews/app when public files live in public_html.\n";
    exit;
}

require locate_bootstrap();
handle_request();

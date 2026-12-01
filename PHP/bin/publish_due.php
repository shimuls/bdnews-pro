<?php
declare(strict_types=1);

require dirname(__DIR__) . '/app/bootstrap.php';

if (PHP_SAPI !== 'cli') {
    exit(1);
}

$count = publish_due(db());
fwrite(STDOUT, "published={$count}\n");

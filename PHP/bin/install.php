<?php
declare(strict_types=1);

require dirname(__DIR__) . '/app/bootstrap.php';

if (PHP_SAPI !== 'cli') {
    fwrite(STDERR, "Run install from the command line, or call POST /api/v1/install with the install token.\n");
    exit(1);
}

$last = null;
for ($attempt = 1; $attempt <= 30; $attempt++) {
    try {
        db()->query('SELECT 1');
        $last = null;
        break;
    } catch (Throwable $error) {
        $last = $error;
        fwrite(STDERR, "Waiting for MySQL ({$attempt}/30)\n");
        sleep(2);
    }
}
if ($last instanceof Throwable) {
    fwrite(STDERR, $last->getMessage() . PHP_EOL);
    exit(1);
}

$result = install_database();
fwrite(STDOUT, json_encode($result, JSON_UNESCAPED_UNICODE) . PHP_EOL);

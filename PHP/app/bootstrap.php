<?php
declare(strict_types=1);

function config(): array
{
    static $config = null;
    if ($config !== null) {
        return $config;
    }
    $root = dirname(__DIR__);
    $public = defined('BDNEWS_PUBLIC') ? BDNEWS_PUBLIC : $root . '/public';
    $flag = static function (string $name): bool {
        $value = getenv($name);
        return is_string($value) && in_array(strtolower($value), ['1', 'true', 'yes'], true);
    };
    $config = [
        'db_host' => getenv('DB_HOST') ?: '127.0.0.1',
        'db_port' => getenv('DB_PORT') ?: '3306',
        'db_name' => getenv('DB_NAME') ?: 'bdnews',
        'db_user' => getenv('DB_USER') ?: 'bdnews',
        'db_pass' => getenv('DB_PASSWORD') ?: '',
        'jwt_secret' => getenv('JWT_SECRET') ?: '',
        'cors' => getenv('CORS_ORIGINS') ?: '',
        'demo_seed' => $flag('DEMO_SEED'),
        'demo_hint' => $flag('DEMO_HINT'),
        'install_token' => getenv('INSTALL_TOKEN') ?: '',
        'app_env' => getenv('APP_ENV') ?: 'production',
        'upload_dir' => $public . DIRECTORY_SEPARATOR . 'uploads',
        'max_upload' => 10 * 1024 * 1024,
    ];
    $local = $root . '/config/config.local.php';
    if (is_file($local)) {
        $file = require $local;
        if (is_array($file)) {
            $config = array_merge($config, $file);
        }
    }
    return $config;
}

function cfg(string $key): mixed
{
    return config()[$key] ?? null;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    if (cfg('db_pass') === '') {
        throw new RuntimeException('Database password is not configured');
    }
    $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', cfg('db_host'), cfg('db_port'), cfg('db_name'));
    $pdo = new PDO($dsn, (string) cfg('db_user'), (string) cfg('db_pass'), [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    $pdo->exec("SET time_zone = '+00:00'");
    return $pdo;
}

function fail(int $status, string $detail): never
{
    if (!headers_sent()) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode(['detail' => $detail], JSON_UNESCAPED_UNICODE);
    exit;
}

function ok(mixed $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function json_body(): array
{
    $raw = file_get_contents('php://input') ?: '';
    if (trim($raw) === '') {
        return [];
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        fail(400, 'অবৈধ JSON');
    }
    return $data;
}

function iso(?string $value): ?string
{
    if ($value === null || $value === '') {
        return null;
    }
    return (new DateTimeImmutable($value, new DateTimeZone('UTC')))->format('c');
}

set_exception_handler(static function (Throwable $error): void {
    if (PHP_SAPI === 'cli') {
        fwrite(STDERR, $error->getMessage() . PHP_EOL);
        exit(1);
    }
    $detail = cfg('app_env') === 'demo' ? $error->getMessage() : 'সার্ভার ত্রুটি';
    fail(500, $detail);
});

require __DIR__ . '/permissions.php';
require __DIR__ . '/seed.php';
require __DIR__ . '/api.php';

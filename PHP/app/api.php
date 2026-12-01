<?php
declare(strict_types=1);

function handle_request(): void
{
    send_cors();
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
    try {
        if (table_exists('articles')) {
            publish_due(db());
        }
    } catch (Throwable) {
        // Install and health report a database problem themselves.
    }

    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    $path = request_path();

    if ($method === 'GET' && $path === '/health') {
        health();
    }
    if ($method === 'POST' && $path === '/install') {
        install_http();
    }
    if ($method === 'POST' && $path === '/auth/bootstrap-admin') {
        bootstrap_admin();
    }
    if ($method === 'POST' && $path === '/auth/login') {
        login();
    }
    if ($method === 'GET' && $path === '/auth/me') {
        ok(user_out(current_user()));
    }
    if ($method === 'GET' && $path === '/categories') {
        list_categories();
    }
    if ($method === 'POST' && $path === '/categories') {
        create_category();
    }
    if ($method === 'GET' && $path === '/public/articles') {
        public_articles();
    }
    if ($method === 'GET' && preg_match('#^/public/articles/([^/]+)$#', $path, $match)) {
        public_article(rawurldecode($match[1]));
    }
    if ($method === 'GET' && $path === '/cms/roles') {
        list_roles();
    }
    if ($method === 'GET' && $path === '/cms/users') {
        list_users();
    }
    if ($method === 'POST' && $path === '/cms/users') {
        create_user();
    }
    if (preg_match('#^/cms/users/(\d+)(?:/update)?$#', $path, $match) && in_array($method, ['PATCH', 'POST'], true)) {
        update_user((int) $match[1]);
    }
    if ($method === 'GET' && $path === '/cms/articles') {
        cms_articles();
    }
    if ($method === 'POST' && $path === '/cms/articles') {
        create_article();
    }
    if (preg_match('#^/cms/articles/(\d+)/submit$#', $path, $match) && $method === 'POST') {
        transition_article((int) $match[1], 'submit');
    }
    if (preg_match('#^/cms/articles/(\d+)/review$#', $path, $match) && $method === 'POST') {
        review_article((int) $match[1]);
    }
    if (preg_match('#^/cms/articles/(\d+)/schedule$#', $path, $match) && $method === 'POST') {
        schedule_article((int) $match[1]);
    }
    if (preg_match('#^/cms/articles/(\d+)/publish$#', $path, $match) && $method === 'POST') {
        transition_article((int) $match[1], 'publish');
    }
    if (preg_match('#^/cms/articles/(\d+)/archive$#', $path, $match) && $method === 'POST') {
        transition_article((int) $match[1], 'archive');
    }
    if (preg_match('#^/cms/articles/(\d+)/revisions/(\d+)/restore$#', $path, $match) && $method === 'POST') {
        restore_revision((int) $match[1], (int) $match[2]);
    }
    if (preg_match('#^/cms/articles/(\d+)/revisions$#', $path, $match) && $method === 'GET') {
        list_revisions((int) $match[1]);
    }
    if (preg_match('#^/cms/articles/(\d+)(?:/update)?$#', $path, $match) && in_array($method, ['PATCH', 'POST'], true)) {
        update_article((int) $match[1]);
    }
    if (preg_match('#^/cms/articles/(\d+)(?:/delete)?$#', $path, $match) && ($method === 'DELETE' || ($method === 'POST' && str_ends_with($path, '/delete')))) {
        delete_article((int) $match[1]);
    }
    if ($method === 'GET' && $path === '/media') {
        list_media();
    }
    if ($method === 'POST' && $path === '/media/upload') {
        upload_media();
    }
    fail(404, 'এই ঠিকানা পাওয়া যায়নি');
}

function request_path(): string
{
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    if (str_starts_with($path, '/api/v1')) {
        $path = substr($path, strlen('/api/v1')) ?: '/';
    }
    $path = '/' . trim($path, '/');
    return $path === '/' ? '/' : rtrim($path, '/');
}

function send_cors(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed = array_values(array_filter(array_map('trim', explode(',', (string) cfg('cors')))));
    if ($origin !== '' && in_array($origin, $allowed, true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
    }
    header('Access-Control-Allow-Headers: Authorization, Content-Type, X-Editorial-Decision, X-Editorial-Note');
    header('Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS');
}

function table_exists(string $table): bool
{
    $stmt = db()->prepare('SHOW TABLES LIKE ?');
    $stmt->execute([$table]);
    return (bool) $stmt->fetchColumn();
}

function publish_due(PDO $db): int
{
    $stmt = $db->query("UPDATE articles SET status = 'published', published_at = UTC_TIMESTAMP(), scheduled_at = NULL WHERE status = 'scheduled' AND scheduled_at IS NOT NULL AND scheduled_at <= UTC_TIMESTAMP()");
    return $stmt === false ? 0 : $stmt->rowCount();
}

function health(): void
{
    db()->query('SELECT 1');
    $payload = ['ok' => true, 'service' => 'bdnews-php'];
    if (cfg('demo_hint')) {
        $payload['demo'] = true;
        $payload['accounts'] = array_map(static fn (array $account): array => [
            'role' => $account['role'],
            'email' => $account['email'],
            'password' => $account['password'],
        ], demo_accounts());
    }
    ok($payload);
}

function install_http(): void
{
    $token = (string) cfg('install_token');
    $given = (string) (json_body()['token'] ?? '');
    if ($token === '' || str_starts_with($token, 'CHANGE') || !hash_equals($token, $given)) {
        fail(403, 'ইনস্টল টোকেন সঠিক নয়');
    }
    ok(install_database());
}

function bearer_token(): string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if ($header === '' && function_exists('getallheaders')) {
        foreach (getallheaders() ?: [] as $name => $value) {
            if (strcasecmp((string) $name, 'Authorization') === 0) {
                $header = (string) $value;
            }
        }
    }
    return preg_match('/^Bearer\s+(\S+)$/i', $header, $match) ? $match[1] : '';
}

function b64url(string $value): string
{
    return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
}

function issue_token(int $userId): string
{
    if (strlen((string) cfg('jwt_secret')) < 16) {
        fail(500, 'JWT secret is not configured');
    }
    $body = b64url(json_encode(['sub' => $userId, 'exp' => time() + 43200], JSON_THROW_ON_ERROR));
    $sig = b64url(hash_hmac('sha256', $body, (string) cfg('jwt_secret'), true));
    return $body . '.' . $sig;
}

function token_user_id(string $token): int
{
    $parts = explode('.', $token);
    if (count($parts) !== 2 || strlen((string) cfg('jwt_secret')) < 16) {
        return 0;
    }
    $expected = b64url(hash_hmac('sha256', $parts[0], (string) cfg('jwt_secret'), true));
    if (!hash_equals($expected, $parts[1])) {
        return 0;
    }
    $json = base64_decode(strtr($parts[0], '-_', '+/'), true);
    $data = json_decode($json ?: '', true);
    if (!is_array($data) || (int) ($data['exp'] ?? 0) < time()) {
        return 0;
    }
    return (int) $data['sub'];
}

function current_user(): array
{
    $id = token_user_id(bearer_token());
    $user = $id > 0 ? user_by_id($id) : null;
    if (!$user || !(int) $user['is_active']) {
        fail(401, 'লগইন প্রয়োজন');
    }
    return $user;
}

function user_by_id(int $id): ?array
{
    $stmt = db()->prepare('SELECT * FROM users WHERE id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    return $row ?: null;
}

function user_out(array $user): array
{
    return [
        'id' => (int) $user['id'],
        'full_name' => $user['full_name'],
        'email' => $user['email'],
        'role' => $user['role'],
        'is_active' => (bool) (int) $user['is_active'],
    ];
}

function request_header(string $name): ?string
{
    $key = 'HTTP_' . strtoupper(str_replace('-', '_', $name));
    if (!empty($_SERVER[$key])) {
        return (string) $_SERVER[$key];
    }
    if (function_exists('getallheaders')) {
        foreach (getallheaders() ?: [] as $header => $value) {
            if (strcasecmp((string) $header, $name) === 0) {
                return (string) $value;
            }
        }
    }
    return null;
}

function audit(?int $userId, string $action, string $entity, int $entityId, array $details = []): void
{
    $stmt = db()->prepare('INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?)');
    $stmt->execute([$userId, $action, $entity, $entityId, json_encode($details, JSON_UNESCAPED_UNICODE)]);
}

function article_by_id(int $id): ?array
{
    $stmt = db()->prepare('SELECT * FROM articles WHERE id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    return $row ?: null;
}

function article_out(array $row): array
{
    $body = $row['body_json'];
    if (is_string($body)) {
        $body = json_decode($body, true) ?: [];
    }
    return [
        'id' => (int) $row['id'],
        'headline_bn' => $row['headline_bn'],
        'slug' => $row['slug'],
        'summary_bn' => $row['summary_bn'],
        'body_json' => $body,
        'category_id' => $row['category_id'] !== null ? (int) $row['category_id'] : null,
        'author_id' => (int) $row['author_id'],
        'status' => $row['status'],
        'is_featured' => (bool) (int) $row['is_featured'],
        'is_breaking' => (bool) (int) $row['is_breaking'],
        'seo_title_bn' => $row['seo_title_bn'],
        'seo_description_bn' => $row['seo_description_bn'],
        'rejection_note' => $row['rejection_note'],
        'scheduled_at' => iso($row['scheduled_at']),
        'published_at' => iso($row['published_at']),
        'created_at' => iso($row['created_at']),
        'updated_at' => iso($row['updated_at']),
    ];
}

function snapshot(array $article): array
{
    return article_out($article);
}

function add_revision(array $article, array $user, string $note): void
{
    $stmt = db()->prepare('SELECT COALESCE(MAX(version), 0) FROM article_revisions WHERE article_id = ?');
    $stmt->execute([(int) $article['id']]);
    $version = (int) $stmt->fetchColumn() + 1;
    $insert = db()->prepare('INSERT INTO article_revisions (article_id, version, snapshot, change_note, changed_by) VALUES (?, ?, ?, ?, ?)');
    $insert->execute([(int) $article['id'], $version, json_encode(snapshot($article), JSON_UNESCAPED_UNICODE), $note, (int) $user['id']]);
}

function assert_slug(string $slug): void
{
    if ($slug === '' || strlen($slug) > 600 || !preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $slug)) {
        fail(422, 'স্লাগ শুধু ছোট হাতের ইংরেজি, সংখ্যা ও হাইফেন দিয়ে লিখুন');
    }
}

function assert_category(?int $id): void
{
    if ($id === null) {
        return;
    }
    $stmt = db()->prepare('SELECT id FROM categories WHERE id = ? AND is_active = 1');
    $stmt->execute([$id]);
    if (!$stmt->fetchColumn()) {
        fail(422, 'বিভাগ পাওয়া যায়নি');
    }
}

function bootstrap_admin(): void
{
    $body = json_body();
    $secret = (string) cfg('bootstrap_secret');
    $given = (string) ($body['bootstrap_secret'] ?? '');
    if ($secret === '' || str_starts_with($secret, 'CHANGE') || !hash_equals($secret, $given)) {
        fail(403, 'Bootstrap secret is not configured or invalid');
    }
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $name = trim((string) ($body['full_name'] ?? ''));
    $password = (string) ($body['password'] ?? '');
    if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 12) {
        fail(422, 'নাম, ইমেইল এবং কমপক্ষে ১২ অক্ষরের পাসওয়ার্ড দিন');
    }
    $db = db();
    $db->beginTransaction();
    try {
        $exists = (int) $db->query("SELECT COUNT(*) FROM users WHERE role = 'super_admin'")->fetchColumn();
        if ($exists > 0) {
            fail(409, 'প্রাথমিক প্রশাসক ইতোমধ্যে তৈরি হয়েছে');
        }
        $emailStmt = $db->prepare('SELECT id FROM users WHERE email = ?');
        $emailStmt->execute([$email]);
        if ($emailStmt->fetchColumn()) {
            fail(409, 'Email already exists');
        }
        $insert = $db->prepare('INSERT INTO users (full_name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, 1)');
        $insert->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT), 'super_admin']);
        $id = (int) $db->lastInsertId();
        $db->commit();
    } catch (Throwable $error) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        throw $error;
    }
    $user = user_by_id($id);
    ok(user_out($user ?: []), 201);
}

function login(): void
{
    $body = json_body();
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $password = (string) ($body['password'] ?? '');
    $stmt = db()->prepare('SELECT * FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();
    if (!$user || !(int) $user['is_active'] || !password_verify($password, $user['password_hash'])) {
        fail(401, 'ইমেইল অথবা পাসওয়ার্ড সঠিক নয়');
    }
    ok(['access_token' => issue_token((int) $user['id']), 'token_type' => 'bearer']);
}

function list_categories(): void
{
    $rows = db()->query('SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order, name_bn')->fetchAll();
    ok(array_map(static fn (array $row): array => [
        'id' => (int) $row['id'],
        'name_bn' => $row['name_bn'],
        'slug' => $row['slug'],
        'parent_id' => $row['parent_id'] !== null ? (int) $row['parent_id'] : null,
        'is_active' => (bool) (int) $row['is_active'],
        'display_order' => (int) $row['display_order'],
    ], $rows));
}

function create_category(): void
{
    $user = current_user();
    require_perm($user, 'category.manage');
    $body = json_body();
    $name = trim((string) ($body['name_bn'] ?? ''));
    $slug = trim((string) ($body['slug'] ?? ''));
    $order = (int) ($body['display_order'] ?? 0);
    if ($name === '') {
        fail(422, 'বিভাগের নাম দিন');
    }
    assert_slug($slug);
    $exists = db()->prepare('SELECT id FROM categories WHERE slug = ?');
    $exists->execute([$slug]);
    if ($exists->fetchColumn()) {
        fail(409, 'এই স্লাগটি আগে ব্যবহার করা হয়েছে');
    }
    $insert = db()->prepare('INSERT INTO categories (name_bn, slug, display_order, is_active) VALUES (?, ?, ?, 1)');
    $insert->execute([$name, $slug, $order]);
    $id = (int) db()->lastInsertId();
    audit((int) $user['id'], 'category.create', 'category', $id);
    $stmt = db()->prepare('SELECT * FROM categories WHERE id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    ok([
        'id' => $id,
        'name_bn' => $row['name_bn'],
        'slug' => $row['slug'],
        'parent_id' => null,
        'is_active' => true,
        'display_order' => (int) $row['display_order'],
    ], 201);
}

function public_articles(): void
{
    $limit = min(100, max(1, (int) ($_GET['limit'] ?? 20)));
    $offset = max(0, (int) ($_GET['offset'] ?? 0));
    $categoryId = isset($_GET['category_id']) && $_GET['category_id'] !== '' ? (int) $_GET['category_id'] : 0;
    $q = trim((string) ($_GET['q'] ?? ''));
    if (mb_strlen($q) > 150) {
        fail(422, 'অনুসন্ধান সর্বোচ্চ ১৫০ অক্ষর');
    }
    $sql = 'SELECT * FROM articles WHERE status = ?';
    $params = ['published'];
    if ($categoryId > 0) {
        $sql .= ' AND category_id = ?';
        $params[] = $categoryId;
    }
    if ($q !== '') {
        $like = '%' . str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $q) . '%';
        $sql .= " AND (headline_bn LIKE ? OR summary_bn LIKE ?) ESCAPE '\\\\'";
        $params[] = $like;
        $params[] = $like;
    }
    $sql .= ' ORDER BY published_at DESC LIMIT ' . $limit . ' OFFSET ' . $offset;
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    ok(array_map('article_out', $stmt->fetchAll()));
}

function public_article(string $slug): void
{
    $stmt = db()->prepare('SELECT * FROM articles WHERE slug = ? AND status = ?');
    $stmt->execute([$slug, 'published']);
    $row = $stmt->fetch();
    if (!$row) {
        fail(404, 'সংবাদ পাওয়া যায়নি');
    }
    ok(article_out($row));
}

function list_roles(): void
{
    require_perm(current_user(), 'user.read');
    $roles = [];
    foreach (role_labels() as $name => $label) {
        $granted = role_permissions()[$name];
        $roles[] = [
            'name' => $name,
            'label' => $label,
            'permissions' => $granted === ['*'] ? array_keys(permission_descriptions()) : $granted,
        ];
    }
    ok($roles);
}

function list_users(): void
{
    require_perm(current_user(), 'user.read');
    $rows = db()->query('SELECT * FROM users ORDER BY full_name')->fetchAll();
    ok(array_map('user_out', $rows));
}

function create_user(): void
{
    $actor = current_user();
    require_perm($actor, 'user.manage');
    $body = json_body();
    $name = trim((string) ($body['full_name'] ?? ''));
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $password = (string) ($body['password'] ?? '');
    $role = (string) ($body['role'] ?? '');
    if (mb_strlen($name) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 12) {
        fail(422, 'নাম, ইমেইল এবং কমপক্ষে ১২ অক্ষরের পাসওয়ার্ড দিন');
    }
    if (!isset(role_permissions()[$role])) {
        fail(422, 'অজানা ব্যবহারকারী ভূমিকা');
    }
    if (!in_array($role, assignable_roles($actor['role']), true)) {
        fail(403, 'এই ভূমিকা বরাদ্দ করার অনুমতি নেই');
    }
    $exists = db()->prepare('SELECT id FROM users WHERE email = ?');
    $exists->execute([$email]);
    if ($exists->fetchColumn()) {
        fail(409, 'এই ইমেইল আগে ব্যবহার করা হয়েছে');
    }
    $insert = db()->prepare('INSERT INTO users (full_name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, 1)');
    $insert->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT), $role]);
    $id = (int) db()->lastInsertId();
    audit((int) $actor['id'], 'user.create', 'user', $id, ['role' => $role]);
    ok(user_out(user_by_id($id) ?: []), 201);
}

function update_user(int $id): void
{
    $actor = current_user();
    require_perm($actor, 'user.manage');
    $target = user_by_id($id);
    if (!$target) {
        fail(404, 'ব্যবহারকারী পাওয়া যায়নি');
    }
    $body = json_body();
    $roleChange = array_key_exists('role', $body) && $body['role'] !== null;
    $activeChange = array_key_exists('is_active', $body) && $body['is_active'] !== null;
    if ((int) $target['id'] === (int) $actor['id'] && $activeChange && !$body['is_active']) {
        fail(409, 'নিজের অ্যাকাউন্ট নিষ্ক্রিয় করা যাবে না');
    }
    if ($target['role'] === 'super_admin' && ($roleChange || ($activeChange && !$body['is_active']))) {
        $count = (int) db()->query("SELECT COUNT(*) FROM users WHERE role = 'super_admin' AND is_active = 1")->fetchColumn();
        if ($count <= 1) {
            fail(409, 'শেষ সক্রিয় সুপার অ্যাডমিনের ভূমিকা বা অ্যাকাউন্ট পরিবর্তন করা যাবে না');
        }
    }
    if ($roleChange) {
        $role = (string) $body['role'];
        if (!in_array($role, assignable_roles($actor['role']), true)) {
            fail(403, 'এই ভূমিকা বরাদ্দ করার অনুমতি নেই');
        }
        if ($target['role'] === 'super_admin' && $actor['role'] !== 'super_admin') {
            fail(403, 'সুপার অ্যাডমিনের ভূমিকা পরিবর্তন করা যাবে না');
        }
        $target['role'] = $role;
    }
    if ($activeChange) {
        if ($target['role'] === 'super_admin' && !$body['is_active'] && $actor['role'] !== 'super_admin') {
            fail(403, 'সুপার অ্যাডমিন নিষ্ক্রিয় করার অনুমতি নেই');
        }
        $target['is_active'] = $body['is_active'] ? 1 : 0;
    }
    $stmt = db()->prepare('UPDATE users SET role = ?, is_active = ? WHERE id = ?');
    $stmt->execute([$target['role'], (int) $target['is_active'], $id]);
    audit((int) $actor['id'], 'user.update', 'user', $id, ['role' => $target['role'], 'is_active' => (bool) (int) $target['is_active']]);
    ok(user_out(user_by_id($id) ?: []));
}

function cms_articles(): void
{
    $user = current_user();
    $sql = 'SELECT * FROM articles';
    $where = [];
    $params = [];
    if (!can($user, '*') && !can($user, 'article.read_all')) {
        $where[] = 'author_id = ?';
        $params[] = (int) $user['id'];
    }
    $status = (string) ($_GET['status_filter'] ?? '');
    if ($status !== '') {
        $allowed = ['draft', 'submitted', 'in_review', 'returned', 'rejected', 'approved', 'scheduled', 'published', 'archived'];
        if (!in_array($status, $allowed, true)) {
            fail(422, 'অবৈধ অবস্থা');
        }
        $where[] = 'status = ?';
        $params[] = $status;
    }
    if ($where) {
        $sql .= ' WHERE ' . implode(' AND ', $where);
    }
    $sql .= ' ORDER BY updated_at DESC';
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    ok(array_map('article_out', $stmt->fetchAll()));
}

function create_article(): void
{
    $user = current_user();
    require_perm($user, 'article.create');
    $body = json_body();
    $fields = article_input($body, true);
    $exists = db()->prepare('SELECT id FROM articles WHERE slug = ?');
    $exists->execute([$fields['slug']]);
    if ($exists->fetchColumn()) {
        fail(409, 'এই URL আগে ব্যবহার করা হয়েছে');
    }
    $insert = db()->prepare('INSERT INTO articles (headline_bn, slug, summary_bn, body_json, category_id, author_id, status, is_featured, is_breaking, seo_title_bn, seo_description_bn) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $insert->execute([
        $fields['headline_bn'],
        $fields['slug'],
        $fields['summary_bn'],
        json_encode($fields['body_json'], JSON_UNESCAPED_UNICODE),
        $fields['category_id'],
        (int) $user['id'],
        'draft',
        $fields['is_featured'],
        $fields['is_breaking'],
        $fields['seo_title_bn'],
        $fields['seo_description_bn'],
    ]);
    $id = (int) db()->lastInsertId();
    $article = article_by_id($id);
    add_revision($article, $user, 'প্রথম খসড়া');
    audit((int) $user['id'], 'article.create', 'article', $id);
    ok(article_out($article), 201);
}

function article_input(array $body, bool $creating): array
{
    $headline = trim((string) ($body['headline_bn'] ?? ''));
    $slug = trim((string) ($body['slug'] ?? ''));
    $summary = trim((string) ($body['summary_bn'] ?? ''));
    if ($creating && (mb_strlen($headline) < 5 || mb_strlen($summary) < 10 || $slug === '')) {
        fail(422, 'শিরোনাম, স্লাগ এবং সংক্ষিপ্ত বিবরণ দিন');
    }
    if (array_key_exists('slug', $body)) {
        assert_slug($slug);
    }
    if (array_key_exists('headline_bn', $body) && mb_strlen($headline) < 5) {
        fail(422, 'শিরোনাম কমপক্ষে ৫ অক্ষরের হতে হবে');
    }
    if (array_key_exists('summary_bn', $body) && mb_strlen($summary) < 10) {
        fail(422, 'সংক্ষিপ্ত বিবরণ কমপক্ষে ১০ অক্ষরের হতে হবে');
    }
    $categoryId = array_key_exists('category_id', $body) && $body['category_id'] !== null && $body['category_id'] !== ''
        ? (int) $body['category_id']
        : null;
    if ($categoryId !== null) {
        assert_category($categoryId);
    }
    $content = $body['body_json'] ?? ['content' => ''];
    if (!is_array($content)) {
        fail(422, 'সংবাদের মূল লেখা সঠিক নয়');
    }
    return [
        'headline_bn' => $headline,
        'slug' => $slug,
        'summary_bn' => $summary,
        'body_json' => $content,
        'category_id' => $categoryId,
        'is_featured' => !empty($body['is_featured']) ? 1 : 0,
        'is_breaking' => !empty($body['is_breaking']) ? 1 : 0,
        'seo_title_bn' => isset($body['seo_title_bn']) ? trim((string) $body['seo_title_bn']) : null,
        'seo_description_bn' => isset($body['seo_description_bn']) ? trim((string) $body['seo_description_bn']) : null,
    ];
}

function update_article(int $id): void
{
    $user = current_user();
    $article = article_by_id($id);
    if (!$article) {
        fail(404, 'সংবাদ পাওয়া যায়নি');
    }
    $owns = (int) $article['author_id'] === (int) $user['id'];
    $editor = can($user, '*') || can($user, 'article.update_any');
    if (!$editor && !(can($user, 'article.update_own') && $owns)) {
        fail(403, 'এই সংবাদ সম্পাদনার অনুমতি নেই');
    }
    if ($article['status'] === 'published' && !$editor) {
        fail(403, 'প্রকাশিত সংবাদ সম্পাদনার অনুমতি নেই');
    }
    $body = json_body();
    $changes = [];
    $map = [
        'headline_bn' => 'headline_bn',
        'slug' => 'slug',
        'summary_bn' => 'summary_bn',
        'category_id' => 'category_id',
        'is_featured' => 'is_featured',
        'is_breaking' => 'is_breaking',
        'seo_title_bn' => 'seo_title_bn',
        'seo_description_bn' => 'seo_description_bn',
    ];
    foreach ($map as $key => $column) {
        if (!array_key_exists($key, $body) || $body[$key] === null) {
            continue;
        }
        if ($key === 'slug') {
            assert_slug(trim((string) $body[$key]));
            $slug = trim((string) $body[$key]);
            if ($slug !== $article['slug']) {
                $exists = db()->prepare('SELECT id FROM articles WHERE slug = ? AND id <> ?');
                $exists->execute([$slug, $id]);
                if ($exists->fetchColumn()) {
                    fail(409, 'এই URL স্লাগটি অন্য সংবাদে ব্যবহৃত হয়েছে');
                }
            }
            $changes[$column] = $slug;
        } elseif ($key === 'headline_bn') {
            $headline = trim((string) $body[$key]);
            if (mb_strlen($headline) < 5) {
                fail(422, 'শিরোনাম কমপক্ষে ৫ অক্ষরের হতে হবে');
            }
            $changes[$column] = $headline;
        } elseif ($key === 'summary_bn') {
            $summary = trim((string) $body[$key]);
            if (mb_strlen($summary) < 10) {
                fail(422, 'সংক্ষিপ্ত বিবরণ কমপক্ষে ১০ অক্ষরের হতে হবে');
            }
            $changes[$column] = $summary;
        } elseif ($key === 'category_id') {
            $categoryId = (int) $body[$key];
            assert_category($categoryId);
            $changes[$column] = $categoryId;
        } elseif ($key === 'is_featured' || $key === 'is_breaking') {
            $changes[$column] = !empty($body[$key]) ? 1 : 0;
        } else {
            $changes[$column] = trim((string) $body[$key]);
        }
    }
    if (array_key_exists('body_json', $body) && is_array($body['body_json'])) {
        $changes['body_json'] = json_encode($body['body_json'], JSON_UNESCAPED_UNICODE);
    }
    if (!$changes) {
        ok(article_out($article));
    }
    $note = trim((string) ($_GET['change_note'] ?? 'সম্পাদনার আগের সংস্করণ'));
    add_revision($article, $user, $note !== '' ? $note : 'সম্পাদনার আগের সংস্করণ');
    $sets = [];
    $params = [];
    foreach ($changes as $column => $value) {
        $sets[] = $column . ' = ?';
        $params[] = $value;
    }
    $params[] = $id;
    db()->prepare('UPDATE articles SET ' . implode(', ', $sets) . ' WHERE id = ?')->execute($params);
    audit((int) $user['id'], 'article.update', 'article', $id);
    ok(article_out(article_by_id($id) ?: $article));
}

function transition_article(int $id, string $action): void
{
    $user = current_user();
    $article = article_by_id($id);
    if (!$article) {
        fail(404, 'সংবাদ পাওয়া যায়নি');
    }
    if ($action === 'submit') {
        require_perm($user, 'article.submit');
        $privileged = in_array($user['role'], ['super_admin', 'admin', 'chief_editor', 'editor'], true);
        if ((int) $article['author_id'] !== (int) $user['id'] && !$privileged) {
            fail(403, 'অনুমতি নেই');
        }
        if (!in_array($article['status'], ['draft', 'returned'], true)) {
            fail(409, 'এই অবস্থায় জমা দেওয়া যাবে না');
        }
        $article['status'] = 'submitted';
        add_revision($article, $user, 'সম্পাদনার জন্য জমা');
        db()->prepare('UPDATE articles SET status = ? WHERE id = ?')->execute(['submitted', $id]);
        audit((int) $user['id'], 'article.submit', 'article', $id);
    } elseif ($action === 'publish') {
        require_perm($user, 'article.publish');
        if ($article['status'] !== 'approved') {
            fail(409, 'প্রকাশের আগে সম্পাদকীয় অনুমোদন প্রয়োজন');
        }
        $article['status'] = 'published';
        add_revision($article, $user, 'প্রকাশিত');
        db()->prepare("UPDATE articles SET status = 'published', published_at = UTC_TIMESTAMP(), scheduled_at = NULL WHERE id = ?")->execute([$id]);
        audit((int) $user['id'], 'article.publish', 'article', $id);
    } elseif ($action === 'archive') {
        require_perm($user, 'article.archive');
        if (!in_array($article['status'], ['published', 'scheduled', 'approved', 'rejected'], true)) {
            fail(409, 'এই অবস্থায় আর্কাইভ করা যাবে না');
        }
        $article['status'] = 'archived';
        add_revision($article, $user, 'আর্কাইভ / অপ্রকাশিত');
        db()->prepare("UPDATE articles SET status = 'archived', scheduled_at = NULL WHERE id = ?")->execute([$id]);
        audit((int) $user['id'], 'article.archive', 'article', $id);
    }
    ok(article_out(article_by_id($id) ?: $article));
}

function review_article(int $id): void
{
    $user = current_user();
    require_perm($user, 'article.review');
    $article = article_by_id($id);
    if (!$article) {
        fail(404, 'সংবাদ পাওয়া যায়নি');
    }
    if (!in_array($article['status'], ['submitted', 'in_review'], true)) {
        fail(409, 'সংবাদটি পর্যালোচনার জন্য জমা নেই');
    }
    $decision = (string) request_header('X-Editorial-Decision');
    $note = request_header('X-Editorial-Note');
    $next = ['approve' => 'approved', 'return' => 'returned', 'reject' => 'rejected'][$decision] ?? '';
    if ($next === '') {
        fail(400, 'অবৈধ সিদ্ধান্ত');
    }
    $article['status'] = $next;
    $article['rejection_note'] = $note;
    add_revision($article, $user, 'সম্পাদকীয় সিদ্ধান্ত: ' . $decision);
    db()->prepare('UPDATE articles SET status = ?, rejection_note = ? WHERE id = ?')->execute([$next, $note, $id]);
    audit((int) $user['id'], 'article.review.' . $decision, 'article', $id, ['note' => $note]);
    ok(article_out(article_by_id($id) ?: $article));
}

function schedule_article(int $id): void
{
    $user = current_user();
    require_perm($user, 'article.schedule');
    $article = article_by_id($id);
    if (!$article) {
        fail(404, 'সংবাদ পাওয়া যায়নি');
    }
    if ($article['status'] !== 'approved') {
        fail(409, 'শুধু অনুমোদিত সংবাদ শিডিউল করা যাবে');
    }
    $raw = trim((string) ($_GET['scheduled_at'] ?? ''));
    if ($raw === '') {
        $raw = trim((string) (json_body()['scheduled_at'] ?? ''));
    }
    if (!preg_match('/(?:Z|[+-]\d{2}:?\d{2})$/', $raw)) {
        fail(422, 'সময় timezone সহ পাঠাতে হবে');
    }
    try {
        $when = new DateTimeImmutable($raw);
    } catch (Throwable) {
        fail(422, 'সময় timezone সহ পাঠাতে হবে');
    }
    if ($when <= new DateTimeImmutable('now', new DateTimeZone('UTC'))) {
        fail(422, 'ভবিষ্যতের সময় নির্ধারণ করুন');
    }
    $utc = $when->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s');
    $article['status'] = 'scheduled';
    $article['scheduled_at'] = $utc;
    add_revision($article, $user, 'প্রকাশের সময় নির্ধারণ');
    db()->prepare("UPDATE articles SET status = 'scheduled', scheduled_at = ? WHERE id = ?")->execute([$utc, $id]);
    audit((int) $user['id'], 'article.schedule', 'article', $id, ['scheduled_at' => $when->format('c')]);
    ok(article_out(article_by_id($id) ?: $article));
}

function delete_article(int $id): void
{
    $user = current_user();
    require_perm($user, 'article.delete');
    $article = article_by_id($id);
    if (!$article) {
        fail(404, 'সংবাদ পাওয়া যায়নি');
    }
    $editor = can($user, '*') || can($user, 'article.update_any');
    if ((int) $article['author_id'] !== (int) $user['id'] && !$editor) {
        fail(403, 'এই সংবাদ মুছে ফেলার অনুমতি নেই');
    }
    if (in_array($article['status'], ['published', 'scheduled'], true)) {
        fail(409, 'প্রকাশিত বা শিডিউল করা সংবাদ মুছে ফেলা যাবে না; আগে আর্কাইভ করুন');
    }
    if (!in_array($article['status'], ['draft', 'returned', 'rejected', 'archived'], true)) {
        fail(409, 'শুধু খসড়া, ফেরত, বাতিল বা আর্কাইভ সংবাদ মুছে ফেলা যাবে');
    }
    audit((int) $user['id'], 'article.delete', 'article', $id, ['slug' => $article['slug'], 'headline_bn' => $article['headline_bn']]);
    db()->prepare('DELETE FROM articles WHERE id = ?')->execute([$id]);
    ok(['ok' => true, 'id' => $id]);
}

function list_revisions(int $id): void
{
    $user = current_user();
    require_perm($user, 'article.revisions');
    $article = article_by_id($id);
    if (!$article) {
        fail(404, 'সংবাদ পাওয়া যায়নি');
    }
    if (!can($user, '*') && !can($user, 'article.read_all') && (int) $article['author_id'] !== (int) $user['id']) {
        fail(403, 'এই সংবাদের সংস্করণ দেখার অনুমতি নেই');
    }
    $stmt = db()->prepare('SELECT * FROM article_revisions WHERE article_id = ? ORDER BY version DESC');
    $stmt->execute([$id]);
    ok(array_map(static function (array $row): array {
        $snap = $row['snapshot'];
        if (is_string($snap)) {
            $snap = json_decode($snap, true) ?: [];
        }
        return [
            'id' => (int) $row['id'],
            'article_id' => (int) $row['article_id'],
            'version' => (int) $row['version'],
            'snapshot' => $snap,
            'change_note' => $row['change_note'],
            'changed_by' => (int) $row['changed_by'],
            'created_at' => iso($row['created_at']),
        ];
    }, $stmt->fetchAll()));
}

function restore_revision(int $articleId, int $revisionId): void
{
    $user = current_user();
    require_perm($user, 'article.update_any');
    $article = article_by_id($articleId);
    $stmt = db()->prepare('SELECT * FROM article_revisions WHERE id = ? AND article_id = ?');
    $stmt->execute([$revisionId, $articleId]);
    $revision = $stmt->fetch();
    if (!$article || !$revision) {
        fail(404, 'সংস্করণ পাওয়া যায়নি');
    }
    if ($article['status'] === 'published' && !in_array($user['role'], ['super_admin', 'admin', 'chief_editor'], true)) {
        fail(403, 'প্রকাশিত সংবাদের সংস্করণ পুনরুদ্ধারের অনুমতি নেই');
    }
    add_revision($article, $user, 'পূর্ববর্তী সংস্করণ পুনরুদ্ধারের আগে');
    $snap = $revision['snapshot'];
    if (is_string($snap)) {
        $snap = json_decode($snap, true) ?: [];
    }
    $fields = [];
    foreach (['headline_bn', 'slug', 'summary_bn', 'category_id', 'seo_title_bn', 'seo_description_bn'] as $key) {
        if (array_key_exists($key, $snap)) {
            $fields[$key] = $snap[$key];
        }
    }
    if (isset($snap['body_json']) && is_array($snap['body_json'])) {
        $fields['body_json'] = json_encode($snap['body_json'], JSON_UNESCAPED_UNICODE);
    }
    foreach (['is_featured', 'is_breaking'] as $key) {
        if (array_key_exists($key, $snap)) {
            $fields[$key] = !empty($snap[$key]) ? 1 : 0;
        }
    }
    $fields['status'] = 'draft';
    $sets = [];
    $params = [];
    foreach ($fields as $column => $value) {
        $sets[] = $column . ' = ?';
        $params[] = $value;
    }
    $params[] = $articleId;
    db()->prepare('UPDATE articles SET ' . implode(', ', $sets) . ' WHERE id = ?')->execute($params);
    audit((int) $user['id'], 'article.revision.restore', 'article', $articleId, ['revision_id' => $revisionId]);
    ok(article_out(article_by_id($articleId) ?: $article));
}

function list_media(): void
{
    require_perm(current_user(), 'media.read');
    $rows = db()->query('SELECT * FROM media_assets ORDER BY created_at DESC LIMIT 200')->fetchAll();
    ok(array_map('media_out', $rows));
}

function media_out(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'filename' => $row['filename'],
        'mime_type' => $row['mime_type'],
        'size_bytes' => (int) $row['size_bytes'],
        'width' => (int) $row['width'],
        'height' => (int) $row['height'],
        'alt_text_bn' => $row['alt_text_bn'],
        'created_at' => iso($row['created_at']),
        'url' => '/uploads/' . $row['storage_key'],
    ];
}

function upload_media(): void
{
    $user = current_user();
    require_perm($user, 'media.upload');
    if (!isset($_FILES['file']) || !is_uploaded_file($_FILES['file']['tmp_name'] ?? '')) {
        fail(422, 'ছবির ফাইল পাঠান');
    }
    $file = $_FILES['file'];
    if ((int) $file['size'] > (int) cfg('max_upload')) {
        fail(413, 'ছবির সর্বোচ্চ আকার ১০ MB');
    }
    if (!function_exists('getimagesize')) {
        fail(500, 'সার্ভারে ছবি যাচাই চালু নেই');
    }
    $info = @getimagesize($file['tmp_name']);
    $types = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp'];
    $type = (int) ($info[2] ?? 0);
    if (!$info || !isset($types[$type])) {
        fail(415, 'শুধু বৈধ JPEG, PNG বা WebP ছবি আপলোড করা যাবে');
    }
    $dir = (string) cfg('upload_dir');
    if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
        fail(500, 'আপলোড ফোল্ডার তৈরি করা যায়নি');
    }
    $key = bin2hex(random_bytes(16)) . '.' . $types[$type];
    $destination = $dir . DIRECTORY_SEPARATOR . $key;
    if (!move_uploaded_file($file['tmp_name'], $destination)) {
        fail(500, 'ছবি সংরক্ষণ করা যায়নি');
    }
    $filename = preg_replace('/[^\p{L}\p{N}._ -]+/u', '', basename((string) $file['name'])) ?: 'image.' . $types[$type];
    $alt = trim((string) ($_POST['alt_text_bn'] ?? ''));
    $insert = db()->prepare('INSERT INTO media_assets (filename, storage_key, mime_type, size_bytes, width, height, alt_text_bn, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    $insert->execute([
        mb_substr($filename, 0, 255),
        $key,
        image_type_to_mime_type($type),
        (int) $file['size'],
        (int) $info[0],
        (int) $info[1],
        $alt !== '' ? mb_substr($alt, 0, 500) : null,
        (int) $user['id'],
    ]);
    $id = (int) db()->lastInsertId();
    $stmt = db()->prepare('SELECT * FROM media_assets WHERE id = ?');
    $stmt->execute([$id]);
    audit((int) $user['id'], 'media.upload', 'media', $id, ['storage_key' => $key]);
    ok(media_out($stmt->fetch() ?: []), 201);
}

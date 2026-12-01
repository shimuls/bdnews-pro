<?php
declare(strict_types=1);

function demo_accounts(): array
{
    return [
        ['role' => 'super_admin', 'full_name' => 'ডেমো প্রশাসক', 'email' => 'admin@bdnews.pro', 'password' => 'Demo-Admin-Pass-1'],
        ['role' => 'editor', 'full_name' => 'ডেমো সম্পাদক', 'email' => 'editor@bdnews.pro', 'password' => 'Demo-Editor-Pass-1'],
        ['role' => 'reporter', 'full_name' => 'ডেমো প্রতিবেদক', 'email' => 'reporter@bdnews.pro', 'password' => 'Demo-Reporter-Pass-1'],
    ];
}

function demo_categories(): array
{
    return [
        ['জাতীয়', 'national', 1],
        ['রাজনীতি', 'politics', 2],
        ['অর্থনীতি', 'economy', 3],
        ['আন্তর্জাতিক', 'international', 4],
        ['খেলাধুলা', 'sports', 5],
        ['বিনোদন', 'entertainment', 6],
        ['প্রযুক্তি', 'technology', 7],
        ['শিক্ষা', 'education', 8],
        ['স্বাস্থ্য', 'health', 9],
        ['বাংলাদেশ', 'bangladesh', 10],
    ];
}

function demo_stories(): array
{
    return [
        ['ঢাকায় গণপরিবহন ব্যবস্থার উন্নয়নে সমন্বিত পরিকল্পনা', 'demo-dhaka-transport-plan', 'নগরবাসীর যাতায়াত সহজ করতে গণপরিবহন, ফুটপাত ও ট্রাফিক ব্যবস্থাপনায় সমন্বিত উদ্যোগের একটি নমুনা প্রতিবেদন।', 'national', true, true, '/images/demo/dhaka-transport.jpg'],
        ['দেশীয় ক্ষুদ্র উদ্যোক্তাদের জন্য নতুন প্রশিক্ষণ কর্মসূচির পরিকল্পনা', 'demo-small-business-training', 'দক্ষতা উন্নয়ন ও বাজারে প্রবেশের সুযোগ বাড়াতে উদ্যোক্তাদের প্রশিক্ষণ নিয়ে এই ডেমো প্রতিবেদন তৈরি করা হয়েছে।', 'economy', true, false, '/images/demo/small-business.jpg'],
        ['বাংলাদেশের তরুণদের প্রযুক্তি দক্ষতা বাড়াতে উদ্যোগ', 'demo-youth-tech-skills', 'প্রোগ্রামিং, সাইবার নিরাপত্তা ও কৃত্রিম বুদ্ধিমত্তা বিষয়ে হাতে-কলমে শেখার সুযোগ নিয়ে নমুনা সংবাদ।', 'technology', true, false, '/images/demo/youth-tech.jpg'],
        ['স্কুলে পাঠাভ্যাস বাড়াতে পাঠচক্র আয়োজনের প্রস্তাব', 'demo-school-reading-clubs', 'শিক্ষার্থীদের নিয়মিত বই পড়ায় উৎসাহিত করতে পাঠচক্র ও স্থানীয় গ্রন্থাগারের ভূমিকা তুলে ধরা হয়েছে।', 'education', true, false, '/images/demo/school-reading.jpg'],
        ['কৃষিপণ্যের ন্যায্যমূল্য নিশ্চিতে ডিজিটাল বাজারের সম্ভাবনা', 'demo-digital-agri-market', 'কৃষক ও ক্রেতার মধ্যে তথ্যের ব্যবধান কমাতে ডিজিটাল বাজারব্যবস্থার সম্ভাবনা নিয়ে ডেমো প্রতিবেদন।', 'bangladesh', true, false, '/images/demo/agri-market.jpg'],
        ['স্থানীয় ক্রীড়া অবকাঠামো উন্নয়নে গুরুত্ব দিচ্ছেন সংগঠকেরা', 'demo-local-sports-facilities', 'তৃণমূল পর্যায়ে খেলাধুলার সুযোগ বাড়াতে মাঠ, প্রশিক্ষক ও সরঞ্জাম উন্নয়নের প্রয়োজনীয়তা তুলে ধরা হয়েছে।', 'sports', false, false, '/images/demo/sports.jpg'],
        ['নিরাপদ পানি ও স্বাস্থ্য সচেতনতায় কমিউনিটি উদ্যোগ', 'demo-safe-water-awareness', 'পরিবার ও শিক্ষাপ্রতিষ্ঠানে নিরাপদ পানি ব্যবহারের অভ্যাস গড়ে তোলার বিষয়ে সচেতনতামূলক নমুনা প্রতিবেদন।', 'health', false, false, '/images/demo/safe-water.jpg'],
        ['বাংলা চলচ্চিত্রে নতুন নির্মাতাদের সম্ভাবনা', 'demo-bangla-film-makers', 'নতুন নির্মাতাদের গল্প, প্রশিক্ষণ ও স্বাধীন প্রযোজনার সুযোগ নিয়ে একটি নমুনা ফিচার।', 'entertainment', false, false, '/images/demo/film.jpg'],
        ['আঞ্চলিক সহযোগিতা জোরদারে তরুণদের ভূমিকা', 'demo-regional-youth-cooperation', 'শিক্ষা, সংস্কৃতি ও উদ্ভাবনে আঞ্চলিক সহযোগিতার সুযোগ নিয়ে আন্তর্জাতিক বিভাগের ডেমো কনটেন্ট।', 'international', false, false, '/images/demo/youth-coop.jpg'],
        ['নগর সবুজায়নে ছাদবাগানের জনপ্রিয়তা বাড়ছে', 'demo-rooftop-gardening', 'শহরে সবুজ পরিসর বাড়াতে ছাদবাগান, বৃষ্টির পানি সংরক্ষণ ও কমিউনিটি উদ্যোগের কথা বলা হয়েছে।', 'bangladesh', false, false, '/images/demo/rooftop-garden.jpg'],
        ['ডিজিটাল সেবায় তথ্য সুরক্ষার গুরুত্ব', 'demo-data-privacy', 'অনলাইন সেবা ব্যবহারে শক্তিশালী পাসওয়ার্ড, দুই ধাপ যাচাইকরণ ও সচেতনতার প্রয়োজনীয়তা নিয়ে নমুনা প্রতিবেদন।', 'technology', false, false, '/images/demo/data-privacy.jpg'],
        ['পরীক্ষার প্রস্তুতিতে মানসিক সুস্থতা ও সময় ব্যবস্থাপনা', 'demo-exam-wellbeing', 'পরীক্ষার সময় পর্যাপ্ত ঘুম, বিরতি ও বাস্তবসম্মত রুটিনের গুরুত্ব নিয়ে শিক্ষার্থীবান্ধব ডেমো কনটেন্ট।', 'education', false, false, '/images/demo/exam-wellbeing.jpg'],
    ];
}

function apply_schema(PDO $db): void
{
    $sql = file_get_contents(dirname(__DIR__) . '/database/schema.sql');
    if ($sql === false) {
        throw new RuntimeException('database/schema.sql is missing');
    }
    $sql = preg_replace('/^--.*$/m', '', $sql) ?? $sql;
    foreach (array_filter(array_map('trim', explode(';', $sql))) as $statement) {
        $db->exec($statement);
    }
}

function seed_roles(PDO $db): void
{
    $permission = $db->prepare('INSERT IGNORE INTO permissions (code, description) VALUES (?, ?)');
    foreach (permission_descriptions() as $code => $description) {
        $permission->execute([$code, $description]);
    }
    $role = $db->prepare('INSERT IGNORE INTO roles (name, label) VALUES (?, ?)');
    foreach (role_labels() as $name => $label) {
        $role->execute([$name, $label]);
    }
    $db->exec('DELETE FROM role_permissions');
    $link = $db->prepare('INSERT INTO role_permissions (role_name, permission_code) VALUES (?, ?)');
    $codes = array_keys(permission_descriptions());
    foreach (role_permissions() as $name => $granted) {
        foreach ($granted === ['*'] ? $codes : $granted as $code) {
            $link->execute([$name, $code]);
        }
    }
}

function install_database(): array
{
    $db = db();
    apply_schema($db);
    $uploadDir = (string) cfg('upload_dir');
    if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true) && !is_dir($uploadDir)) {
        throw new RuntimeException('Upload directory could not be created');
    }
    $db->beginTransaction();
    try {
        seed_roles($db);
        $result = ['seeded' => false, 'users' => 0, 'categories' => 0, 'articles' => 0];
        if (cfg('demo_seed')) {
            $result = array_merge($result, seed_demo_content($db));
            $result['seeded'] = true;
        }
        $db->commit();
        return $result;
    } catch (Throwable $error) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        throw $error;
    }
}

function seed_demo_content(PDO $db): array
{
    $userInsert = $db->prepare('INSERT INTO users (full_name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, 1)');
    $userFind = $db->prepare('SELECT id FROM users WHERE email = ?');
    $users = 0;
    $ids = [];
    foreach (demo_accounts() as $account) {
        $userFind->execute([$account['email']]);
        $existing = $userFind->fetchColumn();
        if ($existing) {
            $ids[$account['role']] = (int) $existing;
            continue;
        }
        $userInsert->execute([$account['full_name'], $account['email'], password_hash($account['password'], PASSWORD_DEFAULT), $account['role']]);
        $ids[$account['role']] = (int) $db->lastInsertId();
        $users++;
    }

    $categoryInsert = $db->prepare('INSERT INTO categories (name_bn, slug, display_order, is_active) VALUES (?, ?, ?, 1)');
    $categoryFind = $db->prepare('SELECT id FROM categories WHERE slug = ?');
    $categories = [];
    $addedCategories = 0;
    foreach (demo_categories() as [$name, $slug, $order]) {
        $categoryFind->execute([$slug]);
        $existing = $categoryFind->fetchColumn();
        if ($existing) {
            $categories[$slug] = (int) $existing;
            continue;
        }
        $categoryInsert->execute([$name, $slug, $order]);
        $categories[$slug] = (int) $db->lastInsertId();
        $addedCategories++;
    }

    $articleFind = $db->prepare('SELECT id FROM articles WHERE slug = ?');
    $articleInsert = $db->prepare('INSERT INTO articles (headline_bn, slug, summary_bn, body_json, category_id, author_id, status, is_featured, is_breaking, seo_title_bn, seo_description_bn, published_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $revision = $db->prepare('INSERT INTO article_revisions (article_id, version, snapshot, change_note, changed_by) VALUES (?, 1, ?, ?, ?)');
    $addedArticles = 0;
    $note = 'এটি bdnews.pro-এর পরীক্ষামূলক ডেমো কনটেন্ট। বাস্তব সংবাদ নয়। প্রকাশের আগে সম্পাদকীয় যাচাই প্রয়োজন।';
    foreach (demo_stories() as $index => [$headline, $slug, $summary, $category, $featured, $breaking, $cover]) {
        $articleFind->execute([$slug]);
        if ($articleFind->fetchColumn()) {
            continue;
        }
        $body = [
            'cover_image' => $cover,
            'content' => $summary . "\n\n" . $note,
            'blocks' => [
                ['type' => 'paragraph', 'text' => $summary],
                ['type' => 'paragraph', 'text' => $note],
            ],
        ];
        $published = (new DateTimeImmutable('now', new DateTimeZone('UTC')))->modify('-' . ($index * 3) . ' hours')->format('Y-m-d H:i:s');
        $articleInsert->execute([
            '[ডেমো] ' . $headline,
            $slug,
            $summary,
            json_encode($body, JSON_UNESCAPED_UNICODE),
            $categories[$category],
            $ids['super_admin'],
            'published',
            $featured ? 1 : 0,
            $breaking ? 1 : 0,
            $headline,
            $summary,
            $published,
        ]);
        $articleId = (int) $db->lastInsertId();
        $revision->execute([$articleId, json_encode(['status' => 'published', 'headline_bn' => '[ডেমো] ' . $headline], JSON_UNESCAPED_UNICODE), 'ডেমো প্রকাশ', $ids['super_admin']]);
        $addedArticles++;
    }

    $queue = [
        ['জমা: জেলা পর্যায়ে স্বাস্থ্য শিবিরের প্রস্তুতি', 'demo-reporter-submitted', 'submitted', 'health'],
        ['খসড়া: স্থানীয় হাটবাজার পরিদর্শনের নোট', 'demo-reporter-draft', 'draft', 'bangladesh'],
    ];
    foreach ($queue as [$headline, $slug, $status, $category]) {
        $articleFind->execute([$slug]);
        if ($articleFind->fetchColumn()) {
            continue;
        }
        $summary = 'নিউজরুম ওয়ার্কফ্লো দেখানোর জন্য তৈরি নমুনা। এটি প্রকাশিত সংবাদ নয়।';
        $body = ['content' => $summary, 'blocks' => [['type' => 'paragraph', 'text' => $summary]]];
        $articleInsert->execute([
            $headline,
            $slug,
            $summary,
            json_encode($body, JSON_UNESCAPED_UNICODE),
            $categories[$category],
            $ids['reporter'],
            $status,
            0,
            0,
            $headline,
            $summary,
            null,
        ]);
        $articleId = (int) $db->lastInsertId();
        $revision->execute([$articleId, json_encode(['status' => $status, 'headline_bn' => $headline], JSON_UNESCAPED_UNICODE), 'ডেমো নিউজরুম', $ids['reporter']]);
        $addedArticles++;
    }

    return ['users' => $users, 'categories' => $addedCategories, 'articles' => $addedArticles];
}

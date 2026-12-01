<?php
declare(strict_types=1);
http_response_code(200);
header('Content-Type: text/html; charset=utf-8');
?>
<!doctype html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>bdnews.pro</title>
</head>
<body style="font-family:Arial,'Nirmala UI',sans-serif;background:#f6f7f9;color:#17202b;margin:0">
  <main style="max-width:640px;margin:10vh auto;background:#fff;padding:32px;border-radius:12px">
    <h1 style="color:#09284c">bdnews.pro</h1>
    <p>PHP API চালু আছে। পাঠক সাইটের স্ট্যাটিক ফাইল এখনো এই ফোল্ডারে বসানো হয়নি।</p>
    <p>লোকাল ডকার ডেভে <a href="http://localhost:5173">http://localhost:5173</a> খুলুন। শেয়ার্ড হোস্টিংয়ে আপলোডের আগে <code>frontend</code> থেকে <code>npm run build</code> চালান।</p>
    <p><a href="/health">API স্বাস্থ্য পরীক্ষা</a></p>
  </main>
</body>
</html>

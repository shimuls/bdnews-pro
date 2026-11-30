"""Idempotent Bangladesh-focused demo content seeder.

Run after migrations with BDNEWS_ALLOW_DEMO_SEED=true. It only inserts missing
categories/articles and never deletes or overwrites newsroom content.
"""
from datetime import datetime, timezone
import os
from sqlalchemy import select
from app.database import SessionLocal
from app.models import Article, ArticleStatus, Category, User

CATEGORIES = [
    ("জাতীয়", "national", 1), ("রাজনীতি", "politics", 2),
    ("অর্থনীতি", "economy", 3), ("আন্তর্জাতিক", "international", 4),
    ("খেলাধুলা", "sports", 5), ("বিনোদন", "entertainment", 6),
    ("প্রযুক্তি", "technology", 7), ("শিক্ষা", "education", 8),
    ("স্বাস্থ্য", "health", 9), ("বাংলাদেশ", "bangladesh", 10),
]

# Fictional/sample editorial copy; not claims about real events.
STORIES = [
    ("ঢাকায় গণপরিবহন ব্যবস্থার উন্নয়নে সমন্বিত পরিকল্পনা", "demo-dhaka-transport-plan", "নগরবাসীর যাতায়াত সহজ করতে গণপরিবহন, ফুটপাত ও ট্রাফিক ব্যবস্থাপনায় সমন্বিত উদ্যোগের একটি নমুনা প্রতিবেদন।", "national", True, True),
    ("দেশীয় ক্ষুদ্র উদ্যোক্তাদের জন্য নতুন প্রশিক্ষণ কর্মসূচির পরিকল্পনা", "demo-small-business-training", "দক্ষতা উন্নয়ন ও বাজারে প্রবেশের সুযোগ বাড়াতে উদ্যোক্তাদের প্রশিক্ষণ নিয়ে এই ডেমো প্রতিবেদন তৈরি করা হয়েছে।", "economy", False, False),
    ("বাংলাদেশের তরুণদের প্রযুক্তি দক্ষতা বাড়াতে উদ্যোগ", "demo-youth-tech-skills", "প্রোগ্রামিং, সাইবার নিরাপত্তা ও কৃত্রিম বুদ্ধিমত্তা বিষয়ে হাতে-কলমে শেখার সুযোগ নিয়ে নমুনা সংবাদ।", "technology", True, False),
    ("স্কুলে পাঠাভ্যাস বাড়াতে পাঠচক্র আয়োজনের প্রস্তাব", "demo-school-reading-clubs", "শিক্ষার্থীদের নিয়মিত বই পড়ায় উৎসাহিত করতে পাঠচক্র ও স্থানীয় গ্রন্থাগারের ভূমিকা তুলে ধরা হয়েছে।", "education", False, False),
    ("কৃষিপণ্যের ন্যায্যমূল্য নিশ্চিতে ডিজিটাল বাজারের সম্ভাবনা", "demo-digital-agri-market", "কৃষক ও ক্রেতার মধ্যে তথ্যের ব্যবধান কমাতে ডিজিটাল বাজারব্যবস্থার সম্ভাবনা নিয়ে ডেমো প্রতিবেদন।", "bangladesh", False, False),
    ("স্থানীয় ক্রীড়া অবকাঠামো উন্নয়নে গুরুত্ব দিচ্ছেন সংগঠকেরা", "demo-local-sports-facilities", "তৃণমূল পর্যায়ে খেলাধুলার সুযোগ বাড়াতে মাঠ, প্রশিক্ষক ও সরঞ্জাম উন্নয়নের প্রয়োজনীয়তা তুলে ধরা হয়েছে।", "sports", False, False),
    ("নিরাপদ পানি ও স্বাস্থ্য সচেতনতায় কমিউনিটি উদ্যোগ", "demo-safe-water-awareness", "পরিবার ও শিক্ষাপ্রতিষ্ঠানে নিরাপদ পানি ব্যবহারের অভ্যাস গড়ে তোলার বিষয়ে সচেতনতামূলক নমুনা প্রতিবেদন।", "health", False, False),
    ("বাংলা চলচ্চিত্রে নতুন নির্মাতাদের সম্ভাবনা", "demo-bangla-film-makers", "নতুন নির্মাতাদের গল্প, প্রশিক্ষণ ও স্বাধীন প্রযোজনার সুযোগ নিয়ে একটি নমুনা ফিচার।", "entertainment", False, False),
    ("আঞ্চলিক সহযোগিতা জোরদারে তরুণদের ভূমিকা", "demo-regional-youth-cooperation", "শিক্ষা, সংস্কৃতি ও উদ্ভাবনে আঞ্চলিক সহযোগিতার সুযোগ নিয়ে আন্তর্জাতিক বিভাগের ডেমো কনটেন্ট।", "international", False, False),
    ("নগর সবুজায়নে ছাদবাগানের জনপ্রিয়তা বাড়ছে", "demo-rooftop-gardening", "শহরে সবুজ পরিসর বাড়াতে ছাদবাগান, বৃষ্টির পানি সংরক্ষণ ও কমিউনিটি উদ্যোগের কথা বলা হয়েছে।", "bangladesh", False, False),
    ("ডিজিটাল সেবায় তথ্য সুরক্ষার গুরুত্ব", "demo-data-privacy", "অনলাইন সেবা ব্যবহারে শক্তিশালী পাসওয়ার্ড, দুই ধাপ যাচাইকরণ ও সচেতনতার প্রয়োজনীয়তা নিয়ে নমুনা প্রতিবেদন।", "technology", False, False),
    ("পরীক্ষার প্রস্তুতিতে মানসিক সুস্থতা ও সময় ব্যবস্থাপনা", "demo-exam-wellbeing", "পরীক্ষার সময় পর্যাপ্ত ঘুম, বিরতি ও বাস্তবসম্মত রুটিনের গুরুত্ব নিয়ে শিক্ষার্থীবান্ধব ডেমো কনটেন্ট।", "education", False, False),
]

def seed(db, author):
    categories = {}
    added_categories = 0
    for name, slug, order in CATEGORIES:
        category = db.scalar(select(Category).where(Category.slug == slug))
        if category is None:
            category = Category(name_bn=name, slug=slug, display_order=order, is_active=True)
            db.add(category)
            db.flush()
            added_categories += 1
        categories[slug] = category
    added_articles = 0
    now = datetime.now(timezone.utc)
    for headline, slug, summary, category_slug, featured, breaking in STORIES:
        if db.scalar(select(Article.id).where(Article.slug == slug)):
            continue
        db.add(Article(
            headline_bn="[ডেমো] " + headline,
            slug=slug,
            summary_bn=summary,
            body_json={"blocks": [{"type": "paragraph", "text": summary},
                                  {"type": "paragraph", "text": "এটি bdnews.pro-এর পরীক্ষামূলক ডেমো কনটেন্ট। বাস্তব সংবাদ নয়। প্রকাশের আগে সম্পাদকীয় যাচাই প্রয়োজন।"}]},
            category_id=categories[category_slug].id,
            author_id=author.id,
            status=ArticleStatus.published,
            is_featured=featured,
            is_breaking=breaking,
            seo_title_bn=headline,
            seo_description_bn=summary,
            published_at=now,
        ))
        added_articles += 1
    db.commit()
    return {"categories_added": added_categories, "articles_added": added_articles}

def main():
    if os.getenv("BDNEWS_ALLOW_DEMO_SEED", "").lower() != "true":
        raise SystemExit("Refusing to seed: set BDNEWS_ALLOW_DEMO_SEED=true explicitly.")
    email = os.getenv("DEMO_AUTHOR_EMAIL", "").strip().lower()
    if not email:
        raise SystemExit("Set DEMO_AUTHOR_EMAIL to an existing super_admin/admin account.")
    with SessionLocal() as db:
        author = db.scalar(select(User).where(User.email == email, User.is_active.is_(True)))
        if author is None or author.role not in ("super_admin", "admin"):
            raise SystemExit("DEMO_AUTHOR_EMAIL must belong to an active super_admin/admin.")
        print(seed(db, author))

if __name__ == "__main__":
    main()

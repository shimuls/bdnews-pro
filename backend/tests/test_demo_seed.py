from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.database import Base
from app.models import Article, Category, User
from app.security import hash_password
from scripts.seed_demo import seed

def make_session():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    return Session(engine)

def test_demo_seed_is_idempotent_and_uses_sample_markers():
    with make_session() as db:
        author = User(full_name="Demo Admin", email="demo-admin@example.invalid",
                      password_hash=hash_password("Only-for-test-123!"), role="super_admin")
        db.add(author)
        db.commit()
        first = seed(db, author)
        second = seed(db, author)
        assert first == {"categories_added": 10, "articles_added": 12, "covers_updated": 0}
        assert second == {"categories_added": 0, "articles_added": 0, "covers_updated": 0}
        articles = list(db.scalars(select(Article)))
        assert len(articles) == 12
        assert all(a.headline_bn.startswith("[ডেমো]") for a in articles)
        assert all("বাস্তব সংবাদ নয়" in a.body_json["blocks"][1]["text"] for a in articles)
        assert all(str(a.body_json.get("cover_image","")).startswith("/images/demo/") for a in articles)
        assert len(list(db.scalars(select(Category)))) == 10

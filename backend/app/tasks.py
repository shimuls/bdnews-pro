from datetime import datetime,timezone
from celery import Celery
from sqlalchemy import select
from .config import settings
from .database import SessionLocal
from .models import Article,ArticleStatus,AuditLog
celery_app=Celery("bdnews",broker=settings.redis_url,backend=settings.redis_url)
celery_app.conf.update(timezone="Asia/Dhaka",enable_utc=True,beat_schedule={"publish-due-articles":{"task":"app.tasks.publish_due_articles","schedule":60.0}},task_serializer="json",result_serializer="json",accept_content=["json"])
@celery_app.task(name="app.tasks.publish_due_articles")
def publish_due_articles():
    now=datetime.now(timezone.utc)
    with SessionLocal() as db:
        due=list(db.scalars(select(Article).where(Article.status==ArticleStatus.scheduled,Article.scheduled_at<=now).with_for_update(skip_locked=True)).all())
        for a in due:
            a.status=ArticleStatus.published; a.published_at=now
            db.add(AuditLog(user_id=None,action="article.publish.scheduled",entity_type="article",entity_id=a.id,details={}))
        db.commit()
        return {"published":len(due)}

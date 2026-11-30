from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Header, Query
from sqlalchemy.orm import Session
from sqlalchemy import select, desc
from .database import get_db
from .config import settings
from .models import User, Category, Article, ArticleStatus, AuditLog
from .schemas import BootstrapAdminIn, LoginIn, TokenOut, UserOut, CategoryIn, CategoryOut, ArticleCreate, ArticleUpdate, ArticleOut
from .security import hash_password, verify_password, create_access_token
from .deps import current_user, require_roles
router = APIRouter()
editors = ("super_admin", "admin", "chief_editor", "editor")
admins = ("super_admin", "admin")
def audit(db: Session, user_id: int, action: str, entity: str, entity_id: int, details=None):
    db.add(AuditLog(user_id=user_id, action=action, entity_type=entity, entity_id=entity_id, details=details or {}))
@router.post("/auth/bootstrap-admin", response_model=UserOut)
def bootstrap_admin(payload: BootstrapAdminIn, db: Session = Depends(get_db)):
    if payload.bootstrap_secret != settings.bootstrap_admin_secret or settings.bootstrap_admin_secret.startswith("CHANGE_THIS"):
        raise HTTPException(403, "Bootstrap secret is not configured or invalid")
    if db.scalar(select(User).where(User.email == payload.email)):
        raise HTTPException(409, "Email already exists")
    user = User(full_name=payload.full_name, email=payload.email, password_hash=hash_password(payload.password), role="super_admin")
    db.add(user); db.commit(); db.refresh(user)
    return user
@router.post("/auth/login", response_model=TokenOut)
def login(payload: LoginIn, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == payload.email))
    if not user or not user.is_active or not verify_password(payload.password, user.password_hash):
        raise HTTPException(401, "ইমেইল অথবা পাসওয়ার্ড সঠিক নয়")
    return TokenOut(access_token=create_access_token(str(user.id)))
@router.get("/auth/me", response_model=UserOut)
def me(user: User = Depends(current_user)):
    return user
@router.get("/categories", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    return list(db.scalars(select(Category).where(Category.is_active.is_(True)).order_by(Category.display_order, Category.name_bn)))
@router.post("/categories", response_model=CategoryOut)
def create_category(payload: CategoryIn, db: Session = Depends(get_db), user: User = Depends(require_roles(*admins))):
    if db.scalar(select(Category).where(Category.slug == payload.slug)):
        raise HTTPException(409, "এই স্লাগটি আগে ব্যবহার করা হয়েছে")
    item = Category(**payload.model_dump())
    db.add(item); db.commit(); db.refresh(item); audit(db,user.id,"category.create","category",item.id); db.commit()
    return item
@router.get("/public/articles", response_model=list[ArticleOut])
def public_articles(category_id: int | None = None, q: str | None = Query(default=None, max_length=150), limit: int = Query(20, ge=1, le=100), offset: int = Query(0, ge=0), db: Session = Depends(get_db)):
    stmt = select(Article).where(Article.status == ArticleStatus.published).order_by(desc(Article.published_at)).limit(limit).offset(offset)
    if category_id: stmt = stmt.where(Article.category_id == category_id)
    if q: stmt = stmt.where(Article.headline_bn.ilike(f"%{q}%"))
    return list(db.scalars(stmt))
@router.get("/public/articles/{slug}", response_model=ArticleOut)
def public_article(slug: str, db: Session = Depends(get_db)):
    item = db.scalar(select(Article).where(Article.slug == slug, Article.status == ArticleStatus.published))
    if not item: raise HTTPException(404, "সংবাদ পাওয়া যায়নি")
    return item
@router.get("/cms/articles", response_model=list[ArticleOut])
def cms_articles(db: Session = Depends(get_db), user: User = Depends(current_user), status_filter: ArticleStatus | None = None):
    stmt = select(Article).order_by(desc(Article.updated_at))
    if user.role in ("journalist","reporter"): stmt = stmt.where(Article.author_id == user.id)
    if status_filter: stmt = stmt.where(Article.status == status_filter)
    return list(db.scalars(stmt))
@router.post("/cms/articles", response_model=ArticleOut)
def create_article(payload: ArticleCreate, db: Session = Depends(get_db), user: User = Depends(current_user)):
    if db.scalar(select(Article).where(Article.slug == payload.slug)): raise HTTPException(409, "এই URL আগে ব্যবহার করা হয়েছে")
    item = Article(**payload.model_dump(), author_id=user.id, status=ArticleStatus.draft)
    db.add(item); db.commit(); db.refresh(item); audit(db,user.id,"article.create","article",item.id); db.commit()
    return item
@router.patch("/cms/articles/{article_id}", response_model=ArticleOut)
def update_article(article_id: int, payload: ArticleUpdate, db: Session = Depends(get_db), user: User = Depends(current_user)):
    item = db.get(Article, article_id)
    if not item: raise HTTPException(404, "সংবাদ পাওয়া যায়নি")
    if user.role in ("journalist","reporter") and item.author_id != user.id: raise HTTPException(403, "শুধু নিজের সংবাদ সম্পাদনা করতে পারবেন")
    if item.status == ArticleStatus.published and user.role not in editors: raise HTTPException(403, "প্রকাশিত সংবাদ সম্পাদনার অনুমতি নেই")
    for key,value in payload.model_dump(exclude_unset=True).items(): setattr(item,key,value)
    db.commit(); db.refresh(item); audit(db,user.id,"article.update","article",item.id); db.commit()
    return item
@router.post("/cms/articles/{article_id}/submit", response_model=ArticleOut)
def submit_article(article_id: int, db: Session = Depends(get_db), user: User = Depends(current_user)):
    item = db.get(Article,article_id)
    if not item: raise HTTPException(404,"সংবাদ পাওয়া যায়নি")
    if user.role in ("journalist","reporter") and item.author_id != user.id: raise HTTPException(403,"অনুমতি নেই")
    if item.status not in (ArticleStatus.draft,ArticleStatus.returned): raise HTTPException(409,"এই অবস্থায় জমা দেওয়া যাবে না")
    item.status=ArticleStatus.submitted; db.commit(); db.refresh(item); audit(db,user.id,"article.submit","article",item.id); db.commit()
    return item
@router.post("/cms/articles/{article_id}/review", response_model=ArticleOut)
def review_article(article_id: int, decision: str = Header(..., alias="X-Editorial-Decision"), note: str | None = Header(default=None, alias="X-Editorial-Note"), db: Session = Depends(get_db), user: User = Depends(require_roles(*editors))):
    item=db.get(Article,article_id)
    if not item: raise HTTPException(404,"সংবাদ পাওয়া যায়নি")
    if item.status not in (ArticleStatus.submitted,ArticleStatus.in_review): raise HTTPException(409,"সংবাদটি পর্যালোচনার জন্য জমা নেই")
    if decision not in ("approve","return","reject"): raise HTTPException(400,"অবৈধ সিদ্ধান্ত")
    item.status={"approve":ArticleStatus.approved,"return":ArticleStatus.returned,"reject":ArticleStatus.rejected}[decision]
    item.rejection_note=note
    db.commit(); db.refresh(item); audit(db,user.id,f"article.review.{decision}","article",item.id,{"note":note}); db.commit()
    return item
@router.post("/cms/articles/{article_id}/publish", response_model=ArticleOut)
def publish_article(article_id: int, db: Session = Depends(get_db), user: User = Depends(require_roles(*editors))):
    item=db.get(Article,article_id)
    if not item: raise HTTPException(404,"সংবাদ পাওয়া যায়নি")
    if item.status != ArticleStatus.approved: raise HTTPException(409,"প্রকাশের আগে সম্পাদকীয় অনুমোদন প্রয়োজন")
    item.status=ArticleStatus.published; item.published_at=datetime.now(timezone.utc)
    db.commit(); db.refresh(item); audit(db,user.id,"article.publish","article",item.id); db.commit()
    return item

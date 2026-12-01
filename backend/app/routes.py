import secrets
from datetime import datetime,timezone
from pathlib import Path
from uuid import uuid4
from io import BytesIO
from PIL import Image,UnidentifiedImageError
from fastapi import APIRouter,Depends,HTTPException,Header,Query,UploadFile,File,Form
from sqlalchemy.orm import Session
from sqlalchemy import select,desc,func,text
from .database import get_db
from .config import settings
from .models import User,Category,Article,ArticleStatus,AuditLog,ArticleRevision,MediaAsset,Role
from .schemas import BootstrapAdminIn,LoginIn,TokenOut,UserOut,CategoryIn,CategoryOut,ArticleCreate,ArticleUpdate,ArticleOut,RevisionOut,MediaOut
from pydantic import BaseModel,EmailStr,Field
from .security import hash_password,verify_password,create_access_token
from .deps import current_user
from .permissions import require_permission
router=APIRouter()
def audit(db,user_id,action,entity,entity_id,details=None): db.add(AuditLog(user_id=user_id,action=action,entity_type=entity,entity_id=entity_id,details=details or {}))
def snap(a): return {k:getattr(a,k) for k in ("headline_bn","slug","summary_bn","body_json","category_id","is_featured","is_breaking","seo_title_bn","seo_description_bn","status")}
def revision(db,a,user,note):
    v=(db.scalar(select(func.max(ArticleRevision.version)).where(ArticleRevision.article_id==a.id)) or 0)+1
    db.add(ArticleRevision(article_id=a.id,version=v,snapshot=snap(a),changed_by=user.id,change_note=note))
def media_out(a): return {"id":a.id,"filename":a.filename,"mime_type":a.mime_type,"size_bytes":a.size_bytes,"width":a.width,"height":a.height,"alt_text_bn":a.alt_text_bn,"created_at":a.created_at,"url":f"{settings.media_public_path}/{a.storage_key}"}
@router.post("/auth/bootstrap-admin",response_model=UserOut)
def bootstrap_admin(p:BootstrapAdminIn,db:Session=Depends(get_db)):
    if p.bootstrap_secret!=settings.bootstrap_admin_secret or settings.bootstrap_admin_secret.startswith("CHANGE_THIS"): raise HTTPException(403,"Bootstrap secret is not configured or invalid")
    db.execute(text("SELECT pg_advisory_xact_lock(7419202601)"))
    if db.scalar(select(User).where(User.role=="super_admin")): raise HTTPException(409,"প্রাথমিক প্রশাসক ইতোমধ্যে তৈরি হয়েছে")
    if db.scalar(select(User).where(User.email==p.email)): raise HTTPException(409,"Email already exists")
    u=User(full_name=p.full_name,email=p.email,password_hash=hash_password(p.password),role="super_admin"); db.add(u); db.commit(); db.refresh(u); return u
@router.post("/auth/login",response_model=TokenOut)
def login(p:LoginIn,db:Session=Depends(get_db)):
    u=db.scalar(select(User).where(User.email==p.email))
    if not u or not u.is_active or not verify_password(p.password,u.password_hash): raise HTTPException(401,"ইমেইল অথবা পাসওয়ার্ড সঠিক নয়")
    return TokenOut(access_token=create_access_token(str(u.id)))
@router.get("/auth/me",response_model=UserOut)
def me(u:User=Depends(current_user)): return u
class UserCreateIn(BaseModel):
    full_name:str=Field(min_length=2,max_length=200)
    email:EmailStr
    password:str=Field(min_length=12,max_length=128)
    role:str
class UserUpdateIn(BaseModel):
    role:str|None=None
    is_active:bool|None=None
@router.get("/cms/roles")
def list_roles(db:Session=Depends(get_db),u:User=Depends(require_permission("user.read"))):
    from .models import Role
    return [{"name":x.name,"label":x.label,"permissions":[p.code for p in x.permissions]} for x in db.scalars(select(Role).order_by(Role.name))]
@router.get("/cms/users",response_model=list[UserOut])
def list_users(db:Session=Depends(get_db),u:User=Depends(require_permission("user.read"))):
    return list(db.scalars(select(User).order_by(User.full_name)))
@router.post("/cms/users",response_model=UserOut)
def create_user(payload:UserCreateIn,db:Session=Depends(get_db),u:User=Depends(require_permission("user.manage"))):
    from .permissions import ROLE_PERMISSIONS
    if payload.role not in ROLE_PERMISSIONS: raise HTTPException(422,"অজানা ব্যবহারকারী ভূমিকা")
    assignable={"super_admin":set(ROLE_PERMISSIONS),"admin":{"chief_editor","editor","reporter","journalist","photojournalist"},"chief_editor":{"editor","reporter","journalist","photojournalist"}}
    if payload.role not in assignable.get(u.role,set()): raise HTTPException(403,"এই ভূমিকা বরাদ্দ করার অনুমতি নেই")
    if db.scalar(select(User).where(User.email==payload.email)): raise HTTPException(409,"এই ইমেইল আগে ব্যবহার করা হয়েছে")
    item=User(full_name=payload.full_name,email=payload.email,password_hash=hash_password(payload.password),role=payload.role)
    db.add(item); db.flush(); audit(db,u.id,"user.create","user",item.id,{"role":payload.role}); db.commit(); db.refresh(item); return item
@router.patch("/cms/users/{user_id}",response_model=UserOut)
def update_user(user_id:int,payload:UserUpdateIn,db:Session=Depends(get_db),u:User=Depends(require_permission("user.manage"))):
    target=db.get(User,user_id)
    if not target: raise HTTPException(404,"ব্যবহারকারী পাওয়া যায়নি")
    if target.id==u.id and payload.is_active is False: raise HTTPException(409,"নিজের অ্যাকাউন্ট নিষ্ক্রিয় করা যাবে না")
    if target.role=="super_admin" and (payload.role is not None or payload.is_active is False):
        active_superadmins=db.scalar(select(func.count(User.id)).where(User.role=="super_admin",User.is_active.is_(True))) or 0
        if active_superadmins<=1: raise HTTPException(409,"শেষ সক্রিয় সুপার অ্যাডমিনের ভূমিকা বা অ্যাকাউন্ট পরিবর্তন করা যাবে না")
    if payload.role is not None:
        from .permissions import ROLE_PERMISSIONS
        allowed={"super_admin":set(ROLE_PERMISSIONS),"admin":{"chief_editor","editor","reporter","journalist","photojournalist"},"chief_editor":{"editor","reporter","journalist","photojournalist"}}
        if payload.role not in allowed.get(u.role,set()): raise HTTPException(403,"এই ভূমিকা বরাদ্দ করার অনুমতি নেই")
        if target.role=="super_admin" and u.role!="super_admin": raise HTTPException(403,"সুপার অ্যাডমিনের ভূমিকা পরিবর্তন করা যাবে না")
        target.role=payload.role
    if payload.is_active is not None:
        if target.role=="super_admin" and payload.is_active is False and u.role!="super_admin": raise HTTPException(403,"সুপার অ্যাডমিন নিষ্ক্রিয় করার অনুমতি নেই")
        target.is_active=payload.is_active
    audit(db,u.id,"user.update","user",target.id,{"role":target.role,"is_active":target.is_active}); db.commit(); db.refresh(target); return target
@router.get("/categories",response_model=list[CategoryOut])
def categories(db:Session=Depends(get_db)): return list(db.scalars(select(Category).where(Category.is_active.is_(True)).order_by(Category.display_order,Category.name_bn)))
@router.post("/categories",response_model=CategoryOut)
def create_category(p:CategoryIn,db:Session=Depends(get_db),u:User=Depends(require_permission("category.manage"))):
    if db.scalar(select(Category).where(Category.slug==p.slug)): raise HTTPException(409,"এই স্লাগটি আগে ব্যবহার করা হয়েছে")
    x=Category(**p.model_dump()); db.add(x); db.commit(); db.refresh(x); audit(db,u.id,"category.create","category",x.id); db.commit(); return x
@router.get("/public/articles",response_model=list[ArticleOut])
def public_articles(category_id:int|None=None,q:str|None=Query(default=None,max_length=150),limit:int=Query(20,ge=1,le=100),offset:int=Query(0,ge=0),db:Session=Depends(get_db)):
    s=select(Article).where(Article.status==ArticleStatus.published).order_by(desc(Article.published_at)).limit(limit).offset(offset)
    if category_id: s=s.where(Article.category_id==category_id)
    if q: s=s.where(Article.headline_bn.ilike(f"%{q}%"))
    return list(db.scalars(s))
@router.get("/public/articles/{slug}",response_model=ArticleOut)
def public_article(slug:str,db:Session=Depends(get_db)):
    a=db.scalar(select(Article).where(Article.slug==slug,Article.status==ArticleStatus.published))
    if not a: raise HTTPException(404,"সংবাদ পাওয়া যায়নি")
    return a
@router.get("/cms/articles",response_model=list[ArticleOut])
def cms_articles(db:Session=Depends(get_db),u:User=Depends(current_user),status_filter:ArticleStatus|None=None):
    s=select(Article).order_by(desc(Article.updated_at))
    role=db.get(Role,u.role); perms={p.code for p in role.permissions} if role else set()
    if "*" not in perms and "article.read_all" not in perms: s=s.where(Article.author_id==u.id)
    if status_filter: s=s.where(Article.status==status_filter)
    return list(db.scalars(s))
@router.post("/cms/articles",response_model=ArticleOut)
def create_article(p:ArticleCreate,db:Session=Depends(get_db),u:User=Depends(require_permission("article.create"))):
    if db.scalar(select(Article).where(Article.slug==p.slug)): raise HTTPException(409,"এই URL আগে ব্যবহার করা হয়েছে")
    a=Article(**p.model_dump(),author_id=u.id,status=ArticleStatus.draft); db.add(a); db.flush(); revision(db,a,u,"প্রথম খসড়া"); audit(db,u.id,"article.create","article",a.id); db.commit(); db.refresh(a); return a
@router.patch("/cms/articles/{aid}",response_model=ArticleOut)
def update_article(aid:int,p:ArticleUpdate,change_note:str|None=None,db:Session=Depends(get_db),u:User=Depends(current_user)):
    a=db.get(Article,aid)
    if not a: raise HTTPException(404,"সংবাদ পাওয়া যায়নি")
    role=db.get(Role,u.role); perms={x.code for x in role.permissions} if role else set()
    if not ("*" in perms or ("article.update_own" in perms and a.author_id==u.id) or "article.update_any" in perms): raise HTTPException(403,"এই সংবাদ সম্পাদনার অনুমতি নেই")
    if a.status==ArticleStatus.published and "article.update_any" not in perms and "*" not in perms: raise HTTPException(403,"প্রকাশিত সংবাদ সম্পাদনার অনুমতি নেই")
    changes=p.model_dump(exclude_unset=True)
    if changes.get("slug") and changes["slug"]!=a.slug and db.scalar(select(Article.id).where(Article.slug==changes["slug"],Article.id!=aid)):
        raise HTTPException(409,"এই URL স্লাগটি অন্য সংবাদে ব্যবহৃত হয়েছে")
    revision(db,a,u,change_note or "সম্পাদনার আগের সংস্করণ")
    for k,v in changes.items():
        if v is not None: setattr(a,k,v)
    a.updated_at=datetime.now(timezone.utc); audit(db,u.id,"article.update","article",a.id); db.commit(); db.refresh(a); return a
@router.post("/cms/articles/{aid}/submit",response_model=ArticleOut)
def submit_article(aid:int,db:Session=Depends(get_db),u:User=Depends(require_permission("article.submit"))):
    a=db.get(Article,aid)
    if not a: raise HTTPException(404,"সংবাদ পাওয়া যায়নি")
    if a.author_id!=u.id and u.role not in ("super_admin","admin","chief_editor","editor"): raise HTTPException(403,"অনুমতি নেই")
    if a.status not in (ArticleStatus.draft,ArticleStatus.returned): raise HTTPException(409,"এই অবস্থায় জমা দেওয়া যাবে না")
    a.status=ArticleStatus.submitted; revision(db,a,u,"সম্পাদনার জন্য জমা"); audit(db,u.id,"article.submit","article",a.id); db.commit(); db.refresh(a); return a
@router.post("/cms/articles/{aid}/review",response_model=ArticleOut)
def review_article(aid:int,decision:str=Header(...,alias="X-Editorial-Decision"),note:str|None=Header(default=None,alias="X-Editorial-Note"),db:Session=Depends(get_db),u:User=Depends(require_permission("article.review"))):
    a=db.get(Article,aid)
    if not a: raise HTTPException(404,"সংবাদ পাওয়া যায়নি")
    if a.status not in (ArticleStatus.submitted,ArticleStatus.in_review): raise HTTPException(409,"সংবাদটি পর্যালোচনার জন্য জমা নেই")
    if decision not in ("approve","return","reject"): raise HTTPException(400,"অবৈধ সিদ্ধান্ত")
    a.status={"approve":ArticleStatus.approved,"return":ArticleStatus.returned,"reject":ArticleStatus.rejected}[decision]; a.rejection_note=note
    revision(db,a,u,f"সম্পাদকীয় সিদ্ধান্ত: {decision}"); audit(db,u.id,f"article.review.{decision}","article",a.id,{"note":note}); db.commit(); db.refresh(a); return a
@router.post("/cms/articles/{aid}/schedule",response_model=ArticleOut)
def schedule_article(aid:int,scheduled_at:datetime,db:Session=Depends(get_db),u:User=Depends(require_permission("article.schedule"))):
    a=db.get(Article,aid)
    if not a: raise HTTPException(404,"সংবাদ পাওয়া যায়নি")
    if a.status!=ArticleStatus.approved: raise HTTPException(409,"শুধু অনুমোদিত সংবাদ শিডিউল করা যাবে")
    if scheduled_at.tzinfo is None: raise HTTPException(422,"সময় timezone সহ পাঠাতে হবে")
    if scheduled_at<=datetime.now(timezone.utc): raise HTTPException(422,"ভবিষ্যতের সময় নির্ধারণ করুন")
    a.status=ArticleStatus.scheduled; a.scheduled_at=scheduled_at.astimezone(timezone.utc); revision(db,a,u,"প্রকাশের সময় নির্ধারণ")
    audit(db,u.id,"article.schedule","article",a.id,{"scheduled_at":a.scheduled_at.isoformat()}); db.commit(); db.refresh(a); return a
@router.post("/cms/articles/{aid}/publish",response_model=ArticleOut)
def publish_article(aid:int,db:Session=Depends(get_db),u:User=Depends(require_permission("article.publish"))):
    a=db.get(Article,aid)
    if not a: raise HTTPException(404,"সংবাদ পাওয়া যায়নি")
    if a.status!=ArticleStatus.approved: raise HTTPException(409,"প্রকাশের আগে সম্পাদকীয় অনুমোদন প্রয়োজন")
    a.status=ArticleStatus.published; a.published_at=datetime.now(timezone.utc); a.scheduled_at=None
    revision(db,a,u,"প্রকাশিত"); audit(db,u.id,"article.publish","article",a.id); db.commit(); db.refresh(a); return a
@router.post("/cms/articles/{aid}/archive",response_model=ArticleOut)
def archive_article(aid:int,db:Session=Depends(get_db),u:User=Depends(require_permission("article.archive"))):
    a=db.get(Article,aid)
    if not a: raise HTTPException(404,"সংবাদ পাওয়া যায়নি")
    if a.status not in (ArticleStatus.published,ArticleStatus.scheduled,ArticleStatus.approved,ArticleStatus.rejected):
        raise HTTPException(409,"এই অবস্থায় আর্কাইভ করা যাবে না")
    a.status=ArticleStatus.archived; a.scheduled_at=None; a.updated_at=datetime.now(timezone.utc)
    revision(db,a,u,"আর্কাইভ / অপ্রকাশিত"); audit(db,u.id,"article.archive","article",a.id); db.commit(); db.refresh(a); return a
@router.delete("/cms/articles/{aid}")
def delete_article(aid:int,db:Session=Depends(get_db),u:User=Depends(require_permission("article.delete"))):
    a=db.get(Article,aid)
    if not a: raise HTTPException(404,"সংবাদ পাওয়া যায়নি")
    role=db.get(Role,u.role); perms={x.code for x in role.permissions} if role else set()
    if a.author_id!=u.id and "*" not in perms and "article.update_any" not in perms:
        raise HTTPException(403,"এই সংবাদ মুছে ফেলার অনুমতি নেই")
    if a.status in (ArticleStatus.published,ArticleStatus.scheduled):
        raise HTTPException(409,"প্রকাশিত বা শিডিউল করা সংবাদ মুছে ফেলা যাবে না; আগে আর্কাইভ করুন")
    if a.status not in (ArticleStatus.draft,ArticleStatus.returned,ArticleStatus.rejected,ArticleStatus.archived):
        raise HTTPException(409,"শুধু খসড়া, ফেরত, বাতিল বা আর্কাইভ সংবাদ মুছে ফেলা যাবে")
    audit(db,u.id,"article.delete","article",aid,{"slug":a.slug,"headline_bn":a.headline_bn})
    db.delete(a); db.commit(); return {"ok":True,"id":aid}
@router.get("/cms/articles/{aid}/revisions",response_model=list[RevisionOut])
def revisions(aid:int,db:Session=Depends(get_db),u:User=Depends(require_permission("article.revisions"))):
    article=db.get(Article,aid)
    if not article: raise HTTPException(404,"সংবাদ পাওয়া যায়নি")
    role=db.get(Role,u.role); granted={p.code for p in role.permissions} if role else set()
    if "*" not in granted and "article.read_all" not in granted and article.author_id!=u.id: raise HTTPException(403,"এই সংবাদের সংস্করণ দেখার অনুমতি নেই")
    return list(db.scalars(select(ArticleRevision).where(ArticleRevision.article_id==aid).order_by(desc(ArticleRevision.version))))
@router.post("/cms/articles/{aid}/revisions/{rid}/restore",response_model=ArticleOut)
def restore_revision(aid:int,rid:int,db:Session=Depends(get_db),u:User=Depends(require_permission("article.update_any"))):
    a=db.get(Article,aid); r=db.get(ArticleRevision,rid)
    if not a or not r or r.article_id!=aid: raise HTTPException(404,"সংস্করণ পাওয়া যায়নি")
    if a.status==ArticleStatus.published and u.role not in ("super_admin","admin","chief_editor"): raise HTTPException(403,"প্রকাশিত সংবাদের সংস্করণ পুনরুদ্ধারের অনুমতি নেই")
    revision(db,a,u,"পূর্ববর্তী সংস্করণ পুনরুদ্ধারের আগে")
    for k,v in r.snapshot.items():
        if k!="status": setattr(a,k,v)
    a.status=ArticleStatus.draft; a.updated_at=datetime.now(timezone.utc); audit(db,u.id,"article.revision.restore","article",aid,{"revision_id":rid}); db.commit(); db.refresh(a); return a
@router.get("/media",response_model=list[MediaOut])
def media_library(db:Session=Depends(get_db),u:User=Depends(require_permission("media.read"))):
    return [media_out(a) for a in db.scalars(select(MediaAsset).order_by(desc(MediaAsset.created_at)).limit(200))]
@router.post("/media/upload",response_model=MediaOut)
async def upload_media(file:UploadFile=File(...),alt_text_bn:str|None=Form(default=None),db:Session=Depends(get_db),u:User=Depends(require_permission("media.upload"))):
    data=await file.read(settings.max_upload_bytes+1)
    if len(data)>settings.max_upload_bytes: raise HTTPException(413,"ছবির সর্বোচ্চ আকার ১০ MB")
    try:
        image=Image.open(BytesIO(data)); image.verify(); image=Image.open(BytesIO(data))
    except (UnidentifiedImageError,OSError): raise HTTPException(415,"শুধু বৈধ ছবি আপলোড করা যাবে")
    if image.format not in ("JPEG","PNG","WEBP"): raise HTTPException(415,"JPEG, PNG অথবা WebP ছবি ব্যবহার করুন")
    ext={"JPEG":"jpg","PNG":"png","WEBP":"webp"}[image.format]; key=f"{uuid4().hex}.{ext}"
    (Path(settings.media_dir)/key).write_bytes(data)
    a=MediaAsset(filename=Path(file.filename or f"image.{ext}").name,storage_key=key,mime_type="image/jpeg" if ext=="jpg" else f"image/{ext}",size_bytes=len(data),width=image.width,height=image.height,alt_text_bn=alt_text_bn,uploaded_by=u.id)
    db.add(a); db.flush(); audit(db,u.id,"media.upload","media",a.id,{"filename":a.filename}); db.commit(); db.refresh(a); return media_out(a)

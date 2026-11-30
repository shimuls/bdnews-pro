import enum
from datetime import datetime, timezone
from sqlalchemy import String, Text, Boolean, DateTime, ForeignKey, Integer, JSON, Enum, Index, Table, Column, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .database import Base
def utcnow(): return datetime.now(timezone.utc)
class ArticleStatus(str, enum.Enum):
    draft="draft"; submitted="submitted"; in_review="in_review"; returned="returned"; rejected="rejected"; approved="approved"; scheduled="scheduled"; published="published"; archived="archived"
role_permissions=Table("role_permissions",Base.metadata,Column("role_name",String(40),ForeignKey("roles.name",ondelete="CASCADE"),primary_key=True),Column("permission_code",String(100),ForeignKey("permissions.code",ondelete="CASCADE"),primary_key=True))
class Role(Base):
    __tablename__="roles"
    name:Mapped[str]=mapped_column(String(40),primary_key=True)
    label:Mapped[str]=mapped_column(String(100))
    permissions=relationship("Permission",secondary=role_permissions,back_populates="roles")
class Permission(Base):
    __tablename__="permissions"
    code:Mapped[str]=mapped_column(String(100),primary_key=True)
    description:Mapped[str]=mapped_column(String(255))
    roles=relationship("Role",secondary=role_permissions,back_populates="permissions")
class User(Base):
    __tablename__="users"
    id:Mapped[int]=mapped_column(primary_key=True)
    full_name:Mapped[str]=mapped_column(String(200))
    email:Mapped[str]=mapped_column(String(255),unique=True,index=True)
    password_hash:Mapped[str]=mapped_column(String(255))
    role:Mapped[str]=mapped_column(String(40),default="reporter",index=True)
    is_active:Mapped[bool]=mapped_column(Boolean,default=True)
    created_at:Mapped[datetime]=mapped_column(DateTime(timezone=True),default=utcnow)
class Category(Base):
    __tablename__="categories"
    id:Mapped[int]=mapped_column(primary_key=True)
    name_bn:Mapped[str]=mapped_column(String(150))
    slug:Mapped[str]=mapped_column(String(200),unique=True,index=True)
    parent_id:Mapped[int|None]=mapped_column(ForeignKey("categories.id"),nullable=True)
    is_active:Mapped[bool]=mapped_column(Boolean,default=True)
    display_order:Mapped[int]=mapped_column(Integer,default=0)
class Article(Base):
    __tablename__="articles"
    __table_args__=(Index("ix_articles_status_published","status","published_at"),Index("ix_articles_status_scheduled","status","scheduled_at"))
    id:Mapped[int]=mapped_column(primary_key=True)
    headline_bn:Mapped[str]=mapped_column(String(500)); slug:Mapped[str]=mapped_column(String(600),unique=True,index=True)
    summary_bn:Mapped[str]=mapped_column(Text); body_json:Mapped[dict]=mapped_column(JSON,default=dict)
    category_id:Mapped[int|None]=mapped_column(ForeignKey("categories.id"),nullable=True)
    author_id:Mapped[int]=mapped_column(ForeignKey("users.id"))
    status:Mapped[ArticleStatus]=mapped_column(Enum(ArticleStatus),default=ArticleStatus.draft)
    is_featured:Mapped[bool]=mapped_column(Boolean,default=False); is_breaking:Mapped[bool]=mapped_column(Boolean,default=False)
    seo_title_bn:Mapped[str|None]=mapped_column(String(255),nullable=True); seo_description_bn:Mapped[str|None]=mapped_column(Text,nullable=True)
    rejection_note:Mapped[str|None]=mapped_column(Text,nullable=True); scheduled_at:Mapped[datetime|None]=mapped_column(DateTime(timezone=True),nullable=True)
    published_at:Mapped[datetime|None]=mapped_column(DateTime(timezone=True),nullable=True)
    created_at:Mapped[datetime]=mapped_column(DateTime(timezone=True),default=utcnow); updated_at:Mapped[datetime]=mapped_column(DateTime(timezone=True),default=utcnow,onupdate=utcnow)
    author=relationship("User")
class ArticleRevision(Base):
    __tablename__="article_revisions"
    id:Mapped[int]=mapped_column(primary_key=True); article_id:Mapped[int]=mapped_column(ForeignKey("articles.id",ondelete="CASCADE"),index=True)
    version:Mapped[int]=mapped_column(Integer); snapshot:Mapped[dict]=mapped_column(JSON); change_note:Mapped[str|None]=mapped_column(Text,nullable=True)
    changed_by:Mapped[int]=mapped_column(ForeignKey("users.id")); created_at:Mapped[datetime]=mapped_column(DateTime(timezone=True),default=utcnow)
    __table_args__=(UniqueConstraint("article_id","version",name="uq_article_revision_version"),)
class MediaAsset(Base):
    __tablename__="media_assets"
    id:Mapped[int]=mapped_column(primary_key=True); filename:Mapped[str]=mapped_column(String(255)); storage_key:Mapped[str]=mapped_column(String(500),unique=True)
    mime_type:Mapped[str]=mapped_column(String(100)); size_bytes:Mapped[int]=mapped_column(Integer); width:Mapped[int]=mapped_column(Integer); height:Mapped[int]=mapped_column(Integer)
    alt_text_bn:Mapped[str|None]=mapped_column(String(500),nullable=True); uploaded_by:Mapped[int]=mapped_column(ForeignKey("users.id"))
    created_at:Mapped[datetime]=mapped_column(DateTime(timezone=True),default=utcnow)
class AuditLog(Base):
    __tablename__="audit_logs"
    id:Mapped[int]=mapped_column(primary_key=True); user_id:Mapped[int|None]=mapped_column(ForeignKey("users.id"),nullable=True)
    action:Mapped[str]=mapped_column(String(100)); entity_type:Mapped[str]=mapped_column(String(80)); entity_id:Mapped[int]=mapped_column(Integer)
    details:Mapped[dict]=mapped_column(JSON,default=dict); created_at:Mapped[datetime]=mapped_column(DateTime(timezone=True),default=utcnow)

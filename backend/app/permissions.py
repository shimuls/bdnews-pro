from fastapi import Depends,HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from .database import get_db
from .deps import current_user
from .models import User,Role,Permission
ROLE_PERMISSIONS={
"super_admin":["*"],"admin":["*"],
"chief_editor":["article.read_all","article.create","article.update_any","article.review","article.publish","article.schedule","article.archive","article.delete","article.revisions","media.read","media.upload","category.manage","user.read"],
"editor":["article.read_all","article.create","article.update_any","article.review","article.publish","article.schedule","article.archive","article.revisions","media.read","media.upload"],
"reporter":["article.create","article.read_own","article.update_own","article.submit","article.delete","article.revisions","media.read","media.upload"],
"journalist":["article.create","article.read_own","article.update_own","article.submit","article.delete","article.revisions","media.read","media.upload"],
"photojournalist":["article.read_own","media.read","media.upload"]}
LABELS={"super_admin":"Super administrator","admin":"Administrator","chief_editor":"Chief editor","editor":"Editor","reporter":"Reporter","journalist":"Journalist","photojournalist":"Photojournalist"}
DESCRIPTIONS={"article.read_all":"Read all articles","article.create":"Create articles","article.read_own":"Read own articles","article.update_any":"Edit any article","article.update_own":"Edit own articles","article.submit":"Submit articles","article.review":"Review articles","article.publish":"Publish articles","article.schedule":"Schedule publishing","article.archive":"Archive or unpublish articles","article.delete":"Delete draft or rejected articles","article.revisions":"Read revision history","media.read":"Browse media","media.upload":"Upload media","category.manage":"Manage categories","user.read":"View users","user.manage":"Create and manage newsroom users"}
def seed_permissions(db:Session):
    for code,desc in DESCRIPTIONS.items():
        if not db.get(Permission,code): db.add(Permission(code=code,description=desc))
    db.flush()
    for name,codes in ROLE_PERMISSIONS.items():
        role=db.get(Role,name)
        if not role: role=Role(name=name,label=LABELS[name]); db.add(role)
        role.permissions=list(db.scalars(select(Permission)).all()) if codes==["*"] else list(db.scalars(select(Permission).where(Permission.code.in_(codes))).all())
    db.commit()
def require_permission(code:str):
    def checker(user:User=Depends(current_user),db:Session=Depends(get_db))->User:
        role=db.get(Role,user.role); granted={p.code for p in role.permissions} if role else set()
        if "*" not in granted and code not in granted: raise HTTPException(403,detail="এই কাজের অনুমতি নেই")
        return user
    return checker

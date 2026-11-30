from datetime import datetime
from typing import Any
from pydantic import BaseModel,ConfigDict,EmailStr,Field
from .models import ArticleStatus
class BootstrapAdminIn(BaseModel):
    bootstrap_secret:str; full_name:str=Field(min_length=2,max_length=200); email:EmailStr; password:str=Field(min_length=12,max_length=128)
class LoginIn(BaseModel): email:EmailStr; password:str
class TokenOut(BaseModel): access_token:str; token_type:str="bearer"
class UserOut(BaseModel):
    model_config=ConfigDict(from_attributes=True)
    id:int; full_name:str; email:EmailStr; role:str; is_active:bool
class CategoryIn(BaseModel):
    name_bn:str=Field(min_length=1,max_length=150); slug:str=Field(min_length=1,max_length=200); parent_id:int|None=None; display_order:int=0
class CategoryOut(CategoryIn):
    model_config=ConfigDict(from_attributes=True)
    id:int; is_active:bool
class ArticleCreate(BaseModel):
    headline_bn:str=Field(min_length=5,max_length=500); slug:str=Field(min_length=2,max_length=600); summary_bn:str=Field(min_length=10)
    body_json:dict[str,Any]; category_id:int|None=None; is_featured:bool=False; is_breaking:bool=False; seo_title_bn:str|None=None; seo_description_bn:str|None=None
class ArticleUpdate(BaseModel):
    headline_bn:str|None=Field(default=None,min_length=5,max_length=500); slug:str|None=Field(default=None,min_length=2,max_length=600)
    summary_bn:str|None=Field(default=None,min_length=10); body_json:dict[str,Any]|None=None; category_id:int|None=None
    is_featured:bool|None=None; is_breaking:bool|None=None; seo_title_bn:str|None=None; seo_description_bn:str|None=None
class ArticleOut(BaseModel):
    model_config=ConfigDict(from_attributes=True)
    id:int; headline_bn:str; slug:str; summary_bn:str; body_json:dict[str,Any]; category_id:int|None; author_id:int
    status:ArticleStatus; is_featured:bool; is_breaking:bool; published_at:datetime|None; scheduled_at:datetime|None; created_at:datetime; updated_at:datetime
class RevisionOut(BaseModel):
    model_config=ConfigDict(from_attributes=True)
    id:int; article_id:int; version:int; snapshot:dict[str,Any]; change_note:str|None; changed_by:int; created_at:datetime
class MediaOut(BaseModel):
    model_config=ConfigDict(from_attributes=True)
    id:int; filename:str; mime_type:str; size_bytes:int; width:int; height:int; alt_text_bn:str|None; created_at:datetime; url:str

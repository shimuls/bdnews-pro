import Link from "next/link";
import {notFound} from "next/navigation";
import {SERVER_API_BASE,NewsArticle,mediaUrl} from "../../../lib/api";
export default async function NewsDetail({params}:{params:{slug:string}}){
 const response=await fetch(`${SERVER_API_BASE}/public/articles/${encodeURIComponent(params.slug)}`,{cache:"no-store"});
 if(!response.ok) notFound();
 const a:NewsArticle=await response.json();
 const rawCover=typeof a.body_json?.cover_image==="string"?a.body_json.cover_image:"";
 const cover=rawCover?(rawCover.startsWith("http")||rawCover.startsWith("/images/")?rawCover:mediaUrl(rawCover)):null;
 const paragraphs=Array.isArray(a.body_json?.paragraphs)?a.body_json.paragraphs.map(String):[];
 const blocks=Array.isArray(a.body_json?.blocks)?a.body_json.blocks
  .map((block)=>{
   if(typeof block==="string") return block;
   if(block&&typeof block==="object"&&"text" in block&&typeof (block as {text:unknown}).text==="string") return (block as {text:string}).text;
   return "";
  }).filter(Boolean):[];
 const content=typeof a.body_json?.content==="string"?a.body_json.content.split("\n").filter(Boolean):[];
 const body=content.length?content:paragraphs.length?paragraphs:blocks;
 return <main className="articlepage"><header><Link href="/">bdnews.pro</Link><span>বাংলাদেশের সংবাদমাধ্যম</span></header><article><Link href="/" className="backlink">← প্রচ্ছদে ফিরুন</Link><h1>{a.headline_bn}</h1><p className="article-summary">{a.summary_bn}</p><div className="article-meta">প্রকাশ: {new Date(a.published_at||a.created_at).toLocaleString("bn-BD")}</div>{cover&&<img className="article-cover" src={cover} alt={a.headline_bn}/>}<div className="article-body">{body.map((p,i)=><p key={i}>{p}</p>)}</div></article></main>;
}

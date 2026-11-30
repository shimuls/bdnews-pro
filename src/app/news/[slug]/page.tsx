import Link from "next/link";
import {notFound} from "next/navigation";
import {SERVER_API_BASE,NewsArticle,mediaUrl} from "../../../lib/api";
export default async function NewsDetail({params}:{params:{slug:string}}){
 const response=await fetch(`${SERVER_API_BASE}/public/articles/${encodeURIComponent(params.slug)}`,{cache:"no-store"});
 if(!response.ok) notFound();
 const a:NewsArticle=await response.json();
 const cover=typeof a.body_json?.cover_image==="string"?mediaUrl(a.body_json.cover_image):null;
 const paragraphs=Array.isArray(a.body_json?.paragraphs)?a.body_json.paragraphs:[];
 return <main className="articlepage"><header><Link href="/">bdnews.pro</Link><span>বাংলাদেশের সংবাদমাধ্যম</span></header><article><Link href="/" className="backlink">← প্রচ্ছদে ফিরুন</Link><h1>{a.headline_bn}</h1><p className="article-summary">{a.summary_bn}</p><div className="article-meta">প্রকাশ: {new Date(a.published_at||a.created_at).toLocaleString("bn-BD")}</div>{cover&&<img className="article-cover" src={cover} alt={a.headline_bn}/>}<div className="article-body">{typeof a.body_json?.content==="string"?a.body_json.content.split("\n").filter(Boolean).map((p,i)=><p key={i}>{p}</p>):paragraphs.map((p,i)=><p key={i}>{String(p)}</p>)}</div></article></main>;
}

'use client';
import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {Search,MapPin,CalendarDays,Home,Menu,X,Clock,ArrowRight,Flame} from "lucide-react";
import {API_BASE,NewsArticle,mediaUrl} from "../lib/api";
const fallbackCats=["বাংলাদেশ","রাজনীতি","অর্থনীতি","আন্তর্জাতিক","খেলাধুলা","প্রযুক্তি","বিনোদন","জীবনযাপন","মতামত"];
function imageOf(a:NewsArticle){const b=a.body_json||{};return typeof b.cover_image==="string"?mediaUrl(b.cover_image):"/images/hero.jpg";}
export default function HomePage(){
 const [articles,setArticles]=useState<NewsArticle[]>([]),[categoryMap,setCategoryMap]=useState<Record<number,string>>({}),[categories,setCategories]=useState<string[]>([]),[active,setActive]=useState("হোম"),[query,setQuery]=useState(""),[mobile,setMobile]=useState(false),[error,setError]=useState("");
 useEffect(()=>{fetch(`${API_BASE}/public/articles?limit=40`).then(r=>{if(!r.ok)throw new Error("API unavailable");return r.json()}).then(setArticles).catch(()=>setError("সর্বশেষ সংবাদ দেখাতে API সংযোগ প্রয়োজন।"));fetch(`${API_BASE}/categories`).then(r=>r.ok?r.json():[]).then((rows:Array<{id:number;name_bn:string}>)=>{setCategoryMap(Object.fromEntries(rows.map(x=>[x.id,x.name_bn])));setCategories(rows.map(x=>x.name_bn))}).catch(()=>{})},[]);
 const filtered=useMemo(()=>articles.filter(a=>(active==="হোম"||categoryMap[a.category_id||-1]===active)&&a.headline_bn.toLowerCase().includes(query.toLowerCase())),[articles,categoryMap,active,query]);
 const hero=filtered.find(a=>a.is_featured)||filtered[0];
 const rest=filtered.filter(a=>a.id!==hero?.id);
 return <main>
  <div className="topbar"><div className="wrap topinner"><span><CalendarDays size={15}/> bdnews.pro</span><span><MapPin size={15}/> ঢাকা, বাংলাদেশ</span><div className="toplinks"><Link href="/cms">নিউজরুম লগইন</Link></div></div></div>
  <header className="masthead"><div className="wrap mastinner"><Link className="brand" href="/"><img src="/images/logo.png" alt="bdnews.pro"/></Link><div className="skyline"><div className="search"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="খবর খুঁজুন..."/><button><Search size={18}/> খুঁজুন</button></div></div></div></header>
  <nav className="nav"><div className="wrap navinner"><button className="mobiletoggle" onClick={()=>setMobile(!mobile)}>{mobile?<X/>:<Menu/>} মেনু</button><div className={mobile?"navlinks open":"navlinks"}>{["হোম",...(categories.length?categories:fallbackCats)].map((c,i)=><button key={c} className={active===c?"active":""} onClick={()=>{setActive(c);setMobile(false)}}>{i===0?<Home size={17}/>:null}{c}</button>)}</div></div></nav>
  <div className="wrap ticker"><b>ব্রেকিং নিউজ »</b><div className="tickertext">{articles.find(a=>a.is_breaking)?.headline_bn||"সর্বশেষ সংবাদ জানতে bdnews.pro-এর সঙ্গে থাকুন"}</div></div>
  {error&&<p className="wrap apierror">{error}</p>}
  {!articles.length&&!error&&<p className="wrap loading">সংবাদ লোড হচ্ছে…</p>}
  {hero&&<section className="wrap leadgrid">
   <Link className="hero" href={`/news/${hero.slug}`} style={{backgroundImage:`linear-gradient(0deg,rgba(0,0,0,.85),transparent 75%),url(${imageOf(hero)})`}}><span className="special">{hero.is_breaking?"ব্রেকিং নিউজ":hero.is_featured?"বিশেষ প্রতিবেদন":"সর্বশেষ"}</span><div className="herotext"><h1>{hero.headline_bn}</h1><p>{hero.summary_bn}</p><div className="meta"><span><Clock size={15}/> {new Date(hero.published_at||hero.created_at).toLocaleString("bn-BD")}</span></div></div></Link>
   <section className="latest"><h2><i/> সর্বশেষ খবর</h2>{rest.slice(0,4).map(a=><Link className="latestitem" href={`/news/${a.slug}`} key={a.id}><img src={imageOf(a)} alt=""/><div><b>{a.headline_bn}</b><small>{new Date(a.published_at||a.created_at).toLocaleDateString("bn-BD")}</small></div></Link>)}</section>
   <aside className="popular"><h2><Flame size={21}/> আলোচিত সংবাদ</h2>{filtered.slice(0,5).map((a,i)=><Link className="popularitem" href={`/news/${a.slug}`} key={a.id}><strong>{i+1}</strong><b>{a.headline_bn}</b></Link>)}</aside>
  </section>}
  <section className="wrap lower"><div className="sectiontitle"><h2>আরও সর্বশেষ সংবাদ</h2><span>{active}</span></div><div className="newsgrid">{rest.map(a=><Link className="newscard" href={`/news/${a.slug}`} key={a.id}><img src={imageOf(a)} alt=""/><div className="newscopy"><small>{new Date(a.published_at||a.created_at).toLocaleDateString("bn-BD")}</small><h3>{a.headline_bn}</h3><p>{a.summary_bn}</p></div></Link>)}</div></section>
  <footer><div className="wrap foot"><img src="/images/logo.png" alt="bdnews.pro"/><p>বাংলাদেশ ও বিশ্বের সর্বশেষ সংবাদ।</p><div>আমাদের সম্পর্কে　 |　 যোগাযোগ　 |　 গোপনীয়তা নীতি　 |　 সম্পাদকীয় নীতিমালা</div><small>© bdnews.pro — সর্বস্বত্ব সংরক্ষিত।</small></div></footer>
 </main>;
}

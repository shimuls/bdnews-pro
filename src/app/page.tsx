'use client';
import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {Search,MapPin,CalendarDays,Home,Menu,X,Clock,Flame,ChevronLeft,ChevronRight} from "lucide-react";
import {API_BASE,NewsArticle,mediaUrl} from "../lib/api";
const fallbackCats=["বাংলাদেশ","রাজনীতি","অর্থনীতি","আন্তর্জাতিক","খেলাধুলা","প্রযুক্তি","বিনোদন","জীবনযাপন","মতামত"];
function imageOf(a:NewsArticle){
 const b=a.body_json||{};
 const cover=typeof b.cover_image==="string"?b.cover_image:"";
 if(!cover) return "/images/hero.svg";
 if(cover.startsWith("http")||cover.startsWith("/images/")) return cover;
 return mediaUrl(cover);
}
function FeaturedSlider({slides}:{slides:NewsArticle[]}){
 const [index,setIndex]=useState(0);
 const [paused,setPaused]=useState(false);
 const slideKey=useMemo(()=>slides.map(s=>s.id).join(","),[slides]);
 useEffect(()=>{setIndex(0)},[slideKey]);
 useEffect(()=>{
  if(slides.length<2||paused) return;
  const t=window.setInterval(()=>setIndex(i=>(i+1)%slides.length),5500);
  return ()=>window.clearInterval(t);
 },[slides.length,paused]);
 if(!slides.length) return null;
 const slide=slides[index]||slides[0];
 const go=(dir:number)=>setIndex(i=>{
  const next=i+dir;
  if(next<0) return slides.length-1;
  if(next>=slides.length) return 0;
  return next;
 });
 return <div className="hero-slider" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)}>
  <Link className="hero" href={`/news/${slide.slug}`} style={{backgroundImage:`linear-gradient(0deg,rgba(0,0,0,.85),transparent 75%),url(${imageOf(slide)})`}}>
   <span className="special">{slide.is_breaking?"ব্রেকিং নিউজ":slide.is_featured?"বিশেষ প্রতিবেদন":"সর্বশেষ"}</span>
   <div className="herotext">
    <h1>{slide.headline_bn}</h1>
    <p>{slide.summary_bn}</p>
    <div className="meta"><span><Clock size={15}/> {new Date(slide.published_at||slide.created_at).toLocaleString("bn-BD")}</span></div>
   </div>
  </Link>
  {slides.length>1&&<>
   <button type="button" className="hero-nav prev" aria-label="আগের সংবাদ" onClick={()=>go(-1)}><ChevronLeft size={22}/></button>
   <button type="button" className="hero-nav next" aria-label="পরের সংবাদ" onClick={()=>go(1)}><ChevronRight size={22}/></button>
   <div className="hero-dots" role="tablist" aria-label="ফিচারড সংবাদ">
    {slides.map((s,i)=><button key={s.id} type="button" role="tab" aria-selected={i===index} className={i===index?"active":""} onClick={()=>setIndex(i)} aria-label={`স্লাইড ${i+1}`}/>)}
   </div>
  </>}
 </div>;
}
export default function HomePage(){
 const [articles,setArticles]=useState<NewsArticle[]>([]),[categoryMap,setCategoryMap]=useState<Record<number,string>>({}),[categories,setCategories]=useState<string[]>([]),[active,setActive]=useState("হোম"),[query,setQuery]=useState(""),[mobile,setMobile]=useState(false),[error,setError]=useState("");
 useEffect(()=>{fetch(`${API_BASE}/public/articles?limit=40`).then(r=>{if(!r.ok)throw new Error("API unavailable");return r.json()}).then(setArticles).catch(()=>setError("সর্বশেষ সংবাদ দেখাতে API সংযোগ প্রয়োজন।"));fetch(`${API_BASE}/categories`).then(r=>r.ok?r.json():[]).then((rows:Array<{id:number;name_bn:string}>)=>{setCategoryMap(Object.fromEntries(rows.map(x=>[x.id,x.name_bn])));setCategories(rows.map(x=>x.name_bn))}).catch(()=>{})},[]);
 const filtered=useMemo(()=>articles.filter(a=>(active==="হোম"||categoryMap[a.category_id||-1]===active)&&a.headline_bn.toLowerCase().includes(query.toLowerCase())),[articles,categoryMap,active,query]);
 const featuredSlides=useMemo(()=>{
  const featured=filtered.filter(a=>a.is_featured);
  if(featured.length>=5) return featured.slice(0,5);
  const ids=new Set(featured.map(a=>a.id));
  const fillers=filtered.filter(a=>!ids.has(a.id));
  return [...featured,...fillers].slice(0,5);
 },[filtered]);
 const slideIds=useMemo(()=>new Set(featuredSlides.map(a=>a.id)),[featuredSlides]);
 const rest=filtered.filter(a=>!slideIds.has(a.id));
 const tickerItems=useMemo(()=>{
  const breaking=articles.filter(a=>a.is_breaking);
  const extras=articles.filter(a=>!a.is_breaking).slice(0,8);
  const pool=[...breaking,...(breaking.length>=4?[]:extras)].slice(0,10);
  if(!pool.length) return [{id:0,slug:"",headline_bn:"সর্বশেষ সংবাদ জানতে bdnews.pro-এর সঙ্গে থাকুন"}];
  return pool;
 },[articles]);
 return <main>
  <div className="topbar"><div className="wrap topinner"><span><CalendarDays size={15}/> bdnews.pro</span><span><MapPin size={15}/> ঢাকা, বাংলাদেশ</span><div className="toplinks"><Link href="/cms">নিউজরুম লগইন</Link></div></div></div>
  <header className="masthead"><div className="wrap mastinner"><Link className="brand" href="/"><img src="/images/logo.png" alt="bdnews.pro — Bangladesh News Portal"/></Link><div className="skyline"><div className="search"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="খবর খুঁজুন..."/><button><Search size={18}/> খুঁজুন</button></div></div></div></header>
  <nav className="nav"><div className="wrap navinner"><button className="mobiletoggle" onClick={()=>setMobile(!mobile)}>{mobile?<X/>:<Menu/>} মেনু</button><div className={mobile?"navlinks open":"navlinks"}>{["হোম",...(categories.length?categories:fallbackCats)].map((c,i)=><button key={c} className={active===c?"active":""} onClick={()=>{setActive(c);setMobile(false)}}>{i===0?<Home size={17}/>:null}{c}</button>)}</div></div></nav>
  <div className="wrap ticker" aria-label="ব্রেকিং নিউজ"><b>ব্রেকিং নিউজ »</b><div className="tickertrack"><div className="tickertext">{[...tickerItems,...tickerItems].map((a,i)=><span key={`${a.id}-${i}`}>{a.slug?<Link href={`/news/${a.slug}`}>{a.headline_bn}</Link>:<span>{a.headline_bn}</span>}<i aria-hidden>•</i></span>)}</div></div></div>
  {error&&<p className="wrap apierror">{error}</p>}
  {!articles.length&&!error&&<p className="wrap loading">সংবাদ লোড হচ্ছে…</p>}
  {featuredSlides.length>0&&<section className="wrap leadgrid">
   <FeaturedSlider slides={featuredSlides}/>
   <section className="latest"><h2><i/> সর্বশেষ খবর</h2>{rest.slice(0,4).map(a=><Link className="latestitem" href={`/news/${a.slug}`} key={a.id}><img src={imageOf(a)} alt=""/><div><b>{a.headline_bn}</b><small>{new Date(a.published_at||a.created_at).toLocaleDateString("bn-BD")}</small></div></Link>)}</section>
   <aside className="popular"><h2><Flame size={21}/> আলোচিত সংবাদ</h2>{filtered.slice(0,5).map((a,i)=><Link className="popularitem" href={`/news/${a.slug}`} key={a.id}><strong>{i+1}</strong><b>{a.headline_bn}</b></Link>)}</aside>
  </section>}
  <section className="wrap lower"><div className="sectiontitle"><h2>আরও সর্বশেষ সংবাদ</h2><span>{active}</span></div><div className="newsgrid">{rest.map(a=><Link className="newscard" href={`/news/${a.slug}`} key={a.id}><img src={imageOf(a)} alt=""/><div className="newscopy"><small>{new Date(a.published_at||a.created_at).toLocaleDateString("bn-BD")}</small><h3>{a.headline_bn}</h3><p>{a.summary_bn}</p></div></Link>)}</div></section>
  <footer><div className="wrap foot"><img src="/images/logo-footer.png" alt="bdnews.pro — Bangladesh News Portal"/><p>বাংলাদেশ ও বিশ্বের সর্বশেষ সংবাদ।</p><div>আমাদের সম্পর্কে　 |　 যোগাযোগ　 |　 গোপনীয়তা নীতি　 |　 সম্পাদকীয় নীতিমালা</div><small>© bdnews.pro — সর্বস্বত্ব সংরক্ষিত।</small></div></footer>
 </main>;
}

'use client';
import {useMemo,useState} from 'react';
import {Search,MapPin,CalendarDays,CloudSun,Home,ChevronDown,PlayCircle,Image as ImageIcon,Eye,Clock,Flame,Users,ChartNoAxesColumnIncreasing,Newspaper,ArrowRight,Menu,X,Bookmark,Share2} from 'lucide-react';

const cats=['হোম','বাংলাদেশ','রাজনীতি','অর্থনীতি','আন্তর্জাতিক','খেলাধুলা','প্রযুক্তি','বিনোদন','জীবনযাপন','মতামত','বিশেষ প্রতিবেদন','ভিডিও','ছবি'];
const news=[
 {id:1,cat:'বাংলাদেশ',title:'উন্নয়ন প্রকল্পে নতুন পরিকল্পনা, বিভিন্ন খাতে অগ্রগতি',desc:'দেশের সাম্প্রতিক উন্নয়ন, বিনিয়োগ ও অবকাঠামো নিয়ে বিস্তারিত প্রতিবেদন।',time:'১ ঘণ্টা আগে',views:'৬.৭ হাজার',image:'/images/hero.jpg'},
 {id:2,cat:'রাজনীতি',title:'সংসদে গুরুত্বপূর্ণ আলোচনা, আসন্ন নির্বাচন নিয়ে প্রস্তুতি',desc:'জাতীয় রাজনীতির সর্বশেষ খবর ও গুরুত্বপূর্ণ আপডেট।',time:'২ ঘণ্টা আগে',views:'৫.৯ হাজার',image:'/images/politics.jpg'},
 {id:3,cat:'অর্থনীতি',title:'মুদ্রাস্ফীতি নিয়ন্ত্রণে নতুন পদক্ষেপ, বাজারে স্থিতিশীলতার আশা',desc:'অর্থনীতি ও বাজার পরিস্থিতি নিয়ে বিশেষ বিশ্লেষণ।',time:'৩ ঘণ্টা আগে',views:'৪.৩ হাজার',image:'/images/economy.jpg'},
 {id:4,cat:'খেলাধুলা',title:'বাংলাদেশ ক্রিকেট: সিরিজ জয়ের লক্ষ্যে দলের প্রস্তুতি',desc:'ক্রিকেট ও অন্যান্য খেলার সর্বশেষ খবর।',time:'১ ঘণ্টা আগে',views:'৪.৮ হাজার',image:'/images/sports.jpg'},
 {id:5,cat:'আন্তর্জাতিক',title:'বিশ্ব অর্থনীতিতে নতুন পরিবর্তন, বাংলাদেশের ওপর প্রভাব কী?',desc:'আন্তর্জাতিক অঙ্গনের গুরুত্বপূর্ণ খবর।',time:'৪৫ মিনিট আগে',views:'৩.৮ হাজার',image:'/images/world.jpg'},
 {id:6,cat:'প্রযুক্তি',title:'প্রযুক্তিখাতে বাংলাদেশের নতুন উদ্যোগ ও সম্ভাবনা',desc:'প্রযুক্তি, স্টার্টআপ ও উদ্ভাবনের খবর।',time:'২ ঘণ্টা আগে',views:'৩.২ হাজার',image:'/images/tech.jpg'}
];
export default function HomePage(){
 const [active,setActive]=useState('হোম'),[query,setQuery]=useState(''),[mobile,setMobile]=useState(false),[saved,setSaved]=useState<number[]>([]);
 const filtered=useMemo(()=>news.filter(n=>(active==='হোম'||n.cat===active)&&(`${n.title} ${n.desc} ${n.cat}`).includes(query)),[active,query]);
 const hero=news[0];
 return <main>
  <div className="topbar"><div className="wrap topinner"><span><CalendarDays size={15}/> সোমবার, ৩০ নভেম্বর ২০২৬</span><span><MapPin size={15}/> ঢাকা, বাংলাদেশ</span><span><CloudSun size={18}/> ২৮°সে&nbsp; আংশিক মেঘলা</span><div className="toplinks"><a>আমাদের সম্পর্কে</a><a>যোগাযোগ</a><a>বিজ্ঞাপন</a><a>বাংলা⌄</a></div></div></div>
  <header className="masthead"><div className="wrap mastinner"><a className="brand" href="/"><img src="/images/logo.png" alt="bdnews.pro"/></a><div className="skyline"><span>খবর খুঁজুন...</span><div className="search"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="খবর খুঁজুন..."/><button><Search size={18}/> খুঁজুন</button></div></div></div></header>
  <nav className="nav"><div className="wrap navinner"><button className="mobiletoggle" onClick={()=>setMobile(!mobile)}>{mobile?<X/>:<Menu/>} মেনু</button><div className={mobile?'navlinks open':'navlinks'}>{cats.map((c,i)=><button key={c} className={(active===c?'active ':'')+(i===0?'home':'')} onClick={()=>{setActive(c);setMobile(false)}}>{i===0?<Home size={17}/>:null}{c}{[1].includes(i)?<ChevronDown size={13}/>:null}</button>)}</div></div></nav>
  <div className="wrap ticker"><b>ব্রেকিং নিউজ <span>»</span></b><div className="tickertext">বাংলাদেশে বিনিয়োগে নতুন সুযোগ: আন্তর্জাতিক সম্মেলনে আগ্রহ দেখিয়েছে একাধিক প্রতিষ্ঠান&nbsp;&nbsp; | &nbsp;&nbsp;শীত আরও বাড়তে পারে, সতর্ক করল আবহাওয়া অধিদপ্তর</div><span className="tickerarrows">‹　Ⅱ　›</span></div>
  <section className="wrap leadgrid">
   <article className="hero" style={{backgroundImage:'linear-gradient(0deg,rgba(0,0,0,.82),transparent 70%),url(/images/hero.jpg)'}}><span className="special">বিশেষ প্রতিবেদন</span><div className="herotext"><h1>{hero.title}</h1><p>{hero.desc}</p><div className="meta"><span><Clock size={16}/> ১০ মিনিট আগে</span><span><Eye size={17}/> ১২.৫ হাজার বার পড়া</span></div></div></article>
   <section className="latest"><h2><i/> সর্বশেষ খবর <a>সব খবর দেখুন <ArrowRight size={15}/></a></h2>{news.slice(1,4).map(n=><article className="latestitem" key={n.id}><img src={n.image}/><div><b>{n.title}</b><small>{n.cat}　|　{n.time}</small></div></article>)}</section>
   <aside className="popular"><h2><Flame size={21}/> সবচেয়ে বেশি পড়া</h2>{news.slice(0,5).map((n,i)=><div className="popularitem" key={n.id}><strong>{i+1}</strong><b>{n.title}</b><small><Eye size={13}/> {n.views}</small></div>)}</aside>
  </section>
  <section className="wrap categorygrid">{['বাংলাদেশ','রাজনীতি','অর্থনীতি','খেলাধুলা'].map((c,i)=>{const n=news.find(x=>x.cat===c)!;const Icon=[MapPin,Users,ChartNoAxesColumnIncreasing,Flame][i];return <article className="categorycard" key={c}><h2><Icon size={23}/>{c}<button onClick={()=>setActive(c)}>আরও দেখুন <ArrowRight size={14}/></button></h2><img src={n.image}/><h3>{n.title}</h3><div className="meta dark"><span><Clock size={14}/>{n.time}</span><span><Eye size={14}/>{n.views}</span></div></article>})}</section>
  <section className="wrap lower"><div className="sectiontitle"><h2>আরও সর্বশেষ সংবাদ</h2><span>{active}</span></div><div className="newsgrid">{filtered.map(n=><article className="newscard" key={n.id}><img src={n.image}/><div className="newscopy"><small>{n.cat} · {n.time}</small><h3>{n.title}</h3><p>{n.desc}</p><div className="cardactions"><button onClick={()=>setSaved(v=>v.includes(n.id)?v.filter(x=>x!==n.id):[...v,n.id])}><Bookmark size={15} fill={saved.includes(n.id)?'currentColor':'none'}/> {saved.includes(n.id)?'সংরক্ষিত':'সংরক্ষণ'}</button><button onClick={()=>navigator.clipboard?.writeText(location.origin+'/news/'+n.id)}><Share2 size={15}/> শেয়ার</button></div></div></article>)}</div></section>
  <footer><div className="wrap foot"><img src="/images/logo.png"/><p>বাংলাদেশ ও বিশ্বের সর্বশেষ সংবাদ।</p><div>আমাদের সম্পর্কে　 |　 যোগাযোগ　 |　 গোপনীয়তা নীতি　 |　 সম্পাদকীয় নীতিমালা</div><small>© ২০২৬ bdnews.pro — সর্বস্বত্ব সংরক্ষিত।</small></div></footer>
 </main>
}

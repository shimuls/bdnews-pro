import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, MapPin, CalendarDays, Home, Menu, X, Clock, Flame, ChevronLeft, ChevronRight } from "lucide-react";
import { API_BASE, NewsArticle, imageOf } from "../api";

const fallbackCats = ["বাংলাদেশ", "রাজনীতি", "অর্থনীতি", "আন্তর্জাতিক", "খেলাধুলা", "প্রযুক্তি", "বিনোদন", "জীবনযাপন", "মতামত"];

function FeaturedSlider({ slides }: { slides: NewsArticle[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slideKey = useMemo(() => slides.map((slide) => slide.id).join(","), [slides]);
  useEffect(() => { setIndex(0); }, [slideKey]);
  useEffect(() => {
    if (slides.length < 2 || paused) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % slides.length), 5500);
    return () => window.clearInterval(timer);
  }, [slides.length, paused]);
  if (!slides.length) return null;
  const slide = slides[index] || slides[0];
  const go = (dir: number) => setIndex((current) => {
    const next = current + dir;
    if (next < 0) return slides.length - 1;
    if (next >= slides.length) return 0;
    return next;
  });
  return (
    <div className="hero-slider" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <Link className="hero" to={`/news/${slide.slug}`} style={{ backgroundImage: `linear-gradient(0deg,rgba(0,0,0,.85),transparent 75%),url(${imageOf(slide)})` }}>
        <span className="special">{slide.is_breaking ? "ব্রেকিং নিউজ" : slide.is_featured ? "বিশেষ প্রতিবেদন" : "সর্বশেষ"}</span>
        <div className="herotext">
          <h1>{slide.headline_bn}</h1>
          <p>{slide.summary_bn}</p>
          <div className="meta"><span><Clock size={15} /> {new Date(slide.published_at || slide.created_at).toLocaleString("bn-BD")}</span></div>
        </div>
      </Link>
      {slides.length > 1 && (
        <>
          <button type="button" className="hero-nav prev" aria-label="আগের সংবাদ" onClick={() => go(-1)}><ChevronLeft size={22} /></button>
          <button type="button" className="hero-nav next" aria-label="পরের সংবাদ" onClick={() => go(1)}><ChevronRight size={22} /></button>
          <div className="hero-dots" role="tablist" aria-label="ফিচারড সংবাদ">
            {slides.map((item, dot) => <button key={item.id} type="button" role="tab" aria-selected={dot === index} className={dot === index ? "active" : ""} onClick={() => setIndex(dot)} aria-label={`স্লাইড ${dot + 1}`} />)}
          </div>
        </>
      )}
    </div>
  );
}

export default function HomePage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [categoryMap, setCategoryMap] = useState<Record<number, string>>({});
  const [categories, setCategories] = useState<string[]>([]);
  const [active, setActive] = useState("হোম");
  const [query, setQuery] = useState("");
  const [mobile, setMobile] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_BASE}/public/articles?limit=40`)
      .then((response) => { if (!response.ok) throw new Error("API unavailable"); return response.json(); })
      .then(setArticles)
      .catch(() => setError("সর্বশেষ সংবাদ দেখাতে API সংযোগ প্রয়োজন।"));
    fetch(`${API_BASE}/categories`)
      .then((response) => response.ok ? response.json() : [])
      .then((rows: Array<{ id: number; name_bn: string }>) => {
        setCategoryMap(Object.fromEntries(rows.map((row) => [row.id, row.name_bn])));
        setCategories(rows.map((row) => row.name_bn));
      })
      .catch(() => undefined);
  }, []);

  const filtered = useMemo(() => articles.filter((article) => (active === "হোম" || categoryMap[article.category_id || -1] === active) && article.headline_bn.toLowerCase().includes(query.toLowerCase())), [articles, categoryMap, active, query]);
  const featuredSlides = useMemo(() => {
    const featured = filtered.filter((article) => article.is_featured);
    if (featured.length >= 5) return featured.slice(0, 5);
    const ids = new Set(featured.map((article) => article.id));
    return [...featured, ...filtered.filter((article) => !ids.has(article.id))].slice(0, 5);
  }, [filtered]);
  const slideIds = useMemo(() => new Set(featuredSlides.map((article) => article.id)), [featuredSlides]);
  const rest = filtered.filter((article) => !slideIds.has(article.id));
  const tickerItems = useMemo(() => {
    const breaking = articles.filter((article) => article.is_breaking);
    const extras = articles.filter((article) => !article.is_breaking).slice(0, 8);
    const pool = [...breaking, ...(breaking.length >= 4 ? [] : extras)].slice(0, 10);
    if (!pool.length) return [{ id: 0, slug: "", headline_bn: "সর্বশেষ সংবাদ জানতে bdnews.pro-এর সঙ্গে থাকুন" }];
    return pool;
  }, [articles]);

  return (
    <main>
      <div className="topbar"><div className="wrap topinner"><span><CalendarDays size={15} /> bdnews.pro</span><span><MapPin size={15} /> ঢাকা, বাংলাদেশ</span><div className="toplinks"><Link to="/cms">নিউজরুম লগইন</Link></div></div></div>
      <header className="masthead"><div className="wrap mastinner"><Link className="brand" to="/"><img src="/images/logo.png" alt="bdnews.pro — Bangladesh News Portal" /></Link><div className="skyline"><div className="search"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="খবর খুঁজুন..." /><button type="button"><Search size={18} /> খুঁজুন</button></div></div></div></header>
      <nav className="nav"><div className="wrap navinner"><button className="mobiletoggle" onClick={() => setMobile(!mobile)}>{mobile ? <X /> : <Menu />} মেনু</button><div className={mobile ? "navlinks open" : "navlinks"}>{["হোম", ...(categories.length ? categories : fallbackCats)].map((name, index) => <button key={name} className={active === name ? "active" : ""} onClick={() => { setActive(name); setMobile(false); }}>{index === 0 ? <Home size={17} /> : null}{name}</button>)}</div></div></nav>
      <div className="wrap ticker" aria-label="ব্রেকিং নিউজ"><b>ব্রেকিং নিউজ »</b><div className="tickertrack"><div className="tickertext">{[...tickerItems, ...tickerItems].map((article, index) => <span key={`${article.id}-${index}`}>{article.slug ? <Link to={`/news/${article.slug}`}>{article.headline_bn}</Link> : <span>{article.headline_bn}</span>}<i aria-hidden>•</i></span>)}</div></div></div>
      {error && <p className="wrap apierror">{error}</p>}
      {!articles.length && !error && <p className="wrap loading">সংবাদ লোড হচ্ছে…</p>}
      {featuredSlides.length > 0 && (
        <section className="wrap leadgrid">
          <FeaturedSlider slides={featuredSlides} />
          <section className="latest"><h2><i /> সর্বশেষ খবর</h2>{rest.slice(0, 4).map((article) => <Link className="latestitem" to={`/news/${article.slug}`} key={article.id}><img src={imageOf(article)} alt="" /><div><b>{article.headline_bn}</b><small>{new Date(article.published_at || article.created_at).toLocaleDateString("bn-BD")}</small></div></Link>)}</section>
          <aside className="popular"><h2><Flame size={21} /> আলোচিত সংবাদ</h2>{filtered.slice(0, 5).map((article, index) => <Link className="popularitem" to={`/news/${article.slug}`} key={article.id}><strong>{index + 1}</strong><b>{article.headline_bn}</b></Link>)}</aside>
        </section>
      )}
      <section className="wrap lower"><div className="sectiontitle"><h2>আরও সর্বশেষ সংবাদ</h2><span>{active}</span></div><div className="newsgrid">{rest.map((article) => <Link className="newscard" to={`/news/${article.slug}`} key={article.id}><img src={imageOf(article)} alt="" /><div className="newscopy"><small>{new Date(article.published_at || article.created_at).toLocaleDateString("bn-BD")}</small><h3>{article.headline_bn}</h3><p>{article.summary_bn}</p></div></Link>)}</div></section>
      <footer><div className="wrap foot"><img src="/images/logo-footer.png" alt="bdnews.pro — Bangladesh News Portal" /><p>বাংলাদেশ ও বিশ্বের সর্বশেষ সংবাদ।</p><div>আমাদের সম্পর্কে　 |　 যোগাযোগ　 |　 গোপনীয়তা নীতি　 |　 সম্পাদকীয় নীতিমালা</div><small>© bdnews.pro — সর্বস্বত্ব সংরক্ষিত।</small></div></footer>
    </main>
  );
}

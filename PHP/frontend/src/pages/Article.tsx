import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { API_BASE, NewsArticle, assetUrl } from "../api";

function paragraphsOf(article: NewsArticle): string[] {
  const body = article.body_json || {};
  const content = typeof body.content === "string" ? body.content.split("\n").filter(Boolean) : [];
  const paragraphs = Array.isArray(body.paragraphs) ? body.paragraphs.map(String) : [];
  const blocks = Array.isArray(body.blocks)
    ? body.blocks.map((block) => {
        if (typeof block === "string") return block;
        return typeof block?.text === "string" ? block.text : "";
      }).filter(Boolean)
    : [];
  if (content.length) return content;
  if (paragraphs.length) return paragraphs;
  return blocks;
}

export default function ArticlePage() {
  const { slug = "" } = useParams();
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    setArticle(null);
    setMissing(false);
    fetch(`${API_BASE}/public/articles/${encodeURIComponent(slug)}`)
      .then((response) => {
        if (!response.ok) throw new Error("missing");
        return response.json();
      })
      .then(setArticle)
      .catch(() => setMissing(true));
  }, [slug]);

  if (missing) {
    return <main className="articlepage"><article><h1>সংবাদ পাওয়া যায়নি</h1><Link className="backlink" to="/">← প্রচ্ছদে ফিরুন</Link></article></main>;
  }
  if (!article) {
    return <main className="articlepage"><p className="loading">সংবাদ লোড হচ্ছে…</p></main>;
  }
  const cover = typeof article.body_json?.cover_image === "string" && article.body_json.cover_image ? assetUrl(article.body_json.cover_image) : "";
  return (
    <main className="articlepage">
      <header><Link to="/">bdnews.pro</Link><span>বাংলাদেশের সংবাদমাধ্যম</span></header>
      <article>
        <Link to="/" className="backlink">← প্রচ্ছদে ফিরুন</Link>
        <h1>{article.headline_bn}</h1>
        <p className="article-summary">{article.summary_bn}</p>
        <div className="article-meta">প্রকাশ: {new Date(article.published_at || article.created_at).toLocaleString("bn-BD")}</div>
        {cover && <img className="article-cover" src={cover} alt={article.headline_bn} />}
        <div className="article-body">{paragraphsOf(article).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
      </article>
    </main>
  );
}

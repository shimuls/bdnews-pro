import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE, Category, NewsArticle, User, api, assetUrl } from "../api";

const statusLabel: Record<string, string> = {
  draft: "খসড়া",
  submitted: "জমা",
  in_review: "পর্যালোচনা",
  returned: "ফেরত",
  rejected: "বাতিল",
  approved: "অনুমোদিত",
  scheduled: "সময় নির্ধারিত",
  published: "প্রকাশিত",
  archived: "আর্কাইভ",
};

type Account = { role: string; email: string; password: string };
type MediaItem = { id: number; filename: string; url: string; alt_text_bn: string | null };

export default function CmsPage() {
  const [token, setToken] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [items, setItems] = useState<NewsArticle[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [categoryId, setCategoryId] = useState<number | "">("");
  const [featured, setFeatured] = useState(false);
  const [breaking, setBreaking] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState("reporter");
  const [categoryName, setCategoryName] = useState("");
  const [categorySlug, setCategorySlug] = useState("");

  async function load(activeToken = token) {
    setItems(await api<NewsArticle[]>("/cms/articles", activeToken));
    const userResponse = await fetch(`${API_BASE}/cms/users`, { headers: { Authorization: `Bearer ${activeToken}` } });
    if (userResponse.ok) setUsers(await userResponse.json());
    const categoryResponse = await fetch(`${API_BASE}/categories`);
    if (categoryResponse.ok) setCategories(await categoryResponse.json());
  }

  function resetEditor() {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setSummary("");
    setBody("");
    setCoverImage("");
    setCategoryId("");
    setFeatured(false);
    setBreaking(false);
  }

  function startEdit(article: NewsArticle) {
    setEditingId(article.id);
    setTitle(article.headline_bn);
    setSlug(article.slug);
    setSummary(article.summary_bn);
    setBody(typeof article.body_json?.content === "string" ? article.body_json.content : "");
    setCoverImage(typeof article.body_json?.cover_image === "string" ? article.body_json.cover_image : "");
    setCategoryId(article.category_id ?? "");
    setFeatured(!!article.is_featured);
    setBreaking(!!article.is_breaking);
    setNotice("সম্পাদনা মোড চালু");
    document.getElementById("editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function login(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "লগইন ব্যর্থ");
      setToken(data.access_token);
      localStorage.setItem("bdnews_php_token", data.access_token);
      const me = await fetch(`${API_BASE}/auth/me`, { headers: { Authorization: `Bearer ${data.access_token}` } }).then((item) => item.json());
      setUser(me);
      await load(data.access_token);
      setNotice("নিউজরুমে স্বাগতম");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "লগইন ব্যর্থ");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    fetch("/health").then((response) => response.json()).then((data) => {
      if (data.demo && Array.isArray(data.accounts)) setAccounts(data.accounts);
    }).catch(() => undefined);
    const saved = localStorage.getItem("bdnews_php_token");
    if (!saved) return;
    setToken(saved);
    fetch(`${API_BASE}/auth/me`, { headers: { Authorization: `Bearer ${saved}` } })
      .then((response) => response.ok ? response.json() : null)
      .then(async (me) => {
        if (!me) {
          localStorage.removeItem("bdnews_php_token");
          return;
        }
        setUser(me);
        try { await load(saved); } catch (error) { setNotice(error instanceof Error ? error.message : "ত্রুটি"); }
      });
  }, []);

  async function saveArticle(event: FormEvent) {
    event.preventDefault();
    const payload = {
      headline_bn: title,
      slug,
      summary_bn: summary,
      body_json: { content: body, cover_image: coverImage || null },
      category_id: categoryId || null,
      is_featured: featured,
      is_breaking: breaking,
    };
    try {
      if (editingId) {
        await api(`/cms/articles/${editingId}/update`, token, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        setNotice("সংবাদ আপডেট হয়েছে");
      } else {
        await api("/cms/articles", token, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        setNotice("খসড়া সংরক্ষণ হয়েছে");
      }
      resetEditor();
      await load();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "সংরক্ষণ ব্যর্থ");
    }
  }

  async function run(path: string, init: RequestInit, message: string) {
    try {
      await api(path, token, init);
      await load();
      setNotice(message);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "অনুরোধ ব্যর্থ");
    }
  }

  function logout() {
    localStorage.removeItem("bdnews_php_token");
    setToken("");
    setUser(null);
    setItems([]);
    resetEditor();
  }

  const featuredItems = items.filter((article) => article.is_featured);
  const breakingItems = items.filter((article) => article.is_breaking);
  const flagCandidates = items.filter((article) => ["published", "approved", "scheduled", "draft", "submitted", "returned"].includes(article.status));
  const canManageUsers = user?.role === "super_admin" || user?.role === "admin";
  const canManageCategories = canManageUsers || user?.role === "chief_editor";

  if (!user) {
    return (
      <main className="cms-shell">
        <form className="login-card" onSubmit={login}>
          <Link to="/" className="cms-brand">bdnews.pro</Link>
          <h1>নিউজরুম লগইন</h1>
          <p>সম্পাদকীয় কনসোলে প্রবেশ করুন</p>
          <label>ইমেইল<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>পাসওয়ার্ড<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          <button disabled={busy}>{busy ? "অপেক্ষা করুন…" : "লগইন"}</button>
          {accounts.length > 0 && (
            <div className="demo-accounts">
              <b>লোকাল ডেমো অ্যাকাউন্ট</b>
              {accounts.map((account) => (
                <button type="button" key={account.email} onClick={() => { setEmail(account.email); setPassword(account.password); }}>
                  {account.role}: {account.email}
                </button>
              ))}
            </div>
          )}
          {notice && <small>{notice}</small>}
        </form>
      </main>
    );
  }

  return (
    <main className="cms-shell">
      <header className="cms-header"><Link to="/" className="cms-brand">bdnews.pro <small>নিউজরুম</small></Link><span>{user.full_name} · {user.role}</span><button onClick={logout}>লগআউট</button></header>
      <div className="cms-layout">
        <aside className="cms-side">
          <b>কনটেন্ট ম্যানেজমেন্ট</b>
          <a href="#dashboard">ড্যাশবোর্ড</a>
          <a href="#editor">{editingId ? "সংবাদ সম্পাদনা" : "নতুন সংবাদ"}</a>
          <a href="#articles">সংবাদের তালিকা</a>
          <a href="#featured">ফিচারড</a>
          <a href="#breaking">ব্রেকিং নিউজ</a>
          <a href="#media">মিডিয়া লাইব্রেরি</a>
        </aside>
        <section className="cms-main">
          <h1 id="dashboard">নিউজরুম ড্যাশবোর্ড</h1>
          <div className="cms-stats">
            <div><b>{items.length}</b><span>মোট সংবাদ</span></div>
            <div><b>{items.filter((article) => article.status === "submitted").length}</b><span>পর্যালোচনায়</span></div>
            <div><b>{items.filter((article) => article.status === "published").length}</b><span>প্রকাশিত</span></div>
            <div><b>{featuredItems.length}</b><span>ফিচারড</span></div>
            <div><b>{breakingItems.length}</b><span>ব্রেকিং</span></div>
          </div>

          <form id="editor" className="cms-editor" onSubmit={saveArticle}>
            <h2>{editingId ? `সংবাদ সম্পাদনা #${editingId}` : "নতুন সংবাদ তৈরি"}</h2>
            <label>শিরোনাম<input value={title} onChange={(event) => setTitle(event.target.value)} required minLength={5} /></label>
            <label>URL স্লাগ<input value={slug} onChange={(event) => setSlug(event.target.value)} required pattern="[a-z0-9]+(-[a-z0-9]+)*" /></label>
            <label>বিভাগ
              <select value={categoryId} onChange={(event) => setCategoryId(event.target.value ? Number(event.target.value) : "")}>
                <option value="">বিভাগ বাছুন</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name_bn}</option>)}
              </select>
            </label>
            <label>সংক্ষিপ্ত বিবরণ<textarea value={summary} onChange={(event) => setSummary(event.target.value)} required minLength={10} /></label>
            <label>সংবাদের মূল লেখা<textarea rows={9} value={body} onChange={(event) => setBody(event.target.value)} required /></label>
            <div className="cms-flags">
              <label><input type="checkbox" checked={featured} onChange={(event) => setFeatured(event.target.checked)} /> ফিচারড</label>
              <label><input type="checkbox" checked={breaking} onChange={(event) => setBreaking(event.target.checked)} /> ব্রেকিং</label>
            </div>
            {coverImage && <p>কভার ছবি: {coverImage}</p>}
            <div className="cms-actions">
              <button>{editingId ? "আপডেট সংরক্ষণ" : "খসড়া সংরক্ষণ"}</button>
              {editingId && <button type="button" className="secondary" onClick={resetEditor}>বাতিল</button>}
            </div>
          </form>

          <section id="articles" className="cms-list">
            <h2>সংবাদের তালিকা</h2>
            {items.map((article) => (
              <div className="cms-row" key={article.id}>
                <div><b>{article.headline_bn}</b><small>{article.slug} · {statusLabel[article.status] || article.status}{article.rejection_note ? ` · ${article.rejection_note}` : ""}</small></div>
                <div className="cms-actions">
                  <button type="button" className="secondary" onClick={() => startEdit(article)}>সম্পাদনা</button>
                  {["draft", "returned"].includes(article.status) && <button type="button" onClick={() => run(`/cms/articles/${article.id}/submit`, { method: "POST" }, "সম্পাদকের কাছে পাঠানো হয়েছে")}>সম্পাদকের কাছে পাঠান</button>}
                  {article.status === "submitted" && (
                    <>
                      <button type="button" onClick={() => run(`/cms/articles/${article.id}/review`, { method: "POST", headers: { "X-Editorial-Decision": "approve" } }, "সংবাদ অনুমোদিত হয়েছে")}>অনুমোদন</button>
                      <button type="button" className="secondary" onClick={() => run(`/cms/articles/${article.id}/review`, { method: "POST", headers: { "X-Editorial-Decision": "return" } }, "সংশোধনের জন্য ফেরত গেছে")}>সংশোধনে ফেরত</button>
                      <button type="button" className="danger" onClick={() => run(`/cms/articles/${article.id}/review`, { method: "POST", headers: { "X-Editorial-Decision": "reject" } }, "সংবাদ বাতিল হয়েছে")}>বাতিল</button>
                    </>
                  )}
                  {article.status === "approved" && (
                    <>
                      <button type="button" onClick={() => run(`/cms/articles/${article.id}/publish`, { method: "POST" }, "সংবাদ প্রকাশিত হয়েছে")}>এখনই প্রকাশ</button>
                      <button type="button" className="secondary" onClick={() => {
                        const local = prompt("প্রকাশের তারিখ ও সময় দিন (ISO 8601 timezone সহ), যেমন 2026-12-01T09:00:00+06:00");
                        if (local) run(`/cms/articles/${article.id}/schedule?scheduled_at=${encodeURIComponent(local)}`, { method: "POST" }, "প্রকাশের সময় নির্ধারণ হয়েছে");
                      }}>সময় নির্ধারণ</button>
                    </>
                  )}
                  {["published", "scheduled", "approved", "rejected"].includes(article.status) && <button type="button" className="secondary" onClick={() => { if (confirm("এই সংবাদ আর্কাইভ / অপ্রকাশিত করতে চান?")) run(`/cms/articles/${article.id}/archive`, { method: "POST" }, "সংবাদ আর্কাইভ হয়েছে"); }}>আর্কাইভ</button>}
                  {["draft", "returned", "rejected", "archived"].includes(article.status) && <button type="button" className="danger" onClick={() => { if (confirm("এই সংবাদ স্থায়ীভাবে মুছে ফেলতে চান?")) run(`/cms/articles/${article.id}/delete`, { method: "POST" }, "সংবাদ মুছে ফেলা হয়েছে"); }}>মুছুন</button>}
                </div>
              </div>
            ))}
          </section>

          <FlagSection id="featured" title="ফিচারড সংবাদ" help="হোমপেজ স্লাইডারে সর্বোচ্চ ৫টি ফিচারড সংবাদ দেখানো হয়।" empty="এখন কোনো ফিচারড সংবাদ নেই।" items={featuredItems} candidates={flagCandidates.filter((article) => !article.is_featured)} onEdit={startEdit} onToggle={(id, value) => run(`/cms/articles/${id}/update`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ is_featured: value }) }, value ? "ফিচারড তালিকায় যোগ হয়েছে" : "ফিচারড থেকে সরানো হয়েছে")} addLabel="ফিচারড করুন" removeLabel="ফিচারড সরান" />
          <FlagSection id="breaking" title="ব্রেকিং নিউজ" help="ব্রেকিং চিহ্নিত সংবাদ টিকারে অগ্রাধিকার পায়।" empty="এখন কোনো ব্রেকিং নিউজ নেই।" items={breakingItems} candidates={flagCandidates.filter((article) => !article.is_breaking)} onEdit={startEdit} onToggle={(id, value) => run(`/cms/articles/${id}/update`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ is_breaking: value }) }, value ? "ব্রেকিং নিউজে যোগ হয়েছে" : "ব্রেকিং নিউজ থেকে সরানো হয়েছে")} addLabel="ব্রেকিং করুন" removeLabel="ব্রেকিং সরান" />

          <section id="media" className="cms-list">
            <h2>মিডিয়া লাইব্রেরি</h2>
            <MediaManager token={token} onSelect={(path) => { setCoverImage(path); setNotice("কভার ছবি নির্বাচিত হয়েছে"); }} />
          </section>

          {canManageCategories && (
            <section className="cms-list">
              <h2>বিভাগ</h2>
              <form className="user-create" onSubmit={async (event) => {
                event.preventDefault();
                try {
                  await api("/categories", token, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name_bn: categoryName, slug: categorySlug, display_order: categories.length + 1 }) });
                  setCategoryName("");
                  setCategorySlug("");
                  await load();
                  setNotice("বিভাগ তৈরি হয়েছে");
                } catch (error) {
                  setNotice(error instanceof Error ? error.message : "বিভাগ তৈরি ব্যর্থ");
                }
              }}>
                <input placeholder="বিভাগের নাম" value={categoryName} onChange={(event) => setCategoryName(event.target.value)} required />
                <input placeholder="slug" pattern="[a-z0-9]+(-[a-z0-9]+)*" value={categorySlug} onChange={(event) => setCategorySlug(event.target.value)} required />
                <button>বিভাগ যোগ</button>
              </form>
            </section>
          )}

          {canManageUsers && (
            <section className="cms-list">
              <h2>ব্যবহারকারী ব্যবস্থাপনা</h2>
              <form className="user-create" onSubmit={async (event) => {
                event.preventDefault();
                try {
                  await api("/cms/users", token, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ full_name: newUserName, email: newUserEmail, password: newUserPassword, role: newUserRole }) });
                  setNewUserName("");
                  setNewUserEmail("");
                  setNewUserPassword("");
                  await load();
                  setNotice("ব্যবহারকারী তৈরি হয়েছে");
                } catch (error) {
                  setNotice(error instanceof Error ? error.message : "ব্যবহারকারী তৈরি ব্যর্থ");
                }
              }}>
                <input placeholder="পূর্ণ নাম" value={newUserName} onChange={(event) => setNewUserName(event.target.value)} required />
                <input type="email" placeholder="ইমেইল" value={newUserEmail} onChange={(event) => setNewUserEmail(event.target.value)} required />
                <input type="password" minLength={12} placeholder="কমপক্ষে ১২ অক্ষরের পাসওয়ার্ড" value={newUserPassword} onChange={(event) => setNewUserPassword(event.target.value)} required />
                <select value={newUserRole} onChange={(event) => setNewUserRole(event.target.value)}>
                  <option value="reporter">Reporter</option>
                  <option value="journalist">Journalist</option>
                  <option value="photojournalist">Photojournalist</option>
                  <option value="editor">Editor</option>
                  <option value="chief_editor">Chief editor</option>
                </select>
                <button>ব্যবহারকারী তৈরি</button>
              </form>
              {users.map((item) => (
                <div className="cms-row" key={item.id}>
                  <div><b>{item.full_name}</b><small>{item.email} · {item.role} · {item.is_active ? "সক্রিয়" : "নিষ্ক্রিয়"}</small></div>
                  <button className="secondary" onClick={() => run(`/cms/users/${item.id}/update`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ is_active: !item.is_active }) }, "ব্যবহারকারী আপডেট হয়েছে")}>{item.is_active ? "নিষ্ক্রিয় করুন" : "সক্রিয় করুন"}</button>
                </div>
              ))}
            </section>
          )}
          {notice && <p className="cms-notice">{notice}</p>}
        </section>
      </div>
    </main>
  );
}

function FlagSection({ id, title, help, empty, items, candidates, onEdit, onToggle, addLabel, removeLabel }: {
  id: string;
  title: string;
  help: string;
  empty: string;
  items: NewsArticle[];
  candidates: NewsArticle[];
  onEdit: (article: NewsArticle) => void;
  onToggle: (id: number, value: boolean) => void;
  addLabel: string;
  removeLabel: string;
}) {
  return (
    <section id={id} className="cms-list">
      <h2>{title}</h2>
      <p className="cms-help">{help}</p>
      {items.length === 0 && <p className="cms-empty">{empty}</p>}
      {items.map((article) => (
        <div className="cms-row" key={`${id}-${article.id}`}>
          <div><b>{article.headline_bn}</b><small>{article.slug} · {statusLabel[article.status] || article.status}</small></div>
          <div className="cms-actions">
            <button type="button" className="secondary" onClick={() => onEdit(article)}>সম্পাদনা</button>
            <button type="button" className="danger" onClick={() => onToggle(article.id, false)}>{removeLabel}</button>
          </div>
        </div>
      ))}
      <h3 className="cms-subhead">{addLabel}</h3>
      {candidates.map((article) => (
        <div className="cms-row" key={`${id}-add-${article.id}`}>
          <div><b>{article.headline_bn}</b><small>{article.slug} · {statusLabel[article.status] || article.status}</small></div>
          <div className="cms-actions"><button type="button" onClick={() => onToggle(article.id, true)}>{addLabel}</button></div>
        </div>
      ))}
    </section>
  );
}

function MediaManager({ token, onSelect }: { token: string; onSelect: (path: string) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState("");
  const [message, setMessage] = useState("");
  const [assets, setAssets] = useState<MediaItem[]>([]);

  async function refresh() {
    const response = await fetch(`${API_BASE}/media`, { headers: { Authorization: `Bearer ${token}` } });
    if (response.ok) setAssets(await response.json());
  }

  useEffect(() => { refresh(); }, [token]);

  async function upload(event: FormEvent) {
    event.preventDefault();
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    form.append("alt_text_bn", alt);
    const response = await fetch(`${API_BASE}/media/upload`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: form });
    const data = await response.json();
    setMessage(response.ok ? `আপলোড হয়েছে: ${data.url}` : data.detail || "আপলোড ব্যর্থ");
    if (response.ok) {
      setFile(null);
      await refresh();
    }
  }

  return (
    <form onSubmit={upload} className="media-form">
      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setFile(event.target.files?.[0] || null)} />
      <input placeholder="ছবির বিকল্প লেখা" value={alt} onChange={(event) => setAlt(event.target.value)} />
      <button disabled={!file}>ছবি আপলোড</button>
      {message && <small>{message}</small>}
      <div className="media-grid">
        {assets.map((item) => (
          <div key={item.id}>
            <img src={assetUrl(item.url)} alt={item.alt_text_bn || item.filename} />
            <small>{item.filename}</small>
            <button type="button" onClick={() => onSelect(item.url)}>কভার হিসেবে নিন</button>
          </div>
        ))}
      </div>
    </form>
  );
}

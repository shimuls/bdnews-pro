'use client';
import {useEffect,useState} from "react";
import Link from "next/link";
import {API_BASE,NewsArticle} from "../../lib/api";

type User={id:number;full_name:string;email:string;role:string;is_active:boolean};

export default function CMS(){
 const [token,setToken]=useState("");
 const [user,setUser]=useState<User|null>(null);
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const [items,setItems]=useState<NewsArticle[]>([]);
 const [editingId,setEditingId]=useState<number|null>(null);
 const [title,setTitle]=useState("");
 const [slug,setSlug]=useState("");
 const [summary,setSummary]=useState("");
 const [body,setBody]=useState("");
 const [coverImage,setCoverImage]=useState("");
 const [featured,setFeatured]=useState(false);
 const [breaking,setBreaking]=useState(false);
 const [notice,setNotice]=useState("");
 const [busy,setBusy]=useState(false);
 const [users,setUsers]=useState<User[]>([]);
 const [newUserName,setNewUserName]=useState("");
 const [newUserEmail,setNewUserEmail]=useState("");
 const [newUserPassword,setNewUserPassword]=useState("");
 const [newUserRole,setNewUserRole]=useState("reporter");

 async function api(path:string,init:RequestInit={}){
  const r=await fetch(API_BASE+path,{...init,headers:{...(init.headers||{}),Authorization:`Bearer ${token}`}});
  if(r.status===204) return null;
  const data=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(typeof data.detail==="string"?data.detail:"অনুরোধটি সম্পন্ন হয়নি");
  return data;
 }

 async function load(t=token){
  const r=await fetch(API_BASE+"/cms/articles",{headers:{Authorization:`Bearer ${t}`}});
  if(!r.ok) throw new Error("নিউজরুম ডেটা লোড করা যায়নি");
  setItems(await r.json());
  const ur=await fetch(API_BASE+"/cms/users",{headers:{Authorization:`Bearer ${t}`}});
  if(ur.ok) setUsers(await ur.json());
 }

 function resetEditor(){
  setEditingId(null); setTitle(""); setSlug(""); setSummary(""); setBody(""); setCoverImage(""); setFeatured(false); setBreaking(false);
 }

 function startEdit(a:NewsArticle){
  const content=typeof a.body_json?.content==="string"?a.body_json.content:"";
  const cover=typeof a.body_json?.cover_image==="string"?a.body_json.cover_image:"";
  setEditingId(a.id);
  setTitle(a.headline_bn);
  setSlug(a.slug);
  setSummary(a.summary_bn);
  setBody(content);
  setCoverImage(cover);
  setFeatured(!!a.is_featured);
  setBreaking(!!a.is_breaking);
  setNotice("সম্পাদনা মোড চালু");
  document.getElementById("editor")?.scrollIntoView({behavior:"smooth",block:"start"});
 }

 async function login(e:React.FormEvent){
  e.preventDefault(); setBusy(true);
  try{
   const r=await fetch(API_BASE+"/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
   const d=await r.json();
   if(!r.ok) throw new Error(d.detail||"লগইন ব্যর্থ");
   setToken(d.access_token);
   localStorage.setItem("bdnews_token",d.access_token);
   const me=await fetch(API_BASE+"/auth/me",{headers:{Authorization:`Bearer ${d.access_token}`}}).then(x=>x.json());
   setUser(me);
   await load(d.access_token);
   setNotice("নিউজরুমে স্বাগতম");
  }catch(err){setNotice(err instanceof Error?err.message:"লগইন ব্যর্থ")}
  finally{setBusy(false)}
 }

 useEffect(()=>{
  const t=localStorage.getItem("bdnews_token");
  if(!t) return;
  setToken(t);
  fetch(API_BASE+"/auth/me",{headers:{Authorization:`Bearer ${t}`}})
   .then(r=>r.ok?r.json():null)
   .then(async u=>{
    if(!u){localStorage.removeItem("bdnews_token"); return}
    setUser(u);
    try{await load(t)}catch(err){setNotice(err instanceof Error?err.message:"ত্রুটি")}
   });
 },[]);

 async function saveArticle(e:React.FormEvent){
  e.preventDefault();
  const payload={
   headline_bn:title,
   slug,
   summary_bn:summary,
   body_json:{content:body,cover_image:coverImage||null},
   is_featured:featured,
   is_breaking:breaking,
  };
  try{
   if(editingId){
    await api(`/cms/articles/${editingId}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    setNotice("সংবাদ আপডেট হয়েছে");
   }else{
    await api("/cms/articles",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    setNotice("খসড়া সংরক্ষণ হয়েছে");
   }
   resetEditor();
   await load();
  }catch(err){setNotice(err instanceof Error?err.message:"সংরক্ষণ ব্যর্থ")}
 }

 async function submit(id:number){
  try{await api(`/cms/articles/${id}/submit`,{method:"POST"}); await load(); setNotice("সম্পাদকের কাছে পাঠানো হয়েছে")}
  catch(err){setNotice(err instanceof Error?err.message:"জমা ব্যর্থ")}
 }
 async function review(id:number,decision:string){
  try{await api(`/cms/articles/${id}/review`,{method:"POST",headers:{"X-Editorial-Decision":decision}}); await load(); setNotice("সম্পাদকীয় সিদ্ধান্ত সংরক্ষণ হয়েছে")}
  catch(err){setNotice(err instanceof Error?err.message:"সিদ্ধান্ত ব্যর্থ")}
 }
 async function publish(id:number){
  try{await api(`/cms/articles/${id}/publish`,{method:"POST"}); await load(); setNotice("সংবাদ প্রকাশিত হয়েছে")}
  catch(err){setNotice(err instanceof Error?err.message:"প্রকাশ ব্যর্থ")}
 }
 async function schedule(id:number){
  const local=prompt("প্রকাশের তারিখ ও সময় দিন (ISO 8601 timezone সহ), যেমন 2026-12-01T09:00:00+06:00");
  if(!local) return;
  try{await api(`/cms/articles/${id}/schedule?scheduled_at=${encodeURIComponent(local)}`,{method:"POST"}); await load(); setNotice("প্রকাশের সময় নির্ধারণ হয়েছে")}
  catch(err){setNotice(err instanceof Error?err.message:"শিডিউল ব্যর্থ")}
 }
 async function archive(id:number){
  if(!confirm("এই সংবাদ আর্কাইভ / অপ্রকাশিত করতে চান?")) return;
  try{await api(`/cms/articles/${id}/archive`,{method:"POST"}); if(editingId===id) resetEditor(); await load(); setNotice("সংবাদ আর্কাইভ হয়েছে")}
  catch(err){setNotice(err instanceof Error?err.message:"আর্কাইভ ব্যর্থ")}
 }
 async function remove(id:number){
  if(!confirm("এই সংবাদ স্থায়ীভাবে মুছে ফেলতে চান? প্রকাশিত সংবাদ মুছা যাবে না।")) return;
  try{await api(`/cms/articles/${id}`,{method:"DELETE"}); if(editingId===id) resetEditor(); await load(); setNotice("সংবাদ মুছে ফেলা হয়েছে")}
  catch(err){setNotice(err instanceof Error?err.message:"মুছে ফেলা ব্যর্থ")}
 }
 async function setFlag(id:number,flag:"is_featured"|"is_breaking",value:boolean){
  try{
   await api(`/cms/articles/${id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({[flag]:value})});
   if(editingId===id){
    if(flag==="is_featured") setFeatured(value);
    if(flag==="is_breaking") setBreaking(value);
   }
   await load();
   setNotice(flag==="is_featured"?(value?"ফিচারড তালিকায় যোগ হয়েছে":"ফিচারড থেকে সরানো হয়েছে"):(value?"ব্রেকিং নিউজে যোগ হয়েছে":"ব্রেকিং নিউজ থেকে সরানো হয়েছে"));
  }catch(err){setNotice(err instanceof Error?err.message:"আপডেট ব্যর্থ")}
 }
 function logout(){localStorage.removeItem("bdnews_token"); setToken(""); setUser(null); setItems([]); resetEditor()}
 const featuredItems=items.filter(a=>a.is_featured);
 const breakingItems=items.filter(a=>a.is_breaking);
 const flagCandidates=items.filter(a=>["published","approved","scheduled","draft","submitted","returned"].includes(a.status));

 if(!user){
  return <main className="cms-shell"><form className="login-card" onSubmit={login}><Link href="/" className="cms-brand">bdnews.pro</Link><h1>নিউজরুম লগইন</h1><p>সম্পাদকীয় কনসোলে প্রবেশ করুন</p><label>ইমেইল<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>পাসওয়ার্ড<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button disabled={busy}>{busy?"অপেক্ষা করুন…":"লগইন"}</button>{notice&&<small>{notice}</small>}</form></main>;
 }

 return <main className="cms-shell">
  <header className="cms-header"><Link href="/" className="cms-brand">bdnews.pro <small>নিউজরুম</small></Link><span>{user.full_name} · {user.role}</span><button onClick={logout}>লগআউট</button></header>
  <div className="cms-layout">
   <aside className="cms-side">
    <b>কনটেন্ট ম্যানেজমেন্ট</b>
    <a href="#dashboard">ড্যাশবোর্ড</a>
    <a href="#editor">{editingId?"সংবাদ সম্পাদনা":"নতুন সংবাদ"}</a>
    <a href="#articles">সংবাদের তালিকা</a>
    <a href="#featured">ফিচারড</a>
    <a href="#breaking">ব্রেকিং নিউজ</a>
    <a href="#media">মিডিয়া লাইব্রেরি</a>
   </aside>
   <section className="cms-main">
    <h1 id="dashboard">নিউজরুম ড্যাশবোর্ড</h1>
    <div className="cms-stats">
     <div><b>{items.length}</b><span>মোট সংবাদ</span></div>
     <div><b>{items.filter(a=>a.status==="submitted").length}</b><span>পর্যালোচনায়</span></div>
     <div><b>{items.filter(a=>a.status==="published").length}</b><span>প্রকাশিত</span></div>
     <div><b>{featuredItems.length}</b><span>ফিচারড</span></div>
     <div><b>{breakingItems.length}</b><span>ব্রেকিং</span></div>
    </div>

    <form id="editor" className="cms-editor" onSubmit={saveArticle}>
     <h2>{editingId?`সংবাদ সম্পাদনা #${editingId}`:"নতুন সংবাদ তৈরি"}</h2>
     <label>শিরোনাম<input value={title} onChange={e=>setTitle(e.target.value)} required minLength={5}/></label>
     <label>URL স্লাগ<input value={slug} onChange={e=>setSlug(e.target.value)} required/></label>
     <label>সংক্ষিপ্ত বিবরণ<textarea value={summary} onChange={e=>setSummary(e.target.value)} required minLength={10}/></label>
     <label>সংবাদের মূল লেখা<textarea rows={9} value={body} onChange={e=>setBody(e.target.value)} required/></label>
     <div className="cms-flags">
      <label><input type="checkbox" checked={featured} onChange={e=>setFeatured(e.target.checked)}/> ফিচারড</label>
      <label><input type="checkbox" checked={breaking} onChange={e=>setBreaking(e.target.checked)}/> ব্রেকিং</label>
     </div>
     {coverImage&&<p>কভার ছবি: {coverImage}</p>}
     <div className="cms-actions">
      <button>{editingId?"আপডেট সংরক্ষণ":"খসড়া সংরক্ষণ"}</button>
      {editingId&&<button type="button" className="secondary" onClick={resetEditor}>বাতিল</button>}
     </div>
    </form>

    <section id="articles" className="cms-list">
     <h2>সংবাদের তালিকা</h2>
     {items.map(a=>(
      <div className="cms-row" key={a.id}>
       <div><b>{a.headline_bn}</b><small>{a.slug} · {a.status}</small></div>
       <div className="cms-actions">
        <button type="button" className="secondary" onClick={()=>startEdit(a)}>সম্পাদনা</button>
        {["draft","returned"].includes(a.status)&&<button onClick={()=>submit(a.id)}>সম্পাদকের কাছে পাঠান</button>}
        {a.status==="submitted"&&<>
         <button onClick={()=>review(a.id,"approve")}>অনুমোদন</button>
         <button className="secondary" onClick={()=>review(a.id,"return")}>সংশোধনে ফেরত</button>
        </>}
        {a.status==="approved"&&<>
         <button onClick={()=>publish(a.id)}>এখনই প্রকাশ</button>
         <button className="secondary" onClick={()=>schedule(a.id)}>সময় নির্ধারণ</button>
        </>}
        {["published","scheduled","approved","rejected"].includes(a.status)&&<button className="secondary" onClick={()=>archive(a.id)}>আর্কাইভ</button>}
        {["draft","returned","rejected","archived"].includes(a.status)&&<button className="danger" onClick={()=>remove(a.id)}>মুছুন</button>}
       </div>
      </div>
     ))}
    </section>

    <section id="featured" className="cms-list">
     <h2>ফিচারড সংবাদ</h2>
     <p className="cms-help">হোমপেজ স্লাইডারে সর্বোচ্চ ৫টি ফিচারড সংবাদ দেখানো হয়। এখান থেকে চালু/বন্ধ করুন।</p>
     {featuredItems.length===0&&<p className="cms-empty">এখন কোনো ফিচারড সংবাদ নেই।</p>}
     {featuredItems.map(a=>(
      <div className="cms-row" key={`feat-${a.id}`}>
       <div><b>{a.headline_bn}</b><small>{a.slug} · {a.status} · ফিচারড</small></div>
       <div className="cms-actions">
        <button type="button" className="secondary" onClick={()=>startEdit(a)}>সম্পাদনা</button>
        <button type="button" className="danger" onClick={()=>setFlag(a.id,"is_featured",false)}>ফিচারড সরান</button>
       </div>
      </div>
     ))}
     <h3 className="cms-subhead">ফিচারড যোগ করুন</h3>
     {flagCandidates.filter(a=>!a.is_featured).map(a=>(
      <div className="cms-row" key={`feat-add-${a.id}`}>
       <div><b>{a.headline_bn}</b><small>{a.slug} · {a.status}</small></div>
       <div className="cms-actions">
        <button type="button" onClick={()=>setFlag(a.id,"is_featured",true)}>ফিচারড করুন</button>
       </div>
      </div>
     ))}
    </section>

    <section id="breaking" className="cms-list">
     <h2>ব্রেকিং নিউজ</h2>
     <p className="cms-help">ব্রেকিং চিহ্নিত সংবাদ টিকারে অগ্রাধিকার পায়। এখান থেকে চালু/বন্ধ করুন।</p>
     {breakingItems.length===0&&<p className="cms-empty">এখন কোনো ব্রেকিং নিউজ নেই।</p>}
     {breakingItems.map(a=>(
      <div className="cms-row" key={`brk-${a.id}`}>
       <div><b>{a.headline_bn}</b><small>{a.slug} · {a.status} · ব্রেকিং</small></div>
       <div className="cms-actions">
        <button type="button" className="secondary" onClick={()=>startEdit(a)}>সম্পাদনা</button>
        <button type="button" className="danger" onClick={()=>setFlag(a.id,"is_breaking",false)}>ব্রেকিং সরান</button>
       </div>
      </div>
     ))}
     <h3 className="cms-subhead">ব্রেকিং যোগ করুন</h3>
     {flagCandidates.filter(a=>!a.is_breaking).map(a=>(
      <div className="cms-row" key={`brk-add-${a.id}`}>
       <div><b>{a.headline_bn}</b><small>{a.slug} · {a.status}</small></div>
       <div className="cms-actions">
        <button type="button" onClick={()=>setFlag(a.id,"is_breaking",true)}>ব্রেকিং করুন</button>
       </div>
      </div>
     ))}
    </section>

    <section id="media" className="cms-list">
     <h2>মিডিয়া লাইব্রেরি</h2>
     <MediaManager token={token} onSelect={path=>{setCoverImage(path); setNotice("কভার ছবি নির্বাচিত হয়েছে")}}/>
    </section>

    {(user.role==="super_admin"||user.role==="admin")&&(
     <section className="cms-list">
      <h2>ব্যবহারকারী ব্যবস্থাপনা</h2>
      <form className="user-create" onSubmit={async e=>{
       e.preventDefault();
       try{
        await api("/cms/users",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({full_name:newUserName,email:newUserEmail,password:newUserPassword,role:newUserRole})});
        setNewUserName(""); setNewUserEmail(""); setNewUserPassword("");
        await load(); setNotice("ব্যবহারকারী তৈরি হয়েছে");
       }catch(err){setNotice(err instanceof Error?err.message:"ব্যবহারকারী তৈরি ব্যর্থ")}
      }}>
       <input placeholder="পূর্ণ নাম" value={newUserName} onChange={e=>setNewUserName(e.target.value)} required/>
       <input type="email" placeholder="ইমেইল" value={newUserEmail} onChange={e=>setNewUserEmail(e.target.value)} required/>
       <input type="password" minLength={12} placeholder="কমপক্ষে ১২ অক্ষরের পাসওয়ার্ড" value={newUserPassword} onChange={e=>setNewUserPassword(e.target.value)} required/>
       <select value={newUserRole} onChange={e=>setNewUserRole(e.target.value)}>
        <option value="reporter">Reporter</option>
        <option value="journalist">Journalist</option>
        <option value="photojournalist">Photojournalist</option>
        <option value="editor">Editor</option>
       </select>
       <button>ব্যবহারকারী তৈরি</button>
      </form>
      {users.map(x=>(
       <div className="cms-row" key={x.id}>
        <div><b>{x.full_name}</b><small>{x.email} · {x.role} · {x.is_active?"সক্রিয়":"নিষ্ক্রিয়"}</small></div>
        <button className="secondary" onClick={async()=>{
         try{await api(`/cms/users/${x.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({is_active:!x.is_active})}); await load()}
         catch(err){setNotice(err instanceof Error?err.message:"আপডেট ব্যর্থ")}
        }}>{x.is_active?"নিষ্ক্রিয় করুন":"সক্রিয় করুন"}</button>
       </div>
      ))}
     </section>
    )}
    {notice&&<p className="cms-notice">{notice}</p>}
   </section>
  </div>
 </main>;
}

function MediaManager({token,onSelect}:{token:string;onSelect:(path:string)=>void}){
 const [file,setFile]=useState<File|null>(null);
 const [alt,setAlt]=useState("");
 const [message,setMessage]=useState("");
 const [assets,setAssets]=useState<Array<{id:number;filename:string;url:string;alt_text_bn:string|null}>>([]);
 async function refresh(){
  const r=await fetch(API_BASE+"/media",{headers:{Authorization:`Bearer ${token}`}});
  if(r.ok) setAssets(await r.json());
 }
 useEffect(()=>{refresh()},[token]);
 async function upload(e:React.FormEvent){
  e.preventDefault();
  if(!file) return;
  const fd=new FormData();
  fd.append("file",file);
  fd.append("alt_text_bn",alt);
  const r=await fetch(API_BASE+"/media/upload",{method:"POST",headers:{Authorization:`Bearer ${token}`},body:fd});
  const d=await r.json();
  setMessage(r.ok?`আপলোড হয়েছে: ${d.url}`:d.detail||"আপলোড ব্যর্থ");
  if(r.ok){setFile(null); await refresh()}
 }
 const origin=(process.env.NEXT_PUBLIC_API_URL||"http://localhost:8000/api/v1").replace("/api/v1","");
 return <form onSubmit={upload} className="media-form">
  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setFile(e.target.files?.[0]||null)} required/>
  <input placeholder="ছবির বিকল্প লেখা" value={alt} onChange={e=>setAlt(e.target.value)}/>
  <button>ছবি আপলোড</button>
  {message&&<small>{message}</small>}
  <div className="media-grid">{assets.map(a=><div key={a.id}><img src={origin+a.url} alt={a.alt_text_bn||a.filename}/><small>{a.filename}</small><button type="button" onClick={()=>onSelect(a.url)}>কভার হিসেবে নিন</button></div>)}</div>
 </form>;
}

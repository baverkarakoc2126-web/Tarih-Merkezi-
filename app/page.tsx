 "use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Post = { id: string; title: string; category: string; summary: string | null; content: string; video_url: string | null; created_at: string };

const categories = ["Tümü", "Antik Çağ", "Orta Çağ", "Osmanlı", "Modern Tarih", "Genel Tarih"];

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [category, setCategory] = useState("Tümü");
  const [loading, setLoading] = useState(true);
  const [admin, setAdmin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState("Antik Çağ");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [video, setVideo] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const client = supabase();
  async function loadPosts() {
    const { data, error } = await client.from("posts").select("*").order("created_at", { ascending: false });
    if (error) setMessage("Yazılar yüklenemedi: " + error.message);
    else setPosts((data || []) as Post[]);
    setLoading(false);
  }
  useEffect(() => {
    loadPosts();
    client.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      setAdmin(!!user && user.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function signIn(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) setMessage("Giriş başarısız: " + error.message);
    else {
      const allowed = data.user.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL;
      if (!allowed) { await client.auth.signOut(); setMessage("Bu hesap yönetici olarak yetkilendirilmemiş."); }
      else { setAdmin(true); setLoginOpen(false); setMessage("Yönetici girişi başarılı."); }
    }
    setBusy(false);
  }

  async function publish(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      let video_url: string | null = null;
      if (video) {
        const safeName = `${crypto.randomUUID()}-${video.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
        const { error: uploadError } = await client.storage.from("videos").upload(safeName, video, { upsert: false, contentType: video.type });
        if (uploadError) throw uploadError;
        const { data } = client.storage.from("videos").getPublicUrl(safeName);
        video_url = data.publicUrl;
      }
      const { error } = await client.from("posts").insert({ title, category: kind, summary, content, video_url });
      if (error) throw error;
      setTitle(""); setSummary(""); setContent(""); setVideo(null);
      const input = document.getElementById("video-file") as HTMLInputElement | null;
      if (input) input.value = "";
      setMessage("Yazı başarıyla yayınlandı."); await loadPosts();
    } catch (err) { setMessage(err instanceof Error ? err.message : "Yayınlama sırasında hata oluştu."); }
    setBusy(false);
  }

  async function signOut() { await client.auth.signOut(); setAdmin(false); setMessage("Oturum kapatıldı."); }

  const visible = category === "Tümü" ? posts : posts.filter(p => p.category === category);
  return <main>
    <header className="topbar"><a className="brand" href="#"><span className="brandIcon">⌛</span> TARİH MERKEZİ</a><nav><a href="#yazilar">Yazılar</a><a href="#hakkinda">Hakkında</a></nav><button className="smallButton" onClick={() => setLoginOpen(!loginOpen)}>{admin ? "Yönetici paneli" : "Yönetici girişi"}</button></header>
    {loginOpen && !admin && <form className="login" onSubmit={signIn}><h3>Yönetici girişi</h3><input type="email" placeholder="E-posta" value={email} onChange={e=>setEmail(e.target.value)} required/><input type="password" placeholder="Şifre" value={password} onChange={e=>setPassword(e.target.value)} required/><button className="gold" disabled={busy}>{busy ? "Giriş yapılıyor..." : "Giriş yap"}</button></form>}
    <section className="hero" id="hakkinda"><div className="heroText"><div className="eyebrow">GEÇMİŞİ KEŞFET · BUGÜNÜ ANLA</div><h1>Tarihin izinde<br/>yeni bir yolculuk.</h1><p>Uygarlıkların yükselişinden önemli dönüm noktalarına, geçmişin hikâyelerini keşfet. Tarih meraklıları için yazılar ve videolar.</p><a className="gold linkButton" href="#yazilar">Yazıları keşfet ↓</a></div><div className="heroSymbol">Ω</div></section>
    <section className="content" id="yazilar"><div className="sectionTitle"><div><div className="eyebrow darkEyebrow">ARŞİVDEN SEÇKİLER</div><h2>Son yazılar</h2><p>Tarih sayfalarında küçük bir gezintiye çık.</p></div><span>{posts.length} içerik</span></div>
      <div className="filters">{categories.map(c=><button key={c} className={category===c?"chip active":"chip"} onClick={()=>setCategory(c)}>{c}</button>)}</div>
      {loading ? <p className="notice">Yazılar yükleniyor…</p> : visible.length===0 ? <p className="notice">Henüz bu kategoride yazı yok.</p> : <div className="grid">{visible.map(p=><article className="card" key={p.id}><div className="cover">{p.video_url ? <video src={p.video_url} controls preload="metadata"/> : "⌛"}</div><div className="cardBody"><span className="tag">{p.category}</span><h3>{p.title}</h3><p>{p.summary || p.content.slice(0,160)}</p><small>{new Date(p.created_at).toLocaleDateString("tr-TR")}</small></div></article>)}</div>}
    </section>
    {admin && <section className="admin"><div className="adminHead"><div><div className="eyebrow darkEyebrow">YAYIN STÜDYOSU</div><h2>Yönetici paneli</h2><p>Yeni yazı veya video yayınla.</p></div><button className="outline" onClick={signOut}>Çıkış yap</button></div>
      <form onSubmit={publish} className="publishForm"><label>Yazı başlığı *<input value={title} onChange={e=>setTitle(e.target.value)} required maxLength={120}/></label><label>Kategori<select value={kind} onChange={e=>setKind(e.target.value)}>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select></label><label className="full">Kısa açıklama<input value={summary} onChange={e=>setSummary(e.target.value)} maxLength={220}/></label><label className="full">Yazı içeriği *<textarea value={content} onChange={e=>setContent(e.target.value)} required rows={7}/></label><label className="full">Video dosyası (isteğe bağlı)<input id="video-file" type="file" accept="video/*" onChange={e=>setVideo(e.target.files?.[0] || null)}/><small>Video boyutu Supabase Storage planınızın limitleriyle sınırlıdır.</small></label><button className="gold" disabled={busy}>{busy?"Yayınlanıyor…":"Yazıyı yayınla"}</button></form>
    </section>}
    {message && <div className="toast" role="status">{message}</div>}
    <footer><strong>TARİH MERKEZİ</strong><br/>Geçmişin hikâyeleri, geleceğe ışık tutar.</footer>
  </main>;
}
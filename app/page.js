"use client";
import { useEffect, useState } from "react";

// Isi dengan link embed video tutorial, contoh: "https://www.youtube.com/embed/XXXXXXXX"
const TUTORIAL_VIDEO = "";

const sha = async (s) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))]
    .map((b) => b.toString(16).padStart(2, "0")).join("");

export default function App() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("home");
  const [token, setToken] = useState("");
  const [menu, setMenu] = useState(false);
  const [tuto, setTuto] = useState(false);

  useEffect(() => {
    setUser(localStorage.getItem("session"));
    setToken(localStorage.getItem("vtoken") || "");
    setReady(true);
  }, []);

  const saveToken = (v) => { setToken(v); localStorage.setItem("vtoken", v); };
  const logout = () => { localStorage.removeItem("session"); setUser(null); setTab("home"); };

  if (!ready) return null;
  if (!user) return <Login onLogin={setUser} />;

  return (
    <div className="wrap">
      <div className="top">
        <div><p className="label">Halo, {user}</p><h1>Deployer</h1></div>
        <button className="ham" onClick={() => setMenu(true)} aria-label="Menu"><i /><i /></button>
      </div>

      {tab === "home" && <Home token={token} openTuto={() => setTuto(true)} goDeploy={() => setTab("deploys")} />}
      {tab === "deploys" && <Deploys token={token} />}
      {tab === "profile" && <Profile user={user} logout={logout} />}

      <nav className="nav" style={{ "--i": ["home", "deploys", "profile"].indexOf(tab) }}>
        <span className="ind" />
        {[["home", "Beranda"], ["deploys", "Cek Deploy"], ["profile", "Profil"]].map(([k, l]) => (
          <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>
        ))}
      </nav>

      {menu && (
        <>
          <div className="overlay" onClick={() => setMenu(false)} style={{ placeItems: "start" }} />
          <aside className="drawer">
            <h2>Vercel API Key</h2>
            <p>Token disimpan hanya di browser kamu.</p>
            <input type="password" placeholder="Tempel API key di sini" value={token} onChange={(e) => saveToken(e.target.value)} />
            <button className="btn full" onClick={() => setMenu(false)}>Simpan</button>
          </aside>
        </>
      )}

      {tuto && (
        <div className="overlay" onClick={() => setTuto(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Cara mendapatkan API key Vercel</h2>
            {TUTORIAL_VIDEO && <iframe src={TUTORIAL_VIDEO} allowFullScreen />}
            <ol>
              <li>Login ke vercel.com, klik foto profil lalu <b>Settings</b>.</li>
              <li>Buka menu <b>Tokens</b> di sidebar.</li>
              <li>Isi nama token, pilih <b>Scope</b> akun kamu, atur masa berlaku.</li>
              <li>Klik <b>Create</b>, lalu salin token (hanya tampil sekali).</li>
              <li>Di website ini, tekan tombol <b>menu</b> di kanan atas.</li>
              <li>Tempel token di kolom API Key lalu tekan <b>Simpan</b>.</li>
            </ol>
            <button className="btn full" style={{ marginTop: 14 }} onClick={() => setTuto(false)}>Mengerti</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Login({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [u, setU] = useState(""); const [p, setP] = useState(""); const [err, setErr] = useState("");
  const submit = async () => {
    setErr("");
    if (!u.trim() || p.length < 4) return setErr("Username wajib, password minimal 4 karakter");
    const accounts = JSON.parse(localStorage.getItem("accounts") || "{}");
    const h = await sha(p);
    if (mode === "register") {
      if (accounts[u]) return setErr("Username sudah dipakai");
      accounts[u] = h; localStorage.setItem("accounts", JSON.stringify(accounts));
    } else if (accounts[u] !== h) return setErr("Username atau password salah");
    localStorage.setItem("session", u); onLogin(u);
  };
  return (
    <div className="wrap view" style={{ display: "grid", minHeight: "100vh", alignContent: "center" }}>
      <div className="card" style={{ maxWidth: 400, margin: "0 auto", width: "100%", background: "transparent", border: 0, backdropFilter: "none" }}>
        <p className="label">Deployer</p>
        <h1 style={{ fontSize: 64, margin: "8px 0 10px" }}>{mode === "login" ? "Masuk" : "Daftar"}</h1>
        <p>Deploy website ke Vercel dengan mudah.</p>
        <div className="rule" />
        <input type="text" placeholder="Username" value={u} onChange={(e) => setU(e.target.value)} />
        <input type="password" placeholder="Password" value={p} onChange={(e) => setP(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} />
        {err && <p style={{ color: "#fff", marginBottom: 10 }}>{err}</p>}
        <button className="btn full" onClick={submit}>{mode === "login" ? "Masuk" : "Buat akun"}</button>
        <p style={{ marginTop: 14, textAlign: "center", cursor: "pointer" }} onClick={() => setMode(mode === "login" ? "register" : "login")}>
          {mode === "login" ? "Belum punya akun? Daftar" : "Sudah punya akun? Masuk"}
        </p>
      </div>
    </div>
  );
}

function Home({ token, openTuto, goDeploy }) {
  const [file, setFile] = useState(null); const [name, setName] = useState("");
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(null);
  const deploy = async () => {
    if (!token) return setMsg({ e: "Isi API key dulu lewat tombol menu" });
    if (!file || !name.trim()) return setMsg({ e: "Pilih file ZIP dan isi nama project" });
    setBusy(true); setMsg(null);
    const fd = new FormData(); fd.append("file", file); fd.append("name", name);
    try {
      const h = { "x-vercel-token": token };
      const r = await fetch("/api/deploy", { method: "POST", headers: h, body: fd });
      const d = await r.json();
      if (!r.ok) setMsg({ e: d.error });
      else {
        setMsg({ w: "Membangun project..." });
        for (let i = 0; i < 60; i++) {
          await new Promise((x) => setTimeout(x, 2000));
          const st = await (await fetch(`/api/deploy?id=${d.id}`, { headers: h })).json();
          if (st.state === "READY") { setMsg({ ok: st.url }); break; }
          if (st.state === "ERROR" || st.state === "CANCELED") { setMsg({ e: st.error || "Build gagal di Vercel" }); break; }
        }
      }
    } catch { setMsg({ e: "Gagal terhubung ke server" }); }
    setBusy(false);
  };
  return (
    <div className="view">
      <div className="card">
        <div className="row between"><h2>Deploy baru</h2><button className="btn ghost" onClick={openTuto}>Tutorial</button></div>
        <label className="drop">
          <input type="file" accept=".zip" hidden onChange={(e) => setFile(e.target.files[0])} />
          {file ? `${file.name}` : "Pilih file ZIP website"}
        </label>
        <p className="label">Nama project / link hosting</p>
        <input type="text" placeholder="contoh: web-saya  →  web-saya.vercel.app" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn full" disabled={busy} onClick={deploy}>{busy ? "Mendeploy..." : "Deploy"}</button>
        {msg?.e && <p className="msg" style={{ color: "#fff" }}>{msg.e}</p>}
        {msg?.w && <p className="msg">{msg.w}</p>}
        {msg?.ok && <p className="msg">Berhasil! <a href={msg.ok} target="_blank">{msg.ok}</a> <a href="#" onClick={(e) => { e.preventDefault(); goDeploy(); }}>(lihat daftar)</a></p>}
      </div>
      <div className="card"><h2>Update project</h2><p>Untuk memperbarui, upload ZIP baru dengan nama project yang sama. Vercel akan membuat deployment baru di project tersebut.</p></div>
    </div>
  );
}

function Deploys({ token }) {
  const [list, setList] = useState(null); const [err, setErr] = useState("");
  const load = async () => {
    setErr("");
    if (!token) return setErr("Isi API key dulu lewat tombol menu");
    const r = await fetch("/api/projects", { headers: { "x-vercel-token": token } });
    const d = await r.json();
    r.ok ? setList(d) : setErr(d.error);
  };
  useEffect(() => { load(); }, [token]);
  const del = async (p) => {
    if (!confirm(`Hapus project ${p.name}? Tidak bisa dibatalkan.`)) return;
    await fetch("/api/projects", { method: "DELETE", headers: { "x-vercel-token": token, "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id }) });
    load();
  };
  return (
    <div className="view">
      <div className="row between" style={{ marginBottom: 14 }}><h2>Project kamu</h2><button className="btn ghost" onClick={load}>Muat ulang</button></div>
      {err && <p style={{ color: "#fff" }}>{err}</p>}
      {list?.length === 0 && <div className="card"><p>Belum ada project.</p></div>}
      {list?.map((p, i) => (
        <div key={p.id} className="card" style={{ animationDelay: `${i * 70}ms` }}>
          <div className="row between">
            <b>{p.name}</b><span className={`badge ${p.state}`}>{p.state}</span>
          </div>
          <p style={{ margin: "6px 0 12px" }}>{p.url ? <a href={p.url} target="_blank">{p.url}</a> : "Belum ada alamat"}</p>
          <button className="btn red" onClick={() => del(p)}>Hapus</button>
        </div>
      ))}
    </div>
  );
}

function Profile({ user, logout }) {
  return (
    <div className="view">
      <div className="card">
        <h2>Profil</h2>
        <p className="label">Username</p><h1 style={{ marginBottom: 18 }}>{user}</h1>
        <button className="btn red full" onClick={logout}>Logout</button>
      </div>
    </div>
  );
}

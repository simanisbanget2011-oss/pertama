const API = "https://api.vercel.com";
const auth = (req) => ({ Authorization: `Bearer ${req.headers.get("x-vercel-token") || ""}` });

export async function GET(req) {
  const res = await fetch(`${API}/v9/projects?limit=50`, { headers: auth(req), cache: "no-store" });
  const data = await res.json();
  if (!res.ok) return Response.json({ error: data?.error?.message || "Gagal memuat" }, { status: res.status });
  return Response.json(
    data.projects.map((p) => ({
      id: p.id, name: p.name, updatedAt: p.updatedAt,
      state: p.latestDeployments?.[0]?.readyState || "-",
      url: (() => { const h = p.targets?.production?.alias?.[0] || p.alias?.[0]?.domain || p.latestDeployments?.[0]?.url; return h ? `https://${h}` : null; })(),
    }))
  );
}

export async function DELETE(req) {
  const { id } = await req.json();
  const res = await fetch(`${API}/v9/projects/${encodeURIComponent(id)}`, { method: "DELETE", headers: auth(req) });
  if (!res.ok) return Response.json({ error: "Gagal menghapus" }, { status: res.status });
  return Response.json({ ok: true });
}

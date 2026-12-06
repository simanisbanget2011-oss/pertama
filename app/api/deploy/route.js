import JSZip from "jszip";
const API = "https://api.vercel.com";

export async function POST(req) {
  const token = req.headers.get("x-vercel-token");
  if (!token) return Response.json({ error: "API key belum diisi" }, { status: 401 });
  const form = await req.formData();
  const zipFile = form.get("file");
  const name = String(form.get("name") || "").toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 52);
  if (!zipFile || !name) return Response.json({ error: "File ZIP dan nama project wajib diisi" }, { status: 400 });

  const zip = await JSZip.loadAsync(await zipFile.arrayBuffer());
  const entries = Object.values(zip.files).filter((f) => !f.dir && !f.name.startsWith("__MACOSX"));
  // buang folder pembungkus jika semua file ada di dalam 1 folder
  const roots = new Set(entries.map((f) => f.name.split("/")[0]));
  const strip = roots.size === 1 && entries.every((f) => f.name.includes("/")) ? [...roots][0] + "/" : "";
  const files = [];
  for (const f of entries) {
    files.push({ file: f.name.replace(strip, ""), data: await f.async("base64"), encoding: "base64" });
  }
  if (!files.length) return Response.json({ error: "ZIP kosong" }, { status: 400 });

  // nama project sama = update project (deployment baru di project yang sama)
  const res = await fetch(`${API}/v13/deployments?skipAutoDetectionConfirmation=1`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ name, files, target: "production", projectSettings: { framework: null } }),
  });
  const data = await res.json();
  if (!res.ok) return Response.json({ error: data?.error?.message || "Deploy gagal" }, { status: res.status });
  return Response.json({ id: data.id, state: data.readyState });
}

export async function GET(req) {
  const token = req.headers.get("x-vercel-token");
  const id = new URL(req.url).searchParams.get("id");
  const res = await fetch(`${API}/v13/deployments/${id}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  const d = await res.json();
  if (!res.ok) return Response.json({ error: d?.error?.message || "Gagal cek status" }, { status: res.status });
  return Response.json({ state: d.readyState, url: `https://${d.alias?.[0] || d.url}`, error: d.errorMessage });
}

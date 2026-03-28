import { useEffect, useState } from "react";
import { apiFetch } from "../api/client";
import type { MaintenanceCategory, MaintenanceRequestOut, Urgency } from "@shared";

const categories: MaintenanceCategory[] = [
  "plumbing",
  "hvac",
  "electrical",
  "appliance",
  "lockout",
  "general_repair",
];
const urgencies: Urgency[] = ["routine", "soon", "urgent", "emergency"];

export function TenantRequests() {
  const [unitId, setUnitId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<MaintenanceCategory>("general_repair");
  const [urgency, setUrgency] = useState<Urgency>("routine");
  const [list, setList] = useState<MaintenanceRequestOut[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const r = await apiFetch<MaintenanceRequestOut[]>("/api/v1/requests");
    setList(r);
  }

  useEffect(() => {
    void refresh().catch(() => setList([]));
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    setBusy(true);
    try {
      await apiFetch<MaintenanceRequestOut>("/api/v1/requests", {
        method: "POST",
        body: JSON.stringify({
          unit_id: unitId,
          title,
          description,
          category,
          urgency,
          photo_urls: [],
        }),
      });
      setMsg("Request submitted. Automation will notify your manager (when Celery is running).");
      setTitle("");
      setDescription("");
      await refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="font-display text-2xl font-bold text-ink-950">New maintenance request</h1>
        <p className="mt-1 text-sm text-ink-600">
          Paste a unit UUID from seed data. Phase 3 will replace this with guided chat and uploads.
        </p>
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <div>
            <label className="text-sm font-medium text-ink-700">Unit ID</label>
            <input
              required
              value={unitId}
              onChange={(e) => setUnitId(e.target.value)}
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm outline-none ring-flow-500 focus:ring-2"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-ink-700">Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none ring-flow-500 focus:ring-2"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-ink-700">Description</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none ring-flow-500 focus:ring-2"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-ink-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MaintenanceCategory)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none ring-flow-500 focus:ring-2"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-ink-700">Urgency</label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as Urgency)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none ring-flow-500 focus:ring-2"
              >
                {urgencies.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {err && <p className="text-sm text-red-600">{err}</p>}
          {msg && <p className="text-sm text-flow-700">{msg}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-flow-500 py-2.5 font-semibold text-white hover:bg-flow-600 disabled:opacity-60"
          >
            {busy ? "Submitting…" : "Submit request"}
          </button>
        </form>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-display text-lg font-semibold text-ink-950">Your requests</h2>
        <ul className="mt-4 divide-y divide-slate-100">
          {list.map((r) => (
            <li key={r.id} className="py-3 text-sm">
              <p className="font-medium text-ink-900">{r.title}</p>
              <p className="text-xs text-ink-500">
                {r.category} · {r.urgency}
                {r.is_emergency ? " · emergency" : ""}
              </p>
            </li>
          ))}
          {list.length === 0 && <li className="py-8 text-center text-ink-500">No requests yet.</li>}
        </ul>
      </section>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import type { MaintenanceRequestOut, WorkOrderOut } from "@shared";

export function Dashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<MaintenanceRequestOut[]>([]);
  const [orders, setOrders] = useState<WorkOrderOut[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        if (user.role === "tenant") {
          const r = await apiFetch<MaintenanceRequestOut[]>("/api/v1/requests");
          if (!cancelled) setRequests(r);
        }
        if (user.role === "manager" || user.role === "admin") {
          const [r, w] = await Promise.all([
            apiFetch<MaintenanceRequestOut[]>("/api/v1/requests"),
            apiFetch<WorkOrderOut[]>("/api/v1/work-orders"),
          ]);
          if (!cancelled) {
            setRequests(r);
            setOrders(w);
          }
        }
        if (user.role === "vendor") {
          const w = await apiFetch<WorkOrderOut[]>("/api/v1/work-orders");
          if (!cancelled) setOrders(w);
        }
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : "Failed to load");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const emergencies = requests.filter((r) => r.is_emergency);
  const review = requests.filter((r) => r.needs_human_review);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-ink-950">Operations overview</h1>
        <p className="mt-1 text-ink-600">Live slice of maintenance intake and work orders.</p>
      </div>

      {err && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{err}</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Open requests" value={requests.length} hint="Visible to your role" />
        <Stat label="Emergencies" value={emergencies.length} hint="Flagged urgent + safety" accent="text-red-600" />
        <Stat label="Needs review" value={review.length} hint="AI confidence / policy" accent="text-amber-600" />
        {(user?.role === "manager" || user?.role === "admin" || user?.role === "vendor") && (
          <Stat label="Work orders" value={orders.length} hint="Across assigned scope" />
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink-950">Recent requests</h2>
            {user?.role === "tenant" && (
              <Link to="/app/requests" className="text-sm font-medium text-flow-600 hover:text-flow-600">
                New request →
              </Link>
            )}
          </div>
          <ul className="mt-4 divide-y divide-slate-100">
            {requests.slice(0, 6).map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span className="font-medium text-ink-900">{r.title}</span>
                <span className="flex flex-wrap gap-2">
                  {r.is_emergency && <Badge tone="red">Emergency</Badge>}
                  <Badge tone="slate">{r.category}</Badge>
                  <Badge tone="flow">{r.status}</Badge>
                </span>
              </li>
            ))}
            {requests.length === 0 && <li className="py-6 text-center text-ink-500">No requests yet.</li>}
          </ul>
        </section>

        {(user?.role === "manager" || user?.role === "admin" || user?.role === "vendor") && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-display text-lg font-semibold text-ink-950">Work orders</h2>
            <ul className="mt-4 divide-y divide-slate-100">
              {orders.slice(0, 6).map((o) => (
                <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <span className="font-mono text-xs text-ink-500">{o.id.slice(0, 8)}…</span>
                  <Badge tone="flow">{o.status}</Badge>
                </li>
              ))}
              {orders.length === 0 && <li className="py-6 text-center text-ink-500">No work orders yet.</li>}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: number;
  hint: string;
  accent?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-ink-500">{label}</p>
      <p className={`mt-1 font-display text-3xl font-bold ${accent ?? "text-ink-950"}`}>{value}</p>
      <p className="mt-1 text-xs text-ink-500">{hint}</p>
    </div>
  );
}

function Badge({ children, tone }: { children: string; tone: "slate" | "flow" | "red" | "amber" }) {
  const map = {
    slate: "bg-slate-100 text-ink-700",
    flow: "bg-teal-50 text-flow-700",
    red: "bg-red-50 text-red-700",
    amber: "bg-amber-50 text-amber-800",
  } as const;
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${map[tone]}`}>{children}</span>;
}

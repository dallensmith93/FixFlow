import { useEffect, useState } from "react";
import { apiFetch } from "../api/client";
import type { MaintenanceRequestOut, WorkOrderOut } from "@shared";

export function Operations() {
  const [requests, setRequests] = useState<MaintenanceRequestOut[]>([]);
  const [orders, setOrders] = useState<WorkOrderOut[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [r, w] = await Promise.all([
          apiFetch<MaintenanceRequestOut[]>("/api/v1/requests"),
          apiFetch<WorkOrderOut[]>("/api/v1/work-orders"),
        ]);
        if (!cancelled) {
          setRequests(r);
          setOrders(w);
        }
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : "Failed to load");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const pendingAssign = orders.filter((o) => o.status === "open" || o.vendor_id === null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink-950">Manager operations</h1>
        <p className="text-sm text-ink-600">Queue health, assignments, and escalation flags.</p>
      </div>
      {err && <p className="text-sm text-red-600">{err}</p>}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-ink-500">All requests</p>
          <p className="mt-1 font-display text-2xl font-bold">{requests.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-ink-500">Emergencies</p>
          <p className="mt-1 font-display text-2xl font-bold text-red-600">
            {requests.filter((r) => r.is_emergency).length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-ink-500">Unassigned / open WO</p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-600">{pendingAssign.length}</p>
        </div>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-display text-lg font-semibold">Activity focus</h2>
        <p className="mt-2 text-sm text-ink-600">
          Phase 6 will add full timelines, vendor SLA, and drill-down. For now, cross-check the dashboard and
          notifications tabs.
        </p>
      </div>
    </div>
  );
}

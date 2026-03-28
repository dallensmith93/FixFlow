import { useEffect, useState } from "react";
import { apiFetch } from "../api/client";
import type { WorkOrderOut } from "@shared";

export function VendorJobs() {
  const [orders, setOrders] = useState<WorkOrderOut[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const w = await apiFetch<WorkOrderOut[]>("/api/v1/work-orders");
        if (!cancelled) setOrders(w);
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : "Failed");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-bold text-ink-950">Assigned jobs</h1>
      <p className="text-sm text-ink-600">Shows work orders linked to your vendor user.</p>
      {err && <p className="text-sm text-red-600">{err}</p>}
      <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm">
        {orders.map((o) => (
          <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
            <span className="font-mono text-xs text-ink-500">{o.id}</span>
            <span className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium capitalize text-flow-700">
              {o.status.replace("_", " ")}
            </span>
          </li>
        ))}
        {orders.length === 0 && (
          <li className="px-4 py-10 text-center text-ink-500">No jobs assigned to your vendor profile yet.</li>
        )}
      </ul>
    </div>
  );
}

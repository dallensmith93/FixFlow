import { useEffect, useState } from "react";
import { apiFetch } from "../api/client";

type Row = {
  id: string;
  channel: string;
  recipient: string;
  template_key: string;
  status: string;
  created_at: string;
};

export function Notifications() {
  const [rows, setRows] = useState<Row[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await apiFetch<Row[]>("/api/v1/notifications");
        if (!cancelled) setRows(r);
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
      <h1 className="font-display text-2xl font-bold text-ink-950">Notification outbox (mock)</h1>
      {err && <p className="text-sm text-red-600">{err}</p>}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-ink-500">
            <tr>
              <th className="px-4 py-3">Template</th>
              <th className="px-4 py-3">Channel</th>
              <th className="px-4 py-3">Recipient</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">When</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((n) => (
              <tr key={n.id}>
                <td className="px-4 py-3 font-medium text-ink-900">{n.template_key}</td>
                <td className="px-4 py-3">{n.channel}</td>
                <td className="px-4 py-3">{n.recipient}</td>
                <td className="px-4 py-3">{n.status}</td>
                <td className="px-4 py-3 text-ink-500">{new Date(n.created_at).toLocaleString()}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-ink-500">
                  No notifications yet. Submit a tenant request with Celery running to populate mocks.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

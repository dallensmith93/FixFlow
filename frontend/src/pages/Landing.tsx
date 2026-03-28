import { Link } from "react-router-dom";

export function Landing() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <p className="text-sm font-medium uppercase tracking-wide text-flow-600">AI maintenance coordinator</p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink-950 sm:text-5xl">
        FixFlow keeps every repair on rails.
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-700">
        Tenants report by text, form, or chat. FixFlow classifies issues, sets urgency, spots emergencies, opens work
        orders, routes vendors, and pings your team—automatically.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to="/login"
          className="rounded-xl bg-flow-500 px-5 py-3 font-semibold text-white shadow-sm hover:bg-flow-600"
        >
          Open console
        </Link>
        <a
          href="https://github.com"
          className="rounded-xl border border-slate-200 bg-white px-5 py-3 font-semibold text-ink-900 hover:bg-slate-50"
        >
          View docs
        </a>
      </div>
      <div className="mt-16 grid gap-6 sm:grid-cols-3">
        {[
          { t: "Intake", d: "Form + conversational chat gather photos, timing, and location." },
          { t: "Decide", d: "Urgency, emergencies, and vendor type with confidence + review rules." },
          { t: "Coordinate", d: "Assignments, schedules, and mocked email/SMS notifications." },
        ].map((x) => (
          <div key={x.t} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-display text-lg font-semibold text-ink-950">{x.t}</h3>
            <p className="mt-2 text-sm text-ink-700">{x.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

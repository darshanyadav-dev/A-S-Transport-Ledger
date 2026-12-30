import Link from "next/link";

import { DashboardShell } from "@/app/dashboard-shell";
import { getDashboardContext, formatMoney } from "@/lib/dashboard-context";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims.sub) {
    return <main className="min-h-screen bg-[#f5f7fb] px-5 py-12 text-slate-950"><div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-8 shadow-sm"><p className="text-xs font-bold tracking-[0.2em] text-blue-700">A&amp;S TRANSPORT</p><h1 className="mt-3 text-3xl font-bold">Transport ledger</h1><p className="mt-2 text-slate-600">Record each trip and prepare payment statements with confidence.</p><div className="mt-6 grid gap-3 sm:grid-cols-2"><Link className="rounded-xl bg-blue-700 px-4 py-3 text-center text-sm font-semibold text-white" href="/login">Sign in</Link><Link className="rounded-xl border border-slate-300 px-4 py-3 text-center text-sm font-semibold" href="/signup">Create owner account</Link></div></div></main>;
  }
  const { supabase: db, membership, organizationName, organizationId } = await getDashboardContext(supabase, true);
  const [{ count: tripCount }, { count: openCount }, { count: vehicleCount }, { data: trips }, { data: statements }] = await Promise.all([
    db.from("trips").select("id", { count: "exact", head: true }).eq("organization_id", organizationId),
    db.from("trips").select("id", { count: "exact", head: true }).eq("organization_id", organizationId).is("payment_statement_id", null),
    db.from("vehicles").select("id", { count: "exact", head: true }).eq("organization_id", organizationId),
    db.from("trips").select("id, trip_date, lr_number, route, amount, balance, vehicles(vehicle_number)").eq("organization_id", organizationId).order("trip_date", { ascending: false }).limit(5),
    db.from("payment_statements").select("id, payment_date, payment_reference, trips(balance)").eq("organization_id", organizationId).order("payment_date", { ascending: false }).limit(3),
  ]);
  const paidTotal = (statements ?? []).reduce((sum, statement) => sum + (statement.trips ?? []).reduce((tripSum, trip) => tripSum + Number(trip.balance ?? 0), 0), 0);

  return <DashboardShell organizationName={organizationName} role={membership.role} currentPath="/">
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Ledger summary">
      {[{ label: "All trips", value: tripCount ?? 0, hint: "Recorded in your ledger" }, { label: "Awaiting payment", value: openCount ?? 0, hint: "Not assigned to a statement" }, { label: "Vehicles", value: vehicleCount ?? 0, hint: "Available for trip entry" }, { label: "Statement balance", value: formatMoney(paidTotal), hint: "Across recent statements" }].map((item) => <article key={item.label} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"><p className="text-sm font-medium text-slate-500">{item.label}</p><p className="mt-2 text-2xl font-bold tracking-tight">{item.value}</p><p className="mt-1 text-xs text-slate-500">{item.hint}</p></article>)}
    </section>
    <section className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
      <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7"><div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-blue-700">Activity</p><h2 className="mt-1 text-xl font-bold">Recent trips</h2></div><Link className="text-sm font-semibold text-blue-700 hover:text-blue-900" href="/trips">View all</Link></div>
        {trips?.length ? <ul className="mt-4 divide-y divide-slate-100">{trips.map((trip) => <li key={trip.id} className="flex justify-between gap-4 py-3 text-sm"><div className="min-w-0"><p className="font-semibold">{trip.lr_number} · {trip.vehicles[0]?.vehicle_number}</p><p className="mt-1 truncate text-slate-500">{trip.trip_date} · {trip.route}</p></div><p className="shrink-0 text-right font-semibold">{formatMoney(trip.balance)}<span className="block text-xs font-normal text-slate-500">balance</span></p></li>)}</ul> : <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">No trips yet. Add the first trip to start your ledger.</p>}
      </article>
      <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7"><p className="text-xs font-bold uppercase tracking-wider text-blue-700">Shortcuts</p><h2 className="mt-1 text-xl font-bold">What would you like to do?</h2><div className="mt-5 grid gap-3"><Link className="rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800" href="/trips">＋ Record a trip</Link><Link className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold hover:bg-slate-50" href="/payments">View or create payment statements</Link>{membership.role === "owner" || membership.role === "admin" ? <Link className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold hover:bg-slate-50" href="/setup">Manage vehicles and transporters</Link> : null}</div>
      </article>
    </section>
  </DashboardShell>;
}

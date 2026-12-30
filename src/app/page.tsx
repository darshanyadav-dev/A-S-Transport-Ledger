import Link from "next/link";
import { redirect } from "next/navigation";

import { signOut } from "@/app/auth-actions";
import { addTransporter, addVehicle, createPaymentStatement, createTrip, deleteTrip } from "@/app/ledger-actions";
import { createClient } from "@/lib/supabase/server";

function formatMoney(value: number | string | null) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value ?? 0));
}

export default async function Home() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();

  if (!claimsData?.claims.sub) {
    return (
      <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-950">
        <div className="mx-auto max-w-md space-y-8">
          <header className="space-y-3">
            <p className="text-xs font-semibold tracking-[0.2em] text-blue-700">
              A&amp;S TRANSPORT
            </p>
            <h1 className="text-4xl font-bold tracking-tight">Transport Ledger</h1>
            <p className="text-base leading-7 text-slate-600">
              Record each trip, then prepare payment statements with confidence.
            </p>
          </header>

          <section className="space-y-4" aria-label="Get started">
            <Link
              className="block rounded-2xl bg-blue-700 px-5 py-4 text-center text-sm font-semibold text-white transition hover:bg-blue-800"
              href="/login"
            >
              Sign in
            </Link>
            <Link
              className="block rounded-2xl border border-slate-300 bg-white px-5 py-4 text-center text-sm font-semibold text-slate-800 transition hover:border-slate-400"
              href="/signup"
            >
              Create the owner account
            </Link>
          </section>
        </div>
      </main>
    );
  }

  const { data: membership } = await supabase
    .from("organization_members")
    .select("organization_id, role, organizations(name)")
    .limit(1)
    .maybeSingle();

  if (!membership) {
    redirect("/onboarding");
  }

  const organizationName = membership.organizations[0]?.name ?? "TRANSPORT LEDGER";
  const isManager = membership.role === "owner" || membership.role === "admin";
  const organizationId = membership.organization_id;
  const [{ data: vehicles }, { data: transporters }, { data: trips }, { data: unassignedTrips }, { data: statements }] = await Promise.all([
    supabase.from("vehicles").select("id, vehicle_number").eq("organization_id", organizationId).order("vehicle_number"),
    supabase.from("transporters").select("id, name").eq("organization_id", organizationId).order("name"),
    supabase
      .from("trips")
      .select("id, trip_date, lr_number, route, amount, balance, vehicles(vehicle_number), transporters(name)")
      .eq("organization_id", organizationId)
      .order("trip_date", { ascending: false })
      .limit(8),
    supabase
      .from("trips")
      .select("id, trip_date, lr_number, route, amount, balance, vehicles(vehicle_number), transporters(name)")
      .eq("organization_id", organizationId)
      .is("payment_statement_id", null)
      .order("trip_date", { ascending: false }),
    supabase
      .from("payment_statements")
      .select("id, payment_date, payment_reference, note, trips(id, amount, balance, lr_number)")
      .eq("organization_id", organizationId)
      .order("payment_date", { ascending: false })
      .limit(10),
  ]);

  return (
    <main className="min-h-screen bg-[#f5f7fb] px-4 py-5 text-slate-950 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6 sm:space-y-8">
        <header className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-sm sm:px-7">
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-[0.18em] text-blue-700">
              {organizationName}
            </p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Transport ledger</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold capitalize text-slate-600 sm:inline-flex">{membership.role}</span>
            <form action={signOut}>
              <button className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">Sign out</button>
            </form>
          </div>
        </header>

        <section aria-label="Ledger overview" className="grid gap-3 sm:grid-cols-3">
          <article className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"><p className="text-sm font-medium text-slate-500">Vehicles</p><p className="mt-2 text-2xl font-bold tracking-tight">{vehicles?.length ?? 0}</p><p className="mt-1 text-xs text-slate-500">Available for trip entry</p></article>
          <article className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"><p className="text-sm font-medium text-slate-500">Unassigned trips</p><p className="mt-2 text-2xl font-bold tracking-tight">{unassignedTrips?.length ?? 0}</p><p className="mt-1 text-xs text-slate-500">Ready for a payment statement</p></article>
          <article className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"><p className="text-sm font-medium text-slate-500">Recent trips</p><p className="mt-2 text-2xl font-bold tracking-tight">{trips?.length ?? 0}</p><p className="mt-1 text-xs text-slate-500">Latest records shown below</p></article>
        </section>

        {isManager ? (
          <section aria-label="Reference data" className="grid gap-3 md:grid-cols-2">
            <form action={addVehicle} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <h2 className="font-semibold">Add a vehicle</h2>
              <label className="mt-3 block text-sm font-medium">
                <span className="sr-only">Vehicle number</span>
                <input className="w-full rounded-xl border border-slate-300 px-3 py-2.5 uppercase outline-none transition placeholder:normal-case focus:border-blue-600 focus:ring-2 focus:ring-blue-100" name="vehicleNumber" placeholder="e.g. MH 12 AB 1234" required />
              </label>
              <button className="mt-3 min-h-11 w-full rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-sm font-semibold text-blue-800 transition hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">Save vehicle</button>
            </form>
            <form action={addTransporter} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <h2 className="font-semibold">Add a transporter</h2>
              <label className="mt-3 block text-sm font-medium">
                <span className="sr-only">Transporter name</span>
                <input className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100" name="transporterName" placeholder="Transporter name" required />
              </label>
              <button className="mt-3 min-h-11 w-full rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-sm font-semibold text-blue-800 transition hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">Save transporter</button>
            </form>
          </section>
        ) : null}

        <section aria-label="New trip" className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5 border-b border-slate-100 pb-4"><p className="text-xs font-bold uppercase tracking-wider text-blue-700">Trip entry</p><h2 className="mt-1 text-xl font-bold tracking-tight">Record a new trip</h2><p className="mt-1 text-sm text-slate-600">Enter the load and deductions to calculate its balance.</p></div>
          {vehicles?.length && transporters?.length ? (
            <form action={createTrip} className="grid gap-4 sm:grid-cols-2 sm:gap-x-5">
              <div className="grid grid-cols-2 gap-3 sm:col-span-2">
                <label className="space-y-1 text-sm font-medium"><span>Date</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2.5" name="tripDate" type="date" defaultValue={new Date().toISOString().slice(0, 10)} required /></label>
                <label className="space-y-1 text-sm font-medium"><span>LR number</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2.5" name="lrNumber" placeholder="LR-001" required /></label>
              </div>
              <label className="space-y-1 text-sm font-medium"><span>Vehicle</span><select className="w-full rounded-xl border border-slate-300 px-3 py-2.5" name="vehicleId" defaultValue="" required><option value="" disabled>Select vehicle</option>{vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.vehicle_number}</option>)}</select></label>
              <label className="space-y-1 text-sm font-medium"><span>Transporter</span><select className="w-full rounded-xl border border-slate-300 px-3 py-2.5" name="transporterId" defaultValue="" required><option value="" disabled>Select transporter</option>{transporters.map((transporter) => <option key={transporter.id} value={transporter.id}>{transporter.name}</option>)}</select></label>
              <label className="space-y-1 text-sm font-medium sm:col-span-2"><span>Route</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2.5" name="route" placeholder="Origin → destination" required /></label>
              <div className="grid grid-cols-2 gap-3 sm:col-span-2 sm:grid-cols-3">
                <label className="space-y-1 text-sm font-medium"><span>Weight</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2.5" name="weight" type="number" min="0.001" step="0.001" inputMode="decimal" required /></label>
                <label className="space-y-1 text-sm font-medium"><span>Rate</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2.5" name="rate" type="number" min="0" step="0.01" inputMode="decimal" required /></label>
                <label className="space-y-1 text-sm font-medium"><span>Cash</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2.5" name="cash" type="number" min="0" step="0.01" defaultValue="0" inputMode="decimal" /></label>
                <label className="space-y-1 text-sm font-medium"><span>Diesel</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2.5" name="diesel" type="number" min="0" step="0.01" defaultValue="0" inputMode="decimal" /></label>
                <label className="space-y-1 text-sm font-medium"><span>Toll tax</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2.5" name="tollTax" type="number" min="0" step="0.01" defaultValue="0" inputMode="decimal" /></label>
                <label className="space-y-1 text-sm font-medium"><span>Unload charge</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2.5" name="unloadCharge" type="number" min="0" step="0.01" defaultValue="0" inputMode="decimal" /></label>
              </div>
              <button className="min-h-12 rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 sm:col-span-2">Save trip</button>
            </form>
          ) : <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">{isManager ? "Add at least one vehicle and transporter above before recording a trip." : "Ask an owner or admin to add a vehicle and transporter before recording a trip."}</p>}
        </section>

        <section aria-label="Recent trips" className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-xl font-bold tracking-tight">Recent trips</h2>
          {trips?.length ? <ul className="mt-3 divide-y divide-slate-100">{trips.map((trip) => <li key={trip.id} className="py-3 text-sm"><div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{trip.lr_number} · {trip.vehicles[0]?.vehicle_number}</p><p className="mt-1 text-slate-600">{trip.trip_date} · {trip.route} · {trip.transporters[0]?.name}</p></div><div className="text-right"><p className="font-semibold">{formatMoney(trip.amount)}</p><p className="mt-1 text-slate-600">Bal. {formatMoney(trip.balance)}</p><form action={deleteTrip} className="mt-2"><input type="hidden" name="tripId" value={trip.id} /><button className="text-xs font-semibold text-red-700 underline decoration-red-300 underline-offset-2" aria-label={`Delete trip ${trip.lr_number}`} formAction={deleteTrip} formNoValidate>Delete</button></form></div></div></li>)}</ul> : <p className="mt-3 text-sm text-slate-600">No trips recorded yet.</p>}
        </section>

        {isManager ? (
          <section aria-label="Payment statements" className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-xl font-bold tracking-tight">Payment statements</h2>
            <p className="mt-1 text-sm text-slate-600">Group unpaid trips into a dated payment record.</p>
            {unassignedTrips?.length ? (
              <form action={createPaymentStatement} className="mt-4 space-y-4">
                <fieldset className="space-y-2">
                  <legend className="text-sm font-semibold">Unassigned trips</legend>
                  <div className="max-h-72 space-y-2 overflow-y-auto rounded-xl border border-slate-200 p-3">
                    {unassignedTrips.map((trip) => (
                      <label key={trip.id} className="flex cursor-pointer items-start gap-3 rounded-lg p-2 text-sm hover:bg-slate-50">
                        <input className="mt-1 size-4 accent-blue-700" type="checkbox" name="tripIds" value={trip.id} />
                        <span className="min-w-0 flex-1"><span className="block font-semibold">{trip.lr_number} · {trip.vehicles[0]?.vehicle_number}</span><span className="mt-0.5 block text-slate-600">{trip.trip_date} · {trip.route} · {trip.transporters[0]?.name}</span></span>
                        <span className="shrink-0 text-right font-semibold">{formatMoney(trip.balance)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label className="block space-y-1 text-sm font-medium"><span>Payment date</span><input className="w-full rounded-xl border border-slate-300 px-3 py-2.5" name="paymentDate" type="date" defaultValue={new Date().toISOString().slice(0, 10)} required /></label>
                <label className="block space-y-1 text-sm font-medium"><span>Payment reference <span className="font-normal text-slate-500">(optional)</span></span><input className="w-full rounded-xl border border-slate-300 px-3 py-2.5" name="paymentReference" placeholder="Bank reference or cheque number" /></label>
                <label className="block space-y-1 text-sm font-medium"><span>Note <span className="font-normal text-slate-500">(optional)</span></span><textarea className="w-full rounded-xl border border-slate-300 px-3 py-2.5" name="note" rows={2} placeholder="Additional payment details" /></label>
                <button className="w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800">Create payment statement</button>
              </form>
            ) : <p className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">All trips are assigned to payment statements.</p>}
            <h3 className="mt-6 border-t border-slate-100 pt-4 font-semibold">Previous statements</h3>
            {statements?.length ? <ul className="mt-2 divide-y divide-slate-100">{statements.map((statement) => {
              const statementTrips = statement.trips ?? [];
              const total = statementTrips.reduce((sum, trip) => sum + Number(trip.balance ?? 0), 0);
              return <li key={statement.id} className="py-3 text-sm"><div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{statement.payment_reference || "Payment"} · {statement.payment_date}</p><p className="mt-1 text-slate-600">{statementTrips.length} {statementTrips.length === 1 ? "trip" : "trips"}{statement.note ? ` · ${statement.note}` : ""}</p><p className="mt-1 text-slate-600">{statementTrips.map((trip) => trip.lr_number).join(", ")}</p><a className="mt-2 inline-block rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-100" href={`/statements/${statement.id}/excel`}>Download Excel</a></div><p className="shrink-0 font-semibold">{formatMoney(total)}</p></div></li>;
            })}</ul> : <p className="mt-2 text-sm text-slate-600">No payment statements yet.</p>}
          </section>
        ) : null}
      </div>
    </main>
  );
}

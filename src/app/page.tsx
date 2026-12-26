export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-950">
      <div className="mx-auto max-w-md space-y-8">
        <header className="space-y-3">
          <p className="text-xs font-semibold tracking-[0.2em] text-blue-700">
            A &amp;S TRANSPORT
          </p>

          <h1 className="text-4xl font-bold tracking-tight">
            Ledger
          </h1>

          <p className="text-base leading-7 text-slate-600">
            Record every trip, then prepare payment statements with confidence.
          </p>
        </header>

        <section aria-label="Upcoming features" className="space-y-4">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold">Trips</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Trip entry arrives in Milestone 3.
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold">Payments</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Payment statements arrive in Milestone 5.
            </p>
          </article>
        </section>
      </div>
    </main>
  );
}
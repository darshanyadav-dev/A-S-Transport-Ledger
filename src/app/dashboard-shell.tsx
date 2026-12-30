import Link from "next/link";
import { signOut } from "@/app/auth-actions";

const links = [
  ["/", "Overview"],
  ["/trips", "Trips"],
  ["/payments", "Payments"],
  ["/setup", "Setup"],
] as const;

export function DashboardShell({
  children,
  organizationName,
  role,
  currentPath,
}: {
  children: React.ReactNode;
  organizationName: string;
  role: string;
  currentPath: string;
}) {
  return (
    <main className="min-h-screen bg-[#f5f7fb] px-4 py-4 text-slate-950 sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-sm sm:px-7">
          <Link href="/" className="min-w-0">
            <p className="truncate text-xs font-bold tracking-[0.18em] text-blue-700">{organizationName}</p>
            <span className="mt-1 block text-xl font-bold tracking-tight sm:text-2xl">Transport ledger</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold capitalize text-slate-600 sm:inline-flex">{role}</span>
            <form action={signOut}><button className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Sign out</button></form>
          </div>
        </header>
        <nav aria-label="Main navigation" className="sticky top-2 z-10 flex gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/95 p-1.5 shadow-sm backdrop-blur">
          {links.map(([href, label]) => <Link key={href} href={href} aria-current={currentPath === href ? "page" : undefined} className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${currentPath === href ? "bg-blue-700 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"}`}>{label}</Link>)}
        </nav>
        {children}
      </div>
    </main>
  );
}

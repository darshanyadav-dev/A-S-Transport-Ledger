import { redirect } from "next/navigation";

import { createOrganization } from "@/app/auth-actions";
import { createClient } from "@/lib/supabase/server";

type OnboardingPageProps = {
  searchParams: Promise<{ message?: string }>;
};

export default async function OnboardingPage({ searchParams }: OnboardingPageProps) {
  const [{ message }, supabase] = await Promise.all([searchParams, createClient()]);
  const { data: claimsData } = await supabase.auth.getClaims();

  if (!claimsData?.claims.sub) {
    redirect("/login");
  }

  const { data: memberships } = await supabase
    .from("organization_members")
    .select("organization_id")
    .limit(1);

  if (memberships && memberships.length > 0) {
    redirect("/");
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-950">
      <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-blue-700">
          A&amp;S TRANSPORT
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">Set up your business</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          This keeps your vehicles, trips, and payment statements separate from every other business.
        </p>

        {message ? (
          <p className="mt-5 rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900" role="status">
            {message}
          </p>
        ) : null}

        <form action={createOrganization} className="mt-6 space-y-4">
          <label className="block space-y-2 text-sm font-medium">
            <span>Business name</span>
            <input
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              name="organizationName"
              defaultValue="A&S Transport"
              required
            />
          </label>

          <button className="w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800">
            Create business
          </button>
        </form>
      </div>
    </main>
  );
}

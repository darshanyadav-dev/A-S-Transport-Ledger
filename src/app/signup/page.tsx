import Link from "next/link";

import { signUp } from "@/app/auth-actions";

type SignupPageProps = {
  searchParams: Promise<{ message?: string }>;
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const { message } = await searchParams;

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-950">
      <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-blue-700">
          A&amp;S TRANSPORT
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">Create the owner account</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          This account will create and manage your transport ledger.
        </p>

        {message ? (
          <p className="mt-5 rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900" role="status">
            {message}
          </p>
        ) : null}

        <form action={signUp} className="mt-6 space-y-4">
          <label className="block space-y-2 text-sm font-medium">
            <span>Your name</span>
            <input
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              name="fullName"
              autoComplete="name"
              required
            />
          </label>

          <label className="block space-y-2 text-sm font-medium">
            <span>Email address</span>
            <input
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
          </label>

          <label className="block space-y-2 text-sm font-medium">
            <span>Password</span>
            <input
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              name="password"
              type="password"
              minLength={12}
              autoComplete="new-password"
              required
            />
          </label>

          <button className="w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800">
            Create account
          </button>
        </form>

        <p className="mt-6 text-sm text-slate-600">
          Already have an account?{" "}
          <Link className="font-semibold text-blue-700 hover:text-blue-800" href="/login">
            Sign in
          </Link>
          .
        </p>
      </div>
    </main>
  );
}

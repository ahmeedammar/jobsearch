import { SquarePlus } from "lucide-react";
import { login } from "../actions";

export default async function Login({ searchParams }: { searchParams: Promise<{ failed?: string }> }) {
  const { failed } = await searchParams;
  return (
    <div className="grid min-h-[80vh] place-items-center">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 text-white shadow-xl shadow-indigo-500/30">
            <SquarePlus size={26} />
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Jobboard</h1>
          <p className="text-sm text-slate-500">Your personal remote job cockpit</p>
        </div>
        <form action={login} className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_40px_-15px_rgba(15,23,42,0.2)]">
          {failed && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
              Sign-in failed. Check your email and password.
            </p>
          )}
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Email</span>
            <input name="email" type="email" autoComplete="email" required
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10" />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Password</span>
            <input name="password" type="password" autoComplete="current-password" required
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10" />
          </label>
          <button className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all hover:shadow-indigo-500/45 hover:brightness-110">
            Sign in
          </button>
        </form>
        <p className="mt-6 text-center text-xs text-slate-400">Private board · only you can sign in</p>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-300">
        404
      </span>
      <h1 className="mt-4 text-3xl font-bold text-zinc-50">Page not found</h1>
      <p className="mt-2 text-sm text-zinc-400">
        The page you requested does not exist.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          to="/"
          className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 hover:border-cyan-500/50"
        >
          Go Home
        </Link>
        <Link
          to="/shop"
          className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-cyan-400"
        >
          Browse Shop
        </Link>
      </div>
    </div>
  );
}

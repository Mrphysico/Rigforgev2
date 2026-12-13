import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent">
        404
      </span>
      <h1 className="mt-4 text-3xl font-bold text-heading">Page not found</h1>
      <p className="mt-2 text-sm text-muted">The page you requested does not exist.</p>
      <div className="mt-6 flex gap-3">
        <Link
          to="/"
          className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-heading hover:border-brand hover:text-brand"
        >
          Go Home
        </Link>
        <Link
          to="/shop"
          className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-heading hover:bg-brand-hover"
        >
          Browse Shop
        </Link>
      </div>
    </div>
  );
}

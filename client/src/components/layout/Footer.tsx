import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-border bg-canvas">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted sm:flex-row sm:px-6 lg:px-8">
        <div className="text-center sm:text-left">
          <span className="font-bold text-heading">
            Rig<span className="text-brand">Forge</span>
          </span>{' '}
          <span className="text-muted">— Genuine PC hardware across India.</span>
        </div>

        <div className="flex items-center gap-6">
          <Link to="/" className="hover:text-brand transition-colors">
            Home
          </Link>
          <Link to="/shop" className="hover:text-brand transition-colors">
            Shop
          </Link>
          <span className="text-muted">&copy; {new Date().getFullYear()} RigForge</span>
        </div>
      </div>
    </footer>
  );
}

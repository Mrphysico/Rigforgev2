import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-zinc-800/80 bg-zinc-950">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-zinc-400 sm:flex-row sm:px-6 lg:px-8">
        <div className="text-center sm:text-left">
          <span className="font-semibold text-zinc-100">
            Rig<span className="text-cyan-400">Forge</span>
          </span>{' '}
          <span className="text-zinc-500">— Genuine PC hardware across India.</span>
        </div>

        <div className="flex items-center gap-6">
          <Link to="/" className="hover:text-cyan-400 transition-colors">
            Home
          </Link>
          <Link to="/shop" className="hover:text-cyan-400 transition-colors">
            Shop
          </Link>
          <span className="text-zinc-600">&copy; {new Date().getFullYear()} RigForge</span>
        </div>
      </div>
    </footer>
  );
}

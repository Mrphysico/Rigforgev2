import { useState } from 'react';
import { Cpu, Menu, ShoppingCart, User, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';

function navLinkClass({ isActive }: { isActive: boolean }): string {
  return isActive
    ? 'text-sm font-medium text-cyan-400 transition-colors'
    : 'text-sm font-medium text-zinc-300 hover:text-cyan-300 transition-colors';
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2 text-xl font-bold tracking-tight text-zinc-50"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
            <Cpu className="h-4 w-4" />
          </span>
          <span>
            Rig<span className="text-cyan-400">Forge</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/shop" className={navLinkClass}>
            Shop
          </NavLink>
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            disabled
            title="Cart coming soon"
            aria-label="Cart (0 items)"
            className="relative inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-sm font-medium text-zinc-300 opacity-80 cursor-not-allowed"
          >
            <ShoppingCart className="h-4 w-4 text-cyan-400" />
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-cyan-500/20 px-1.5 text-xs font-semibold text-cyan-300">
              0
            </span>
          </button>

          <button
            type="button"
            disabled
            title="Login coming soon"
            className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-300 opacity-80 cursor-not-allowed"
          >
            <User className="h-4 w-4" />
            Login
          </button>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          className="inline-flex items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-300 hover:border-zinc-700 hover:text-zinc-100 md:hidden cursor-pointer"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="border-t border-zinc-800/80 bg-zinc-950 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
            <NavLink
              to="/"
              end
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-cyan-500/10 text-cyan-400' : 'text-zinc-300 hover:bg-zinc-900'
                }`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/shop"
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-cyan-500/10 text-cyan-400' : 'text-zinc-300 hover:bg-zinc-900'
                }`
              }
            >
              Shop
            </NavLink>
          </nav>

          <div className="mt-4 flex items-center gap-3 border-t border-zinc-800/80 pt-4">
            <button
              type="button"
              disabled
              title="Cart coming soon"
              aria-label="Cart (0 items)"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm font-medium text-zinc-300 opacity-80 cursor-not-allowed"
            >
              <ShoppingCart className="h-4 w-4 text-cyan-400" />
              <span>Cart</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-cyan-500/20 px-1.5 text-xs font-semibold text-cyan-300">
                0
              </span>
            </button>

            <button
              type="button"
              disabled
              title="Login coming soon"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-sm font-medium text-cyan-300 opacity-80 cursor-not-allowed"
            >
              <User className="h-4 w-4" />
              Login
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

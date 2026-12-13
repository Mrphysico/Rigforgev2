import { useState } from 'react';
import { Cpu, Menu, ShoppingCart, User, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useCartStore } from '../../store/cartStore.ts';

function navLinkClass({ isActive }: { isActive: boolean }): string {
  return isActive
    ? 'text-sm font-semibold text-brand transition-colors'
    : 'text-sm font-medium text-muted hover:text-brand transition-colors';
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const items = useCartStore((state) => state.items);
  const openCart = useCartStore((state) => state.openCart);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-canvas/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-heading"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-brand/40 bg-brand/10 text-brand">
            <Cpu className="h-4 w-4" />
          </span>
          <span>
            Rig<span className="text-brand">Forge</span>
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
            onClick={openCart}
            aria-label={`Open cart (${itemCount} items)`}
            className="relative inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-heading transition hover:border-brand cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4 text-accent" />
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-canvas">
              {itemCount}
            </span>
          </button>

          <button
            type="button"
            disabled
            title="Login coming soon"
            className="inline-flex items-center gap-2 rounded-lg border border-brand/50 bg-brand/10 px-4 py-2 text-sm font-semibold text-brand opacity-90 cursor-not-allowed"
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
          className="inline-flex items-center justify-center rounded-lg border border-border bg-surface p-2 text-heading hover:border-brand hover:text-brand md:hidden cursor-pointer"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="border-t border-border bg-canvas px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
            <NavLink
              to="/"
              end
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive
                    ? 'bg-brand/15 font-semibold text-brand'
                    : 'text-muted hover:bg-surface hover:text-heading'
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
                  isActive
                    ? 'bg-brand/15 font-semibold text-brand'
                    : 'text-muted hover:bg-surface hover:text-heading'
                }`
              }
            >
              Shop
            </NavLink>
          </nav>

          <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                openCart();
              }}
              aria-label={`Open cart (${itemCount} items)`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-heading hover:border-brand cursor-pointer"
            >
              <ShoppingCart className="h-4 w-4 text-accent" />
              <span>Cart</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-canvas">
                {itemCount}
              </span>
            </button>

            <button
              type="button"
              disabled
              title="Login coming soon"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-brand/50 bg-brand/10 px-3 py-2 text-sm font-semibold text-brand opacity-90 cursor-not-allowed"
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

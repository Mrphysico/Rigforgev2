import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Cpu,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  ShoppingCart,
  User as UserIcon,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore.ts';
import { useCartStore } from '../../store/cartStore.ts';

function navLinkClass({ isActive }: { isActive: boolean }): string {
  return isActive
    ? 'text-sm font-semibold text-brand transition-colors'
    : 'text-sm font-medium text-muted hover:text-brand transition-colors';
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const navigate = useNavigate();

  const items = useCartStore((state) => state.items);
  const openCart = useCartStore((state) => state.openCart);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const user = useAuthStore((state) => state.user);
  const authLoading = useAuthStore((state) => state.loading);
  const logout = useAuthStore((state) => state.logout);

  const firstName = user ? user.name.trim().split(/\s+/)[0] || user.name : '';

  useEffect(() => {
    if (!dropdownOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [dropdownOpen]);

  const handleLogout = async () => {
    setDropdownOpen(false);
    setMenuOpen(false);
    await logout();
    navigate('/');
  };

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

          {authLoading ? (
            <div className="h-9 w-22 animate-pulse rounded-lg border border-border bg-surface" />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-semibold text-heading transition hover:border-brand cursor-pointer"
              >
                <UserIcon className="h-4 w-4 text-brand" />
                <span>{firstName}</span>
                <ChevronDown
                  className={`h-4 w-4 text-muted transition-transform ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-surface shadow-2xl"
                >
                  <div className="border-b border-border px-4 py-3">
                    <p className="truncate text-sm font-semibold text-heading">{user.name}</p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                  </div>

                  <div className="py-1.5">
                    <Link
                      to="/orders"
                      role="menuitem"
                      onClick={(e) => {
                        e.preventDefault();
                        setDropdownOpen(false);
                      }}
                      title="Orders coming soon"
                      className="flex items-center justify-between px-4 py-2 text-sm text-muted hover:bg-surface-elevated hover:text-heading"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Package className="h-4 w-4" />
                        My Orders
                      </span>
                      <span className="rounded bg-border px-1.5 py-0.5 text-[10px] font-semibold uppercase text-muted">
                        Soon
                      </span>
                    </Link>

                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        role="menuitem"
                        onClick={(e) => {
                          e.preventDefault();
                          setDropdownOpen(false);
                        }}
                        title="Admin dashboard coming soon"
                        className="flex items-center justify-between px-4 py-2 text-sm text-accent hover:bg-surface-elevated"
                      >
                        <span className="inline-flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4" />
                          Admin
                        </span>
                        <span className="rounded bg-accent/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-accent">
                          Soon
                        </span>
                      </Link>
                    )}

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void handleLogout()}
                      className="flex w-full items-center gap-2 border-t border-border px-4 py-2.5 text-left text-sm font-medium text-brand hover:bg-surface-elevated cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-lg border border-brand/50 bg-brand/10 px-4 py-2 text-sm font-semibold text-brand transition hover:bg-brand hover:text-heading"
            >
              <UserIcon className="h-4 w-4" />
              Login
            </Link>
          )}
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

          <div className="mt-4 space-y-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                openCart();
              }}
              aria-label={`Open cart (${itemCount} items)`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-heading hover:border-brand cursor-pointer"
            >
              <ShoppingCart className="h-4 w-4 text-accent" />
              <span>Cart</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-canvas">
                {itemCount}
              </span>
            </button>

            {user ? (
              <div className="rounded-xl border border-border bg-surface p-3">
                <p className="text-sm font-semibold text-heading">{firstName}</p>
                <p className="truncate text-xs text-muted">{user.email}</p>

                <div className="mt-3 flex flex-col gap-1 border-t border-border pt-2">
                  <Link
                    to="/orders"
                    onClick={(e) => {
                      e.preventDefault();
                      setMenuOpen(false);
                    }}
                    className="flex items-center justify-between rounded-lg px-2 py-2 text-sm text-muted hover:bg-surface-elevated"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Package className="h-4 w-4" />
                      My Orders
                    </span>
                    <span className="text-[10px] font-semibold uppercase text-muted">Soon</span>
                  </Link>

                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={(e) => {
                        e.preventDefault();
                        setMenuOpen(false);
                      }}
                      className="flex items-center justify-between rounded-lg px-2 py-2 text-sm text-accent hover:bg-surface-elevated"
                    >
                      <span className="inline-flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4" />
                        Admin
                      </span>
                      <span className="text-[10px] font-semibold uppercase text-accent">Soon</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-medium text-brand hover:bg-surface-elevated cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-brand/50 bg-brand/10 px-3 py-2 text-sm font-semibold text-brand hover:bg-brand hover:text-heading"
              >
                <UserIcon className="h-4 w-4" />
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

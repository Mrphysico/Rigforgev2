import {
  ArrowRight,
  Box,
  CircuitBoard,
  Cpu,
  Fan,
  HardDrive,
  MemoryStick,
  Monitor,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PRODUCT_CATEGORIES, type ProductCategory } from '../types/product.ts';

const CATEGORY_META: Record<ProductCategory, { icon: LucideIcon; subtitle: string }> = {
  CPU: { icon: Cpu, subtitle: 'Processors' },
  GPU: { icon: Monitor, subtitle: 'Graphics Cards' },
  Motherboard: { icon: CircuitBoard, subtitle: 'Boards' },
  RAM: { icon: MemoryStick, subtitle: 'Memory' },
  Storage: { icon: HardDrive, subtitle: 'NVMe & SSDs' },
  PSU: { icon: Zap, subtitle: 'Power Supplies' },
  Case: { icon: Box, subtitle: 'Cabinets' },
  Cooler: { icon: Fan, subtitle: 'Cooling' },
};

export default function HomePage() {
  return (
    <div>
      {/* Hero section */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-surface via-canvas to-canvas">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent">
              Built for Indian PC Enthusiasts
            </span>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-heading sm:text-5xl lg:text-6xl">
              Forge Your Next <span className="text-brand">Custom Rig</span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
              Genuine CPUs, GPUs, motherboards, and high-speed storage priced transparently in INR
              — curated for gamers, creators, and workstation builders across India.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-heading shadow-lg shadow-brand/25 transition hover:bg-brand-hover"
              >
                Shop Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/shop?category=GPU"
                className="inline-flex items-center rounded-lg border border-border bg-surface px-5 py-3 text-sm font-medium text-heading transition hover:border-brand hover:text-brand"
              >
                Explore GPUs
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories row */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-heading">Browse by Category</h2>
            <p className="mt-1 text-sm text-muted">
              Jump straight to the components you need for your build.
            </p>
          </div>
          <Link
            to="/shop"
            className="hidden text-sm font-semibold text-brand hover:text-brand-soft sm:inline-flex sm:items-center sm:gap-1"
          >
            View all parts
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {PRODUCT_CATEGORIES.map((category) => {
            const { icon: Icon, subtitle } = CATEGORY_META[category];
            return (
              <Link
                key={category}
                to={`/shop?category=${encodeURIComponent(category)}`}
                className="group flex flex-col items-center rounded-xl border border-border bg-surface p-4 text-center transition duration-200 hover:border-brand hover:shadow-brand-glow"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-canvas text-brand transition group-hover:border-brand/50 group-hover:bg-brand/10">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="mt-3 text-sm font-semibold text-heading group-hover:text-brand transition-colors">
                  {category}
                </span>
                <span className="mt-0.5 text-xs text-muted">{subtitle}</span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

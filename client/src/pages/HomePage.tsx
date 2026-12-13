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
      <section className="relative overflow-hidden border-b border-zinc-800/80 bg-gradient-to-b from-zinc-900/70 via-zinc-950 to-zinc-950">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Built for Indian PC Enthusiasts
            </span>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-zinc-50 sm:text-5xl lg:text-6xl">
              Forge Your Next <span className="text-cyan-400">Custom Rig</span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-zinc-400 sm:text-lg">
              Genuine CPUs, GPUs, motherboards, and high-speed storage priced transparently in INR
              — curated for gamers, creators, and workstation builders across India.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-400"
              >
                Shop Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/shop?category=GPU"
                className="inline-flex items-center rounded-lg border border-zinc-700 bg-zinc-900/80 px-5 py-3 text-sm font-medium text-zinc-200 transition hover:border-cyan-500/50 hover:text-cyan-300"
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
            <h2 className="text-2xl font-bold tracking-tight text-zinc-50">Browse by Category</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Jump straight to the components you need for your build.
            </p>
          </div>
          <Link
            to="/shop"
            className="hidden text-sm font-medium text-cyan-400 hover:text-cyan-300 sm:inline-flex sm:items-center sm:gap-1"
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
                className="group flex flex-col items-center rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-center transition hover:border-cyan-500/50 hover:bg-zinc-900"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-cyan-400 transition group-hover:border-cyan-500/40 group-hover:bg-cyan-500/10">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="mt-3 text-sm font-semibold text-zinc-100 group-hover:text-cyan-300 transition-colors">
                  {category}
                </span>
                <span className="mt-0.5 text-xs text-zinc-500">{subtitle}</span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

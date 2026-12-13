export default function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60 animate-pulse">
      <div className="aspect-[3/2] w-full bg-zinc-800/80" />
      <div className="p-4">
        <div className="h-3 w-16 rounded bg-zinc-800" />
        <div className="mt-2 h-5 w-4/5 rounded bg-zinc-800" />
        <div className="mt-1 h-5 w-2/3 rounded bg-zinc-800" />
        <div className="mt-4 flex items-center justify-between border-t border-zinc-800/80 pt-3">
          <div className="h-6 w-24 rounded bg-zinc-800" />
          <div className="h-4 w-12 rounded bg-zinc-800" />
        </div>
      </div>
    </div>
  );
}

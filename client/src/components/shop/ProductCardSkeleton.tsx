export default function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface animate-pulse">
      <div className="aspect-[3/2] w-full bg-border" />
      <div className="p-4">
        <div className="h-3 w-16 rounded bg-border" />
        <div className="mt-2 h-5 w-4/5 rounded bg-border" />
        <div className="mt-1 h-5 w-2/3 rounded bg-border" />
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
          <div className="h-6 w-24 rounded bg-border" />
          <div className="h-4 w-12 rounded bg-border" />
        </div>
      </div>
    </div>
  );
}

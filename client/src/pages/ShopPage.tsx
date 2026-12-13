import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { PackageSearch, Search, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { getProducts } from '../api/products.ts';
import ProductCard from '../components/shop/ProductCard.tsx';
import ProductCardSkeleton from '../components/shop/ProductCardSkeleton.tsx';
import ShopFilters from '../components/shop/ShopFilters.tsx';
import type { Product, ProductSort } from '../types/product.ts';

const VALID_SORTS: ProductSort[] = ['newest', 'price_asc', 'price_desc'];

function parseSort(raw: string | null): ProductSort {
  if (raw && VALID_SORTS.includes(raw as ProductSort)) {
    return raw as ProductSort;
  }
  return 'newest';
}

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get('category') ?? '';
  const urlSearch = searchParams.get('search') ?? '';
  const urlMinPrice = searchParams.get('minPrice') ?? '';
  const urlMaxPrice = searchParams.get('maxPrice') ?? '';
  const sort = parseSort(searchParams.get('sort'));

  const [searchDraft, setSearchDraft] = useState(urlSearch);
  const [minPriceDraft, setMinPriceDraft] = useState(urlMinPrice);
  const [maxPriceDraft, setMaxPriceDraft] = useState(urlMaxPrice);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Sync draft inputs if URL changes externally (e.g. back/forward or reset)
  useEffect(() => {
    setSearchDraft(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    setMinPriceDraft(urlMinPrice);
  }, [urlMinPrice]);

  useEffect(() => {
    setMaxPriceDraft(urlMaxPrice);
  }, [urlMaxPrice]);

  const updateSearchParam = useCallback(
    (updates: Record<string, string>, replace = false) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(updates)) {
            const trimmed = value.trim();
            if (trimmed === '' || (key === 'sort' && trimmed === 'newest')) {
              next.delete(key);
            } else {
              next.set(key, trimmed);
            }
          }
          return next;
        },
        { replace },
      );
    },
    [setSearchParams],
  );

  // Debounce text/number inputs into URL query params
  useEffect(() => {
    const nextSearch = searchDraft.trim();
    const nextMin = minPriceDraft.trim();
    const nextMax = maxPriceDraft.trim();

    if (nextSearch === urlSearch && nextMin === urlMinPrice && nextMax === urlMaxPrice) {
      return;
    }

    const timer = setTimeout(() => {
      updateSearchParam(
        {
          search: nextSearch,
          minPrice: nextMin,
          maxPrice: nextMax,
        },
        true,
      );
    }, 300);

    return () => clearTimeout(timer);
  }, [
    searchDraft,
    minPriceDraft,
    maxPriceDraft,
    urlSearch,
    urlMinPrice,
    urlMaxPrice,
    updateSearchParam,
  ]);

  // Fetch products whenever URL query filters change
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    getProducts(
      {
        category: category || undefined,
        search: urlSearch || undefined,
        minPrice: urlMinPrice || undefined,
        maxPrice: urlMaxPrice || undefined,
        sort,
      },
      controller.signal,
    )
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message = err instanceof Error ? err.message : 'Failed to load products';
        setError(message);
        setLoading(false);
      });

    return () => controller.abort();
  }, [category, urlSearch, urlMinPrice, urlMaxPrice, sort, reloadKey]);

  const handleReset = useCallback(() => {
    setSearchDraft('');
    setMinPriceDraft('');
    setMaxPriceDraft('');
    setSearchParams({});
  }, [setSearchParams]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateSearchParam(
      {
        search: searchDraft,
        minPrice: minPriceDraft,
        maxPrice: maxPriceDraft,
      },
      true,
    );
  };

  const hasActiveFilters = Boolean(
    category || urlSearch || urlMinPrice || urlMaxPrice || sort !== 'newest',
  );

  const filterProps = {
    category,
    minPrice: minPriceDraft,
    maxPrice: maxPriceDraft,
    sort,
    hasActiveFilters,
    onCategoryChange: (nextCategory: string) => updateSearchParam({ category: nextCategory }),
    onMinPriceChange: setMinPriceDraft,
    onMaxPriceChange: setMaxPriceDraft,
    onSortChange: (nextSort: ProductSort) => updateSearchParam({ sort: nextSort }),
    onReset: handleReset,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Search */}
      <div className="flex flex-col gap-4 border-b border-zinc-800/80 pb-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-50">
            {category ? `${category} Parts` : 'All PC Parts'}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {loading
              ? 'Loading components...'
              : `${products.length} ${products.length === 1 ? 'product' : 'products'} found`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 md:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder="Search CPUs, GPUs, brands..."
              aria-label="Search products"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 py-2.5 pl-9 pr-9 text-sm text-zinc-100 placeholder-zinc-500 focus:border-cyan-500 focus:outline-none"
            />
            {searchDraft && (
              <button
                type="button"
                onClick={() => {
                  setSearchDraft('');
                  updateSearchParam({ search: '' }, true);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-zinc-400 hover:text-zinc-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </form>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            aria-expanded={mobileFiltersOpen}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-sm font-medium text-zinc-200 hover:border-cyan-500/50 lg:hidden cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4 text-cyan-400" />
            Filters
          </button>
        </div>
      </div>

      {/* Mobile collapsible filters */}
      {mobileFiltersOpen && (
        <div className="mt-6 lg:hidden">
          <ShopFilters {...filterProps} />
        </div>
      )}

      {/* Main content */}
      <div className="mt-8 flex gap-8">
        {/* Desktop left sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-24">
            <ShopFilters {...filterProps} />
          </div>
        </aside>

        {/* Product grid */}
        <div className="min-w-0 flex-1">
          {error ? (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-center">
              <p className="text-sm font-medium text-rose-200">{error}</p>
              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                className="mt-4 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-cyan-400 cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/40 px-6 py-16 text-center">
              <PackageSearch className="h-12 w-12 text-zinc-600" />
              <h2 className="mt-4 text-lg font-semibold text-zinc-100">No products found</h2>
              <p className="mt-1 max-w-md text-sm text-zinc-400">
                No PC parts matched your current search or filter criteria. Try adjusting your
                filters or clearing them to view all products.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-5 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-cyan-400 cursor-pointer"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { RotateCcw } from 'lucide-react';
import { PRODUCT_CATEGORIES, type ProductSort } from '../../types/product.ts';

interface ShopFiltersProps {
  category: string;
  minPrice: string;
  maxPrice: string;
  sort: ProductSort;
  hasActiveFilters: boolean;
  onCategoryChange: (category: string) => void;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  onSortChange: (sort: ProductSort) => void;
  onReset: () => void;
}

export default function ShopFilters({
  category,
  minPrice,
  maxPrice,
  sort,
  hasActiveFilters,
  onCategoryChange,
  onMinPriceChange,
  onMaxPriceChange,
  onSortChange,
  onReset,
}: ShopFiltersProps) {
  return (
    <div className="space-y-6 rounded-xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider text-heading">Filters</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-soft cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        )}
      </div>

      {/* Sort */}
      <div>
        <label htmlFor="sort-select" className="block text-xs font-medium text-muted">
          Sort By
        </label>
        <select
          id="sort-select"
          value={sort}
          onChange={(e) => onSortChange(e.target.value as ProductSort)}
          className="mt-2 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-heading focus:border-brand focus:outline-none"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      {/* Categories */}
      <div>
        <span className="block text-xs font-medium text-muted">Category</span>
        <div className="mt-2 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => onCategoryChange('')}
            className={`w-full rounded-lg px-3 py-1.5 text-left text-sm transition cursor-pointer ${
              category === ''
                ? 'bg-brand font-semibold text-heading'
                : 'text-muted hover:bg-surface-elevated hover:text-heading'
            }`}
          >
            All Categories
          </button>
          {PRODUCT_CATEGORIES.map((item) => {
            const active = category.toLowerCase() === item.toLowerCase();
            return (
              <button
                key={item}
                type="button"
                onClick={() => onCategoryChange(item)}
                className={`w-full rounded-lg px-3 py-1.5 text-left text-sm transition cursor-pointer ${
                  active
                    ? 'bg-brand font-semibold text-heading'
                    : 'text-muted hover:bg-surface-elevated hover:text-heading'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price range */}
      <div>
        <span className="block text-xs font-medium text-muted">Price Range (₹)</span>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="min-price" className="sr-only">
              Minimum price
            </label>
            <input
              id="min-price"
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="Min ₹"
              value={minPrice}
              onChange={(e) => onMinPriceChange(e.target.value)}
              className="w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-heading placeholder-muted focus:border-brand focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="max-price" className="sr-only">
              Maximum price
            </label>
            <input
              id="max-price"
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="Max ₹"
              value={maxPrice}
              onChange={(e) => onMaxPriceChange(e.target.value)}
              className="w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-heading placeholder-muted focus:border-brand focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

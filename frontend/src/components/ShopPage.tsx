import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  RotateCcw,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { DEFAULT_FILTER_TAGS } from '../constants/catalog';
import { Category, Product, SortOption } from '../types';
import { ProductCard } from './ProductCard';

interface ShopPageProps {
  products: Product[];
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  selectedCategoryId: string;
  minPrice: number;
  maxPrice: number;
  minRating: number;
  selectedTags: string[];
  sortBy: SortOption;
  searchQuery: string;
  cartProductIds: Set<string>;
  wishlistIds: Set<string>;
  onCategoryChange: (categoryId: string) => void;
  onPriceChange: (min: number, max: number) => void;
  onRatingChange: (rating: number) => void;
  onToggleTag: (tag: string) => void;
  onSortChange: (sort: SortOption) => void;
  onResetFilters: () => void;
  onRetry: () => void;
  onNavigateHome: () => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: Product) => void;
  onOpenProduct: (product: Product) => void;
}

export const ShopPage: React.FC<ShopPageProps> = ({
  products,
  categories,
  isLoading,
  error,
  selectedCategoryId,
  minPrice,
  maxPrice,
  minRating,
  selectedTags,
  sortBy,
  searchQuery,
  cartProductIds,
  wishlistIds,
  onCategoryChange,
  onPriceChange,
  onRatingChange,
  onToggleTag,
  onSortChange,
  onResetFilters,
  onRetry,
  onNavigateHome,
  onAddToCart,
  onToggleWishlist,
  onQuickView,
  onOpenProduct,
}) => {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState({
    categories: true,
    price: true,
    rating: true,
    tags: true,
  });

  const toggleGroup = (key: keyof typeof openGroups) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const availableTags = useMemo(() => {
    const tagSet = new Set<string>(DEFAULT_FILTER_TAGS);
    products.forEach((p) => p.tags.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet);
  }, [products]);

  const activeCategoryName =
    selectedCategoryId === 'all'
      ? 'All Categories'
      : categories.find((c) => c.id === selectedCategoryId)?.name || 'Catalog';

  const hasActiveFilters =
    selectedCategoryId !== 'all' ||
    minPrice > 0 ||
    maxPrice < 100 ||
    minRating > 0 ||
    selectedTags.length > 0 ||
    searchQuery.trim() !== '';

  const totalCatalogCount = categories.reduce((sum, c) => sum + c.productCount, 0);

  const SidebarContent = (
    <div className="space-y-6">
      {/* Categories Filter */}
      <div className="border-b border-[#E6E6E6] pb-5">
        <button
          type="button"
          onClick={() => toggleGroup('categories')}
          className="w-full flex items-center justify-between text-left mb-3"
        >
          <span className="font-display text-base font-semibold text-[#1A1A1A]">
            All Categories
          </span>
          {openGroups.categories ? (
            <ChevronUp className="w-4 h-4 text-[#666666]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#666666]" />
          )}
        </button>

        {openGroups.categories && (
          <ul className="space-y-2">
            <li>
              <label className="flex items-center justify-between gap-2 cursor-pointer text-sm py-1">
                <span className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="category-filter"
                    checked={selectedCategoryId === 'all'}
                    onChange={() => onCategoryChange('all')}
                    className="accent-[#00B207] w-4 h-4"
                  />
                  <span
                    className={
                      selectedCategoryId === 'all'
                        ? 'font-semibold text-[#1A1A1A]'
                        : 'text-[#666666] hover:text-[#1A1A1A]'
                    }
                  >
                    All Items
                  </span>
                </span>
                <span className="text-xs text-[#666666] tabular-nums">
                  ({totalCatalogCount})
                </span>
              </label>
            </li>
            {categories.map((cat) => (
              <li key={cat.id}>
                <label className="flex items-center justify-between gap-2 cursor-pointer text-sm py-1">
                  <span className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="category-filter"
                      checked={selectedCategoryId === cat.id}
                      onChange={() => onCategoryChange(cat.id)}
                      className="accent-[#00B207] w-4 h-4"
                    />
                    <span
                      className={
                        selectedCategoryId === cat.id
                          ? 'font-semibold text-[#1A1A1A]'
                          : 'text-[#666666] hover:text-[#1A1A1A]'
                      }
                    >
                      {cat.name}
                    </span>
                  </span>
                  <span className="text-xs text-[#666666] tabular-nums">
                    ({cat.productCount})
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Price Range Filter */}
      <div className="border-b border-[#E6E6E6] pb-5">
        <button
          type="button"
          onClick={() => toggleGroup('price')}
          className="w-full flex items-center justify-between text-left mb-3"
        >
          <span className="font-display text-base font-semibold text-[#1A1A1A]">
            Price Range
          </span>
          {openGroups.price ? (
            <ChevronUp className="w-4 h-4 text-[#666666]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#666666]" />
          )}
        </button>

        {openGroups.price && (
          <div className="space-y-3">
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={maxPrice}
              onChange={(e) => onPriceChange(minPrice, Number(e.target.value))}
              aria-label="Maximum price filter"
              className="w-full accent-[#00B207] cursor-pointer"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#666666] mb-1">
                  Min ($)
                </label>
                <input
                  type="number"
                  min={0}
                  max={maxPrice}
                  value={minPrice}
                  onChange={(e) =>
                    onPriceChange(
                      Math.max(0, Math.min(Number(e.target.value) || 0, maxPrice)),
                      maxPrice
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-sm border border-[#E6E6E6] rounded-md tabular-nums focus:border-[#00B207] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#666666] mb-1">
                  Max ($)
                </label>
                <input
                  type="number"
                  min={minPrice}
                  max={250}
                  value={maxPrice}
                  onChange={(e) =>
                    onPriceChange(
                      minPrice,
                      Math.max(minPrice, Number(e.target.value) || 100)
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-sm border border-[#E6E6E6] rounded-md tabular-nums focus:border-[#00B207] focus:outline-none"
                />
              </div>
            </div>
            <p className="text-xs text-[#666666] tabular-nums">
              Price: <span className="font-semibold text-[#1A1A1A]">${minPrice} – ${maxPrice}</span>
            </p>
          </div>
        )}
      </div>

      {/* Star Rating Filter */}
      <div className="border-b border-[#E6E6E6] pb-5">
        <button
          type="button"
          onClick={() => toggleGroup('rating')}
          className="w-full flex items-center justify-between text-left mb-3"
        >
          <span className="font-display text-base font-semibold text-[#1A1A1A]">
            Rating
          </span>
          {openGroups.rating ? (
            <ChevronUp className="w-4 h-4 text-[#666666]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#666666]" />
          )}
        </button>

        {openGroups.rating && (
          <ul className="space-y-2">
            {[4.9, 4.5, 4.0, 3.0, 1.0].map((ratingValue) => {
              const label =
                ratingValue === 4.9
                  ? '5.0'
                  : `${ratingValue.toFixed(1)} & up`;
              const displayStars = Math.round(ratingValue);
              return (
                <li key={ratingValue}>
                  <label className="flex items-center gap-2.5 cursor-pointer py-1 text-sm">
                    <input
                      type="checkbox"
                      checked={minRating === ratingValue}
                      onChange={() =>
                        onRatingChange(minRating === ratingValue ? 0 : ratingValue)
                      }
                      className="accent-[#00B207] w-4 h-4 rounded"
                    />
                    <span className="flex items-center gap-0.5 text-[#FF8A00]">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5"
                          fill={idx < displayStars ? 'currentColor' : 'none'}
                        />
                      ))}
                    </span>
                    <span className="text-xs text-[#1A1A1A] tabular-nums">
                      {label}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Popular Tags Filter */}
      <div>
        <button
          type="button"
          onClick={() => toggleGroup('tags')}
          className="w-full flex items-center justify-between text-left mb-3"
        >
          <span className="font-display text-base font-semibold text-[#1A1A1A]">
            Popular Tags
          </span>
          {openGroups.tags ? (
            <ChevronUp className="w-4 h-4 text-[#666666]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#666666]" />
          )}
        </button>

        {openGroups.tags && (
          <div className="flex flex-wrap gap-2">
            {availableTags.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onToggleTag(tag)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors border ${
                    active
                      ? 'bg-[#00B207] border-[#00B207] text-white'
                      : 'bg-[#F7F8F7] border-[#E6E6E6] text-[#1A1A1A] hover:border-[#00B207]'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <main>
      {/* Breadcrumb Bar */}
      <div className="border-b border-[#E6E6E6] bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center gap-2 text-xs text-[#666666]">
          <button
            type="button"
            onClick={onNavigateHome}
            className="hover:text-[#00B207] transition-colors"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span>Shop</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#00B207] font-medium">{activeCategoryName}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6E6E6] mb-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#00B207] text-white text-sm font-semibold min-h-[40px]"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filter</span>
            </button>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#1A1A1A]">
                {activeCategoryName}
              </h1>
              {searchQuery.trim() !== '' && (
                <p className="text-xs text-[#666666] mt-0.5">
                  Search results for &ldquo;{searchQuery}&rdquo;
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4">
            <span className="text-sm text-[#666666] tabular-nums">
              <strong className="text-[#1A1A1A] font-semibold">
                {products.length}
              </strong>{' '}
              {products.length === 1 ? 'Result' : 'Results'} Found
            </span>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-sm text-[#666666]">
                Sort by:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="px-3 py-2 text-sm border border-[#E6E6E6] rounded-md bg-white text-[#1A1A1A] focus:border-[#00B207] focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Top Rated</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>
          </div>
        </div>

        {/* Mobile Quick Category Strip */}
        <div className="lg:hidden -mx-4 px-4 pb-4 mb-5 flex items-center gap-2 overflow-x-auto snap-x snap-mandatory border-b border-[#E6E6E6]">
          <button
            type="button"
            onClick={() => onCategoryChange('all')}
            className={`snap-start shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors min-h-[38px] ${
              selectedCategoryId === 'all'
                ? 'bg-[#00B207] border-[#00B207] text-white'
                : 'bg-white border-[#E6E6E6] text-[#1A1A1A]'
            }`}
          >
            All ({totalCatalogCount})
          </button>
          {categories.map((cat) => {
            const isSelected = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id)}
                className={`snap-start shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors min-h-[38px] whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#00B207] border-[#00B207] text-white'
                    : 'bg-white border-[#E6E6E6] text-[#1A1A1A]'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Active Filters Strip */}
        <AnimatePresence>
          {hasActiveFilters && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center justify-between gap-3 mb-6 px-4 py-3 rounded-lg bg-[#F7F8F7] border border-[#E6E6E6]"
            >
              <div className="text-xs text-[#666666] flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[#1A1A1A]">Active Filters:</span>
                {selectedCategoryId !== 'all' && <span>{activeCategoryName}</span>}
                {(minPrice > 0 || maxPrice < 100) && (
                  <span>
                    · ${minPrice}–${maxPrice}
                  </span>
                )}
                {minRating > 0 && <span>· {minRating}+ Stars</span>}
                {selectedTags.map((tag) => (
                  <span key={tag}>· {tag}</span>
                ))}
                {searchQuery.trim() !== '' && <span>· &ldquo;{searchQuery}&rdquo;</span>}
              </div>
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00B207] hover:text-[#008A05]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sidebar + Product Grid */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block w-72 shrink-0 border border-[#E6E6E6] rounded-lg p-5 bg-white">
            {SidebarContent}
          </aside>

          {/* Main Product Catalog Grid */}
          <div className="flex-1 w-full">
            {error ? (
              <div className="border border-[#E6E6E6] rounded-lg p-10 text-center bg-[#FAFAFA]">
                <p className="text-sm font-medium text-[#1A1A1A] mb-3">{error}</p>
                <button
                  type="button"
                  onClick={onRetry}
                  className="px-5 py-2.5 rounded-md bg-[#00B207] text-white text-sm font-semibold hover:bg-[#008A05]"
                >
                  Retry Loading Catalog
                </button>
              </div>
            ) : isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="border border-[#E6E6E6] rounded-lg overflow-hidden bg-white animate-pulse"
                  >
                    <div className="aspect-[4/3] bg-[#F2F2F2]" />
                    <div className="p-4 space-y-3">
                      <div className="h-3 w-24 bg-[#F2F2F2] rounded" />
                      <div className="h-4 w-3/4 bg-[#F2F2F2] rounded" />
                      <div className="h-8 w-full bg-[#F2F2F2] rounded mt-4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="border border-[#E6E6E6] rounded-lg p-12 text-center bg-white">
                <h2 className="font-display text-lg font-semibold text-[#1A1A1A] mb-2">
                  No matching items found
                </h2>
                <p className="text-sm text-[#666666] mb-5 max-w-md mx-auto">
                  Try widening your price range, clearing selected dietary tags, or browsing all categories.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="px-5 py-2.5 rounded-md bg-[#00B207] text-white text-sm font-semibold hover:bg-[#008A05]"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6"
              >
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isInCart={cartProductIds.has(product.id)}
                    isWishlisted={wishlistIds.has(product.id)}
                    onAddToCart={onAddToCart}
                    onToggleWishlist={onToggleWishlist}
                    onQuickView={onQuickView}
                    onOpenProduct={onOpenProduct}
                  />
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/45"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-5 shadow-xl"
            >
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E6E6E6]">
                <h2 className="font-display text-lg font-bold text-[#1A1A1A]">
                  Filter Menu
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="p-2 rounded-md hover:bg-[#F5F5F5] min-h-[40px] min-w-[40px] flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {SidebarContent}
              <div className="mt-6 pt-4 border-t border-[#E6E6E6] flex gap-3">
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="flex-1 py-2.5 border border-[#E6E6E6] rounded-md text-sm font-semibold text-[#1A1A1A] min-h-[42px]"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="flex-1 py-2.5 bg-[#00B207] text-white rounded-md text-sm font-semibold min-h-[42px]"
                >
                  Show Results
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
};

import React from 'react';
import {
  Apple,
  ArrowRight,
  CupSoda,
  Dumbbell,
  Headphones,
  Leaf,
  PackageCheck,
  Salad,
  ShieldCheck,
  Sparkles,
  Truck,
  Utensils,
  Wheat,
} from 'lucide-react';
import { motion } from 'motion/react';
import { EDITORIAL_IMAGES } from '../constants/catalog';
import { Category, Product } from '../types';
import { ProductCard } from './ProductCard';
import { SafeImage } from './SafeImage';

interface HomePageProps {
  categories: Category[];
  featuredProducts: Product[];
  isLoading: boolean;
  error: string | null;
  cartProductIds: Set<string>;
  wishlistIds: Set<string>;
  onRetry: () => void;
  onShopAll: () => void;
  onSelectCategory: (categoryId: string) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: Product) => void;
  onOpenProduct: (product: Product) => void;
}

const CATEGORY_ICONS: Record<Category['iconKey'], React.ReactNode> = {
  produce: <Apple className="w-4 h-4 sm:w-5 sm:h-5" />,
  bowls: <Utensils className="w-4 h-4 sm:w-5 sm:h-5" />,
  salads: <Salad className="w-4 h-4 sm:w-5 sm:h-5" />,
  drinks: <CupSoda className="w-4 h-4 sm:w-5 sm:h-5" />,
  protein: <Dumbbell className="w-4 h-4 sm:w-5 sm:h-5" />,
  snacks: <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />,
  pantry: <Wheat className="w-4 h-4 sm:w-5 sm:h-5" />,
};

export const HomePage: React.FC<HomePageProps> = ({
  categories,
  featuredProducts,
  isLoading,
  error,
  cartProductIds,
  wishlistIds,
  onRetry,
  onShopAll,
  onSelectCategory,
  onAddToCart,
  onToggleWishlist,
  onQuickView,
  onOpenProduct,
}) => {
  const bowlsCategory = categories.find(
    (c) =>
      c.slug.toLowerCase().includes('bowl') ||
      c.name.toLowerCase().includes('bowl')
  );
  const drinksCategory = categories.find(
    (c) =>
      c.slug.toLowerCase().includes('drink') ||
      c.slug.toLowerCase().includes('juice') ||
      c.name.toLowerCase().includes('drink')
  );

  return (
    <main>
      {/* Hero Section + Side Promotional Cards */}
      <section className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
          {/* Primary Hero Banner */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 relative rounded-xl overflow-hidden border border-[#E6E6E6] min-h-[320px] sm:min-h-[420px] flex items-center"
          >
            <SafeImage
              src={EDITORIAL_IMAGES.heroMarket}
              alt="Fresh organic nourish bowls, citrus, and heirloom produce on a marble counter"
              fallbackTitle="Fresh Organic Market"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#1A1A1A]/88 via-[#1A1A1A]/65 to-[#1A1A1A]/20"
              aria-hidden="true"
            />
            <div className="relative z-10 p-5 sm:p-10 lg:p-12 max-w-xl text-white">
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#7AE582] mb-2.5 sm:mb-3">
                Fresh Organic Kitchen &amp; Grocer
              </p>
              <h1 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-bold leading-[1.14] tracking-tight mb-3 sm:mb-4 [text-wrap:balance]">
                Fresh &amp; Healthy Organic Food Delivered Daily
              </h1>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed mb-5 sm:mb-6 max-w-md">
                Chef-prepared grain bowls, cold-pressed botanical tonics, and farm-picked organic produce delivered chilled to your door.
              </p>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={onShopAll}
                className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 rounded-md bg-[#00B207] hover:bg-[#008A05] text-white text-sm font-semibold transition-colors whitespace-nowrap min-h-[44px]"
              >
                <span>Shop Fresh Menu</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </motion.div>

          {/* Right Side Promotional Cards */}
          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -2 }}
              className="relative rounded-xl overflow-hidden border border-[#E6E6E6] min-h-[185px] sm:min-h-[205px] flex items-end group"
            >
              <SafeImage
                src={EDITORIAL_IMAGES.harvestBowl}
                alt="Seasonal quinoa and roasted sweet potato harvest bowl"
                fallbackTitle="Seasonal Healthy Picks"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/85 via-[#1A1A1A]/40 to-transparent"
                aria-hidden="true"
              />
              <div className="relative z-10 p-5 sm:p-6 w-full text-white">
                <p className="text-xs font-medium text-[#7AE582] mb-1">
                  Seasonal Kitchen Picks
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold leading-snug mb-2">
                  Warm Harvest Bowls
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    bowlsCategory ? onSelectCategory(bowlsCategory.id) : onShopAll()
                  }
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-[#7AE582] transition-colors min-h-[36px]"
                >
                  <span>Explore Bowls</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -2 }}
              className="relative rounded-xl overflow-hidden border border-[#E6E6E6] min-h-[185px] sm:min-h-[205px] flex items-end group"
            >
              <SafeImage
                src={EDITORIAL_IMAGES.coldPressedJuice}
                alt="Cold-pressed botanical green, ginger, and beet juice bottles"
                fallbackTitle="Daily Cold-Pressed Deals"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/85 via-[#1A1A1A]/40 to-transparent"
                aria-hidden="true"
              />
              <div className="relative z-10 p-5 sm:p-6 w-full text-white">
                <p className="text-xs font-medium text-[#7AE582] mb-1">
                  Cold-Pressed Selection
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold leading-snug mb-2">
                  Cold-Pressed Juice Trio
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    drinksCategory ? onSelectCategory(drinksCategory.id) : onShopAll()
                  }
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-[#7AE582] transition-colors min-h-[36px]"
                >
                  <span>Shop Drinks</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Trust / Value Strip */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5 sm:mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4 border border-[#E6E6E6] rounded-xl bg-white p-4 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#EDF8EE] text-[#00B207] flex items-center justify-center shrink-0">
              <Leaf className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-semibold text-[#1A1A1A]">
                100% Organic Quality
              </h3>
              <p className="text-[11px] sm:text-xs text-[#666666] mt-0.5">
                Harvested fresh from certified partner farms
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#EDF8EE] text-[#00B207] flex items-center justify-center shrink-0">
              <Truck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-semibold text-[#1A1A1A]">
                Fast Chilled Delivery
              </h3>
              <p className="text-[11px] sm:text-xs text-[#666666] mt-0.5">
                Free courier shipping on orders over $50
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#EDF8EE] text-[#00B207] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-semibold text-[#1A1A1A]">
                100% Secure Checkout
              </h3>
              <p className="text-[11px] sm:text-xs text-[#666666] mt-0.5">
                Encrypted payments and instant order receipts
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#EDF8EE] text-[#00B207] flex items-center justify-center shrink-0">
              <Headphones className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-semibold text-[#1A1A1A]">
                Dedicated Support
              </h3>
              <p className="text-[11px] sm:text-xs text-[#666666] mt-0.5">
                Nutrition &amp; order help 7 days a week
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Popular Categories */}
      <section className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="flex items-end justify-between gap-4 mb-5 sm:mb-6">
          <div>
            <h2 className="font-display text-xl sm:text-3xl font-bold text-[#1A1A1A] tracking-tight">
              Popular Categories
            </h2>
            <p className="text-xs sm:text-sm text-[#666666] mt-1">
              Browse freshly prepared meals and organic pantry staples by category
            </p>
          </div>
          <button
            type="button"
            onClick={onShopAll}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#00B207] hover:text-[#008A05] whitespace-nowrap shrink-0"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
            {Array.from({ length: 7 }).map((_, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg border border-[#E6E6E6] bg-white animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#F2F2F2] rounded-md mb-3" />
                <div className="h-3.5 w-20 bg-[#F2F2F2] rounded mx-auto" />
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="border border-[#E6E6E6] rounded-lg p-6 text-center bg-[#FAFAFA] text-sm text-[#666666]">
            No categories available yet. Administrators can publish categories from the Admin panel.
          </div>
        ) : (
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-3.5 px-3.5 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 sm:gap-4 sm:overflow-visible">
            {categories.map((category, idx) => (
              <motion.button
                key={category.id}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.25,
                  delay: idx * 0.03,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onSelectCategory(category.id)}
                className="snap-start shrink-0 w-36 sm:w-auto group flex flex-col items-center text-center p-3.5 sm:p-4 rounded-lg border border-[#E6E6E6] bg-white hover:border-[#00B207] hover:shadow-[0_6px_18px_rgba(0,178,7,0.08)] transition-colors"
              >
                <div className="w-full aspect-[4/3] rounded-md overflow-hidden bg-[#F7F8F7] mb-2.5 sm:mb-3 relative">
                  <SafeImage
                    src={category.image}
                    alt={category.name}
                    fallbackTitle={category.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute bottom-1.5 right-1.5 w-7 h-7 rounded-md bg-white/95 text-[#00B207] flex items-center justify-center shadow-xs">
                    {CATEGORY_ICONS[category.iconKey]}
                  </span>
                </div>
                <span className="text-xs sm:text-sm font-semibold text-[#1A1A1A] group-hover:text-[#008A05] transition-colors leading-snug">
                  {category.name}
                </span>
                <span className="text-[11px] sm:text-xs text-[#666666] mt-0.5 tabular-nums">
                  {category.productCount} {category.productCount === 1 ? 'item' : 'items'}
                </span>
              </motion.button>
            ))}
          </div>
        )}
      </section>

      {/* Featured / Trending Healthy Items */}
      <section className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 pb-14 sm:pb-16">
        <div className="flex items-end justify-between gap-4 mb-5 sm:mb-6">
          <div>
            <h2 className="font-display text-xl sm:text-3xl font-bold text-[#1A1A1A] tracking-tight">
              Featured Healthy Items
            </h2>
            <p className="text-xs sm:text-sm text-[#666666] mt-1">
              Customer favorites crafted daily with whole organic ingredients
            </p>
          </div>
          <button
            type="button"
            onClick={onShopAll}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#00B207] hover:text-[#008A05] whitespace-nowrap shrink-0"
          >
            <span>Browse Full Menu</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {error ? (
          <div className="border border-[#E6E6E6] rounded-lg p-8 text-center bg-[#FAFAFA]">
            <PackageCheck className="w-8 h-8 text-[#666666] mx-auto mb-2" />
            <p className="text-sm font-medium text-[#1A1A1A] mb-3">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="px-4 py-2 rounded-md bg-[#00B207] text-white text-sm font-semibold hover:bg-[#008A05]"
            >
              Retry Loading Menu
            </button>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="border border-[#E6E6E6] rounded-lg overflow-hidden bg-white animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#F2F2F2]" />
                <div className="p-4 space-y-3">
                  <div className="h-3 w-24 bg-[#F2F2F2] rounded" />
                  <div className="h-4 w-3/4 bg-[#F2F2F2] rounded" />
                  <div className="h-3 w-1/2 bg-[#F2F2F2] rounded" />
                  <div className="pt-3 border-t border-[#E6E6E6] flex justify-between">
                    <div className="h-5 w-14 bg-[#F2F2F2] rounded" />
                    <div className="h-8 w-24 bg-[#F2F2F2] rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="border border-[#E6E6E6] rounded-lg p-10 text-center bg-[#FAFAFA]">
            <PackageCheck className="w-8 h-8 text-[#00B207] mx-auto mb-2" />
            <h3 className="font-display text-base font-semibold text-[#1A1A1A] mb-1">
              No healthy meals published yet
            </h3>
            <p className="text-xs text-[#666666]">
              Check back soon or sign in as an administrator to add items to the Stayhe catalog.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredProducts.slice(0, 8).map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{
                  duration: 0.25,
                  delay: (idx % 4) * 0.04,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <ProductCard
                  product={product}
                  isInCart={cartProductIds.has(product.id)}
                  isWishlisted={wishlistIds.has(product.id)}
                  onAddToCart={onAddToCart}
                  onToggleWishlist={onToggleWishlist}
                  onQuickView={onQuickView}
                  onOpenProduct={onOpenProduct}
                />
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

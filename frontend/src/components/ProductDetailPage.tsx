import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronRight,
  Heart,
  Link2,
  Mail,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { stayheApi } from '../services/api';
import { Product, ProductReview } from '../types';
import { ProductCard } from './ProductCard';
import { SafeImage } from './SafeImage';

interface ProductDetailPageProps {
  product: Product | null;
  relatedProducts: Product[];
  cartProductIds: Set<string>;
  wishlistIds: Set<string>;
  isAuthenticated: boolean;
  onNavigateHome: () => void;
  onNavigateShop: (categoryId?: string) => void;
  onRequireAuth: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: Product) => void;
  onOpenProduct: (product: Product) => void;
  onProductUpdated: (updated: Product) => void;
}

type DetailTab = 'description' | 'additional' | 'reviews';

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  relatedProducts,
  cartProductIds,
  wishlistIds,
  isAuthenticated,
  onNavigateHome,
  onNavigateShop,
  onRequireAuth,
  onAddToCart,
  onToggleWishlist,
  onQuickView,
  onOpenProduct,
  onProductUpdated,
}) => {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailTab>('description');
  const [copiedLink, setCopiedLink] = useState(false);

  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSubmitError, setReviewSubmitError] = useState<string | null>(null);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    setSelectedImageIdx(0);
    setQuantity(1);
    setActiveTab('description');
    setReviewSubmitted(false);
    setReviewSubmitError(null);

    if (!product?.id) {
      setReviews([]);
      return;
    }

    let active = true;
    setReviewsLoading(true);
    setReviewsError(null);
    stayheApi
      .getProductReviews(product.id)
      .then((res) => {
        if (active) setReviews(res.data);
      })
      .catch((err) => {
        if (active) {
          setReviewsError(
            err instanceof Error ? err.message : 'Unable to load product reviews.'
          );
        }
      })
      .finally(() => {
        if (active) setReviewsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [product?.id]);

  if (!product) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="border border-[#E6E6E6] rounded-xl p-10 bg-white space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#1A1A1A]">
            Product Not Selected
          </h1>
          <p className="text-sm text-[#666666]">
            Browse the Stayhe menu to view full nutrition facts, ingredients, and customer reviews.
          </p>
          <button
            type="button"
            onClick={() => onNavigateShop()}
            className="px-6 py-2.5 rounded-full bg-[#00B207] hover:bg-[#008A05] text-white text-sm font-semibold"
          >
            Browse Menu
          </button>
        </div>
      </main>
    );
  }

  const isOutOfStock = !product.inStock;
  const isWishlisted = wishlistIds.has(product.id);
  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) * 100
        )
      : product.discountPercent && product.discountPercent > 0
      ? product.discountPercent
      : null;

  const additionalEntries = Object.entries(product.additionalInfo || {});

  const handleCopyShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    if (!reviewComment.trim()) return;

    setReviewSubmitting(true);
    setReviewSubmitError(null);
    setReviewSubmitted(false);
    try {
      await stayheApi.addProductReview(product.id, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      const [reviewsRes, refreshedProduct] = await Promise.all([
        stayheApi.getProductReviews(product.id),
        stayheApi.getProductById(product.id),
      ]);
      setReviews(reviewsRes.data);
      onProductUpdated(refreshedProduct.data);
      setReviewComment('');
      setReviewRating(5);
      setReviewSubmitted(true);
    } catch (err) {
      setReviewSubmitError(
        err instanceof Error ? err.message : 'Unable to submit review.'
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <main>
      {/* Breadcrumb */}
      <div className="border-b border-[#E6E6E6] bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center gap-2 text-xs text-[#666666] overflow-x-auto whitespace-nowrap">
          <button
            type="button"
            onClick={onNavigateHome}
            className="hover:text-[#00B207] transition-colors"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <button
            type="button"
            onClick={() => onNavigateShop()}
            className="hover:text-[#00B207] transition-colors"
          >
            Shop
          </button>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <button
            type="button"
            onClick={() => onNavigateShop(product.categoryId)}
            className="hover:text-[#00B207] transition-colors"
          >
            {product.categoryName}
          </button>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="text-[#00B207] font-medium truncate">
            {product.name}
          </span>
        </div>
      </div>

      {/* Main Product Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Gallery */}
          <div className="lg:col-span-6 flex flex-col-reverse sm:flex-row gap-4">
            {product.images.length > 1 && (
              <div className="flex sm:flex-col gap-3 shrink-0 overflow-x-auto sm:overflow-visible">
                {product.images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    aria-label={`View image ${idx + 1} of ${product.name}`}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors bg-[#F7F8F7] shrink-0 ${
                      selectedImageIdx === idx
                        ? 'border-[#00B207]'
                        : 'border-[#E6E6E6] hover:border-[#00B207]/60'
                    }`}
                  >
                    <SafeImage
                      src={img}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      fallbackTitle={product.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="flex-1 aspect-[4/3] rounded-xl overflow-hidden border border-[#E6E6E6] bg-[#F7F8F7]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${product.id}-${selectedImageIdx}`}
                  initial={{ opacity: 0.35, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.35 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-full"
                >
                  <SafeImage
                    src={product.images[selectedImageIdx] || product.images[0] || ''}
                    alt={product.name}
                    fallbackTitle={product.name}
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Right Product Info Panel */}
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1A1A] leading-tight">
                {product.name}
              </h1>
              <span
                className={`px-2.5 py-0.5 text-xs font-semibold rounded ${
                  isOutOfStock
                    ? 'bg-[#FDECEC] text-[#B42318]'
                    : 'bg-[#EDF8EE] text-[#008A05]'
                }`}
              >
                {isOutOfStock ? 'Out of Stock' : `In Stock (${product.stockCount})`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#666666] mb-5">
              <div className="flex items-center gap-1.5">
                <span className="flex items-center gap-0.5 text-[#FF8A00]">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-3.5 h-3.5"
                      fill={idx < Math.round(product.rating) ? 'currentColor' : 'none'}
                    />
                  ))}
                </span>
                <span className="tabular-nums text-[#1A1A1A] font-medium">
                  {product.rating.toFixed(1)}
                </span>
                <span className="tabular-nums">
                  ({Math.max(product.reviewCount, reviews.length)} Reviews)
                </span>
              </div>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                SKU: <strong className="text-[#1A1A1A]">{product.sku}</strong>
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3 pb-5 mb-5 border-b border-[#E6E6E6] tabular-nums">
              {product.originalPrice && (
                <span className="text-lg text-[#666666] line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
              <span className="text-3xl font-bold text-[#008A05]">
                ${product.price.toFixed(2)}
              </span>
              {discountPercent && (
                <span className="px-2.5 py-0.5 rounded bg-[#EA4B48]/10 text-[#EA4B48] text-xs font-semibold">
                  {discountPercent}% Off
                </span>
              )}
              <span className="text-xs text-[#666666]">({product.unit})</span>
            </div>

            <p className="text-sm sm:text-base text-[#666666] leading-relaxed mb-6">
              {product.shortDescription}
            </p>

            {/* Quantity Stepper + Add to Cart + Wishlist */}
            <div className="flex flex-wrap items-center gap-3 pb-6 mb-6 border-b border-[#E6E6E6]">
              <div className="inline-flex items-center border border-[#E6E6E6] rounded-full p-1 bg-white">
                <button
                  type="button"
                  disabled={isOutOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-9 h-9 rounded-full bg-[#F7F8F7] hover:bg-[#E6E6E6] flex items-center justify-center text-[#1A1A1A] disabled:opacity-40 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums text-[#1A1A1A]">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={isOutOfStock || quantity >= product.stockCount}
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stockCount || q + 1, q + 1))
                  }
                  aria-label="Increase quantity"
                  className="w-9 h-9 rounded-full bg-[#F7F8F7] hover:bg-[#E6E6E6] flex items-center justify-center text-[#1A1A1A] disabled:opacity-40 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                disabled={isOutOfStock}
                onClick={() => onAddToCart(product, quantity)}
                className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#00B207] hover:bg-[#008A05] disabled:bg-[#E6E6E6] disabled:text-[#666666] text-white text-sm font-semibold transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{isOutOfStock ? 'Currently Unavailable' : 'Add to Cart'}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`w-12 h-12 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                  isWishlisted
                    ? 'bg-[#EDF8EE] border-[#00B207] text-[#008A05]'
                    : 'border-[#E6E6E6] text-[#1A1A1A] hover:border-[#00B207] hover:text-[#00B207]'
                }`}
              >
                <Heart
                  className="w-5 h-5"
                  fill={isWishlisted ? 'currentColor' : 'none'}
                />
              </motion.button>
            </div>

            {/* Category, Tags & Share */}
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#1A1A1A]">Category:</span>
                <button
                  type="button"
                  onClick={() => onNavigateShop(product.categoryId)}
                  className="text-[#666666] hover:text-[#00B207] transition-colors"
                >
                  {product.categoryName}
                </button>
              </div>

              {product.tags.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-[#1A1A1A]">Tags:</span>
                  <span className="text-[#666666]">{product.tags.join(' · ')}</span>
                </div>
              )}

              <div className="flex items-center gap-3 pt-1">
                <span className="font-semibold text-[#1A1A1A]">Share Item:</span>
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E6E6E6] text-xs font-medium text-[#1A1A1A] hover:border-[#00B207] hover:text-[#00B207] transition-colors"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#00B207]" />
                      <span>Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="w-3.5 h-3.5" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
                <a
                  href={`mailto:?subject=${encodeURIComponent(product.name)}&body=${encodeURIComponent(
                    `Check out ${product.name} on Stayhe: ${product.shortDescription}`
                  )}`}
                  className="w-8 h-8 rounded-full border border-[#E6E6E6] flex items-center justify-center text-[#666666] hover:border-[#00B207] hover:text-[#00B207] transition-colors"
                  aria-label="Share via email"
                >
                  <Mail className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={handleCopyShare}
                  aria-label="Share product"
                  className="w-8 h-8 rounded-full border border-[#E6E6E6] flex items-center justify-center text-[#666666] hover:border-[#00B207] hover:text-[#00B207] transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tabbed Information Section */}
        <div className="mt-12 sm:mt-14 border-t border-[#E6E6E6]">
          <div
            role="tablist"
            aria-label="Product specifications"
            className="flex items-center justify-start sm:justify-center gap-6 sm:gap-10 border-b border-[#E6E6E6] overflow-x-auto px-1"
          >
            {(
              [
                { id: 'description', label: 'Descriptions' },
                { id: 'additional', label: 'Additional Information' },
                {
                  id: 'reviews',
                  label: `Customer Feedback (${Math.max(product.reviewCount, reviews.length)})`,
                },
              ] as { id: DetailTab; label: string }[]
            ).map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative py-4 text-sm font-semibold whitespace-nowrap transition-colors shrink-0 ${
                    isActive
                      ? 'text-[#1A1A1A]'
                      : 'text-[#666666] hover:text-[#1A1A1A]'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <motion.span
                      layoutId="pdp-tab-underline"
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00B207]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="py-8 max-w-4xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeTab === 'description' && (
                  <div className="space-y-4 text-sm sm:text-base text-[#666666] leading-relaxed">
                    <p>{product.fullDescription}</p>
                    {product.nutrition.summary && (
                      <p className="text-sm text-[#1A1A1A] bg-[#F7F8F7] border border-[#E6E6E6] rounded-lg p-4">
                        {product.nutrition.summary}
                      </p>
                    )}
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-sm text-[#1A1A1A]">
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#00B207] shrink-0" />
                        <span>Zero refined sugars or artificial preservatives</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#00B207] shrink-0" />
                        <span>Packed fresh in recyclable, food-safe containers</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#00B207] shrink-0" />
                        <span>Chilled courier delivery straight to your door</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#00B207] shrink-0" />
                        <span>Sourced from verified organic local farms</span>
                      </li>
                    </ul>
                  </div>
                )}

                {activeTab === 'additional' && (
                  <div className="border border-[#E6E6E6] rounded-lg overflow-hidden">
                    <table className="w-full text-sm text-left">
                      <tbody className="divide-y divide-[#E6E6E6]">
                        <tr>
                          <th className="py-3 px-4 font-semibold text-[#1A1A1A] bg-[#FAFAFA] w-36 sm:w-48">
                            Serving Size
                          </th>
                          <td className="py-3 px-4 text-[#666666] tabular-nums">
                            {product.nutrition.servingSize}
                          </td>
                        </tr>
                        <tr>
                          <th className="py-3 px-4 font-semibold text-[#1A1A1A] bg-[#FAFAFA]">
                            Calories
                          </th>
                          <td className="py-3 px-4 text-[#666666] tabular-nums">
                            {product.nutrition.calories}
                          </td>
                        </tr>
                        <tr>
                          <th className="py-3 px-4 font-semibold text-[#1A1A1A] bg-[#FAFAFA]">
                            Protein / Carbs / Fat
                          </th>
                          <td className="py-3 px-4 text-[#666666] tabular-nums">
                            {product.nutrition.protein} Protein · {product.nutrition.carbs} Carbs ·{' '}
                            {product.nutrition.fat} Fat
                          </td>
                        </tr>
                        <tr>
                          <th className="py-3 px-4 font-semibold text-[#1A1A1A] bg-[#FAFAFA]">
                            Dietary Fiber
                          </th>
                          <td className="py-3 px-4 text-[#666666] tabular-nums">
                            {product.nutrition.fiber}
                          </td>
                        </tr>
                        {additionalEntries.map(([key, value]) => (
                          <tr key={key}>
                            <th className="py-3 px-4 font-semibold text-[#1A1A1A] bg-[#FAFAFA] capitalize">
                              {key}
                            </th>
                            <td className="py-3 px-4 text-[#666666]">{value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <div className="space-y-8">
                    {reviewsLoading ? (
                      <p className="text-sm text-[#666666]">Loading reviews...</p>
                    ) : reviewsError ? (
                      <p className="text-sm text-[#B42318]">{reviewsError}</p>
                    ) : reviews.length === 0 ? (
                      <p className="text-sm text-[#666666]">
                        No reviews yet for this item. Be the first to share your experience below.
                      </p>
                    ) : (
                      <div className="space-y-5">
                        {reviews.map((rev) => (
                          <div
                            key={rev.id}
                            className="pb-5 border-b border-[#E6E6E6] last:border-b-0"
                          >
                            <div className="flex items-center justify-between gap-4 mb-2">
                              <div>
                                <p className="text-sm font-semibold text-[#1A1A1A]">
                                  {rev.author}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="flex items-center gap-0.5 text-[#FF8A00]">
                                    {Array.from({ length: 5 }).map((_, idx) => (
                                      <Star
                                        key={idx}
                                        className="w-3.5 h-3.5"
                                        fill={idx < rev.rating ? 'currentColor' : 'none'}
                                      />
                                    ))}
                                  </span>
                                  {rev.verifiedPurchase && (
                                    <span className="text-xs text-[#008A05]">
                                      · Stayhe Member
                                    </span>
                                  )}
                                </div>
                              </div>
                              <span className="text-xs text-[#666666]">{rev.date}</span>
                            </div>
                            <p className="text-sm text-[#666666] leading-relaxed">
                              {rev.comment}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add Review Form */}
                    {!isAuthenticated ? (
                      <div className="p-6 rounded-lg border border-[#E6E6E6] bg-[#FAFAFA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <h3 className="font-display text-base font-semibold text-[#1A1A1A]">
                            Sign in to leave feedback
                          </h3>
                          <p className="text-xs text-[#666666] mt-0.5">
                            Customer reviews are verified against your Stayhe account.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={onRequireAuth}
                          className="px-5 py-2.5 rounded-full bg-[#00B207] hover:bg-[#008A05] text-white text-xs font-semibold shrink-0"
                        >
                          Sign In to Review
                        </button>
                      </div>
                    ) : (
                      <form
                        onSubmit={handleAddReview}
                        className="p-6 rounded-lg border border-[#E6E6E6] bg-[#FAFAFA] space-y-4"
                      >
                        <h3 className="font-display text-base font-semibold text-[#1A1A1A]">
                          Leave Customer Feedback
                        </h3>
                        {reviewSubmitted && (
                          <p className="text-xs font-medium text-[#008A05] bg-[#EDF8EE] px-3 py-2 rounded">
                            Thank you! Your review has been saved.
                          </p>
                        )}
                        {reviewSubmitError && (
                          <p className="text-xs font-medium text-[#B42318] bg-[#FDECEC] px-3 py-2 rounded">
                            {reviewSubmitError}
                          </p>
                        )}
                        <div>
                          <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                            Rating
                          </label>
                          <select
                            value={reviewRating}
                            onChange={(e) => setReviewRating(Number(e.target.value))}
                            className="w-full sm:w-64 px-3 py-2 text-sm border border-[#E6E6E6] rounded-md bg-white focus:border-[#00B207] focus:outline-none"
                          >
                            <option value={5}>5 Stars — Excellent</option>
                            <option value={4}>4 Stars — Very Good</option>
                            <option value={3}>3 Stars — Good</option>
                            <option value={2}>2 Stars — Fair</option>
                            <option value={1}>1 Star — Needs Work</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                            Review Comment
                          </label>
                          <textarea
                            required
                            rows={3}
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            placeholder="Share freshness, taste, or portion notes..."
                            className="w-full px-3 py-2 text-sm border border-[#E6E6E6] rounded-md bg-white focus:border-[#00B207] focus:outline-none"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={reviewSubmitting}
                          className="px-5 py-2.5 rounded-md bg-[#00B207] hover:bg-[#008A05] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                        >
                          {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-12 pt-10 border-t border-[#E6E6E6]">
            <h2 className="font-display text-2xl font-bold text-[#1A1A1A] text-center mb-8">
              Related Products
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.slice(0, 4).map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  isInCart={cartProductIds.has(item.id)}
                  isWishlisted={wishlistIds.has(item.id)}
                  onAddToCart={(p) => onAddToCart(p, 1)}
                  onToggleWishlist={onToggleWishlist}
                  onQuickView={onQuickView}
                  onOpenProduct={onOpenProduct}
                />
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
};

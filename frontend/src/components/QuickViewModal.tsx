import React, { useState } from 'react';
import { Heart, Minus, Plus, ShoppingBag, Star, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Product } from '../types';
import { SafeImage } from './SafeImage';

interface QuickViewModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
  onViewFullProduct: (product: Product) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  isWishlisted,
  onClose,
  onAddToCart,
  onToggleWishlist,
  onViewFullProduct,
}) => {
  const [quantity, setQuantity] = useState(1);

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view ${product.name}`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-black/50"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-xl border border-[#E6E6E6] shadow-2xl grid grid-cols-1 md:grid-cols-2"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick view"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white border border-[#E6E6E6] flex items-center justify-center text-[#1A1A1A] hover:border-[#00B207] hover:text-[#00B207]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="aspect-[4/3] md:aspect-auto bg-[#F7F8F7]">
              <SafeImage
                src={product.images[0]}
                alt={product.name}
                fallbackTitle={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-5 sm:p-6 flex flex-col">
              <span className="text-xs font-medium text-[#666666] mb-1">
                {product.categoryName} · SKU: {product.sku}
              </span>
              <h2 className="font-display text-xl font-bold text-[#1A1A1A] mb-2">
                {product.name}
              </h2>

              <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center gap-0.5 text-[#FF8A00]">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-4 h-4"
                      fill={
                        idx < Math.round(product.rating) ? 'currentColor' : 'none'
                      }
                    />
                  ))}
                </div>
                <span className="text-xs text-[#666666] tabular-nums">
                  {product.rating.toFixed(1)} ({product.reviewCount} reviews)
                </span>
              </div>

              <div className="flex items-baseline gap-2.5 pb-4 mb-4 border-b border-[#E6E6E6] tabular-nums">
                <span className="text-2xl font-bold text-[#008A05]">
                  ${product.price.toFixed(2)}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-[#666666] line-through">
                    ${product.originalPrice.toFixed(2)}
                  </span>
                )}
                <span className="text-xs text-[#666666]">/ {product.unit}</span>
              </div>

              <p className="text-sm text-[#666666] leading-relaxed mb-5">
                {product.shortDescription}
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-auto">
                <div className="inline-flex items-center border border-[#E6E6E6] rounded-md">
                  <button
                    type="button"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-2.5 text-[#1A1A1A] hover:bg-[#F7F8F7] disabled:opacity-40"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="p-2.5 text-[#1A1A1A] hover:bg-[#F7F8F7]"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <motion.button
                  type="button"
                  whileTap={!product.inStock ? undefined : { scale: 0.97 }}
                  disabled={!product.inStock}
                  onClick={() => {
                    onAddToCart(product, quantity);
                    onClose();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#00B207] hover:bg-[#008A05] disabled:bg-[#E6E6E6] disabled:text-[#666666] text-white text-sm font-semibold transition-colors min-h-[42px]"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{!product.inStock ? 'Out of Stock' : 'Add to Cart'}</span>
                </motion.button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                  className={`p-2.5 rounded-md border transition-colors min-w-[42px] min-h-[42px] flex items-center justify-center ${
                    isWishlisted
                      ? 'bg-[#EDF8EE] border-[#00B207] text-[#008A05]'
                      : 'border-[#E6E6E6] text-[#1A1A1A] hover:border-[#00B207]'
                  }`}
                >
                  <Heart
                    className="w-4 h-4"
                    fill={isWishlisted ? 'currentColor' : 'none'}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onViewFullProduct(product);
                  onClose();
                }}
                className="mt-4 text-xs font-semibold text-[#00B207] hover:text-[#008A05] text-left"
              >
                View full nutrition &amp; product details
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

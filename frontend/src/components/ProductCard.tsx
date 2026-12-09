import React from 'react';
import { Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { Product } from '../types';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  isInCart: boolean;
  isWishlisted: boolean;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: Product) => void;
  onOpenProduct: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isInCart,
  isWishlisted,
  onAddToCart,
  onToggleWishlist,
  onQuickView,
  onOpenProduct,
}) => {
  const isOutOfStock = !product.inStock;

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col bg-white border border-[#E6E6E6] rounded-lg overflow-hidden transition-colors duration-200 hover:border-[#00B207] hover:shadow-[0_10px_26px_rgba(0,178,7,0.09)]"
    >
      {/* Product Image Area */}
      <div className="relative aspect-[4/3] bg-[#F7F8F7] overflow-hidden">
        <button
          type="button"
          onClick={() => onOpenProduct(product)}
          className="w-full h-full block text-left focus-visible:outline-2 focus-visible:outline-[#00B207]"
          aria-label={`View ${product.name}`}
        >
          <SafeImage
            src={product.images[0]}
            alt={product.name}
            fallbackTitle={product.name}
            className={`w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04] ${
              isOutOfStock ? 'opacity-65 grayscale-[25%]' : ''
            }`}
          />
        </button>

        {/* Single clean corner tag */}
        {product.statusTag && (
          <span
            className={`absolute top-2.5 left-2.5 sm:top-3 sm:left-3 px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded ${
              isOutOfStock
                ? 'bg-[#1A1A1A] text-white'
                : product.statusTag.toLowerCase().includes('sale')
                ? 'bg-[#EA4B48] text-white'
                : 'bg-[#00B207] text-white'
            }`}
          >
            {product.statusTag}
          </span>
        )}

        {/* Quick Actions: Wishlist & Quick View (40px+ touch targets) */}
        <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 flex flex-col gap-1.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => onToggleWishlist(product.id)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            aria-pressed={isWishlisted}
            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors shadow-xs ${
              isWishlisted
                ? 'bg-[#00B207] border-[#00B207] text-white'
                : 'bg-white/95 border-[#E6E6E6] text-[#1A1A1A] hover:border-[#00B207] hover:text-[#00B207]'
            }`}
          >
            <Heart
              className="w-4 h-4"
              fill={isWishlisted ? 'currentColor' : 'none'}
            />
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => onQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="w-10 h-10 rounded-full bg-white/95 border border-[#E6E6E6] text-[#1A1A1A] flex items-center justify-center transition-colors shadow-xs hover:border-[#00B207] hover:text-[#00B207]"
          >
            <Eye className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Product Body */}
      <div className="flex flex-col flex-1 p-3.5 sm:p-4">
        <span className="text-xs font-medium text-[#666666] mb-1 truncate">
          {product.categoryName} · {product.unit}
        </span>

        <button
          type="button"
          onClick={() => onOpenProduct(product)}
          className="text-left mb-2"
        >
          <h3 className="text-[15px] font-semibold text-[#1A1A1A] leading-snug line-clamp-2 group-hover:text-[#008A05] transition-colors">
            {product.name}
          </h3>
        </button>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-3">
          <div
            className="flex items-center gap-0.5 text-[#FF8A00]"
            aria-label={`Rated ${product.rating} out of 5`}
          >
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                className="w-3.5 h-3.5"
                fill={idx < Math.round(product.rating) ? 'currentColor' : 'none'}
              />
            ))}
          </div>
          <span className="text-xs text-[#666666] tabular-nums">
            {product.rating.toFixed(1)} ({product.reviewCount})
          </span>
        </div>

        {/* Price + Add to Cart Row */}
        <div className="mt-auto pt-3 border-t border-[#E6E6E6] flex items-center justify-between gap-2.5">
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="text-base font-semibold text-[#1A1A1A]">
              ${product.price.toFixed(2)}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-[#666666] line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          <motion.button
            type="button"
            whileTap={isOutOfStock ? undefined : { scale: 0.95 }}
            disabled={isOutOfStock}
            onClick={() => onAddToCart(product)}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[40px] ${
              isOutOfStock
                ? 'bg-[#F2F2F2] text-[#666666] cursor-not-allowed'
                : isInCart
                ? 'bg-[#00B207] text-white hover:bg-[#008A05]'
                : 'bg-[#F2F5F2] text-[#1A1A1A] group-hover:bg-[#00B207] group-hover:text-white hover:bg-[#008A05] hover:text-white'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>
              {isOutOfStock ? 'Out of Stock' : isInCart ? 'Add More' : 'Add to Cart'}
            </span>
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
};

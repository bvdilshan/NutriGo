import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CartItem } from '../types';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  subtotal: number;
  totalCount: number;
  onClose: () => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: () => void;
  onGoToCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  subtotal,
  totalCount,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  onGoToCart,
}) => {
  const freeDeliveryThreshold = 50;
  const remainingForFree = Math.max(0, freeDeliveryThreshold - subtotal);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Cart"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/45"
            onClick={onClose}
          />

          {/* Slide-Over Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-[#E6E6E6]"
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-[#E6E6E6] flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#1A1A1A] tabular-nums">
                Shopping Cart ({totalCount})
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close shopping cart"
                className="p-2 rounded-md text-[#1A1A1A] hover:bg-[#F7F8F7] transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Delivery Progress */}
            {items.length > 0 && (
              <div className="px-5 sm:px-6 py-3 bg-[#F7F8F7] border-b border-[#E6E6E6] text-xs text-[#666666]">
                {remainingForFree === 0 ? (
                  <span className="font-medium text-[#008A05]">
                    Your order qualifies for complimentary chilled delivery.
                  </span>
                ) : (
                  <span className="tabular-nums">
                    Add{' '}
                    <strong className="text-[#1A1A1A]">
                      ${remainingForFree.toFixed(2)}
                    </strong>{' '}
                    more for free chilled courier delivery.
                  </span>
                )}
              </div>
            )}

            {/* Item List */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 divide-y divide-[#E6E6E6]">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-14 h-14 rounded-full bg-[#EDF8EE] text-[#00B207] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#1A1A1A] mb-1">
                    Your cart is empty
                  </h3>
                  <p className="text-sm text-[#666666] mb-5 max-w-xs">
                    Explore organic bowls, cold-pressed drinks, and fresh farm produce to get started.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-full bg-[#00B207] hover:bg-[#008A05] text-white text-sm font-semibold transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {items.map(({ product, quantity }) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 28 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="py-4 flex items-center gap-3.5 sm:gap-4"
                    >
                      <div className="w-18 h-16 sm:w-20 rounded-md overflow-hidden bg-[#F7F8F7] border border-[#E6E6E6] shrink-0">
                        <SafeImage
                          src={product.images[0]}
                          alt={product.name}
                          fallbackTitle={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-[#1A1A1A] truncate">
                          {product.name}
                        </h3>
                        <p className="text-xs text-[#666666] mt-0.5 tabular-nums">
                          {product.unit} · ${product.price.toFixed(2)} each
                        </p>

                        <div className="flex items-center justify-between gap-2 mt-2">
                          <div className="inline-flex items-center border border-[#E6E6E6] rounded-md">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(product.id, -1)}
                              aria-label={`Decrease ${product.name} quantity`}
                              className="p-2 text-[#1A1A1A] hover:bg-[#F7F8F7]"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-semibold tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(product.id, 1)}
                              aria-label={`Increase ${product.name} quantity`}
                              className="p-2 text-[#1A1A1A] hover:bg-[#F7F8F7]"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="text-sm font-semibold text-[#1A1A1A] tabular-nums">
                            ${(product.price * quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="p-2 rounded-full text-[#666666] hover:text-[#EA4B48] hover:bg-[#FDECEC] transition-colors shrink-0 min-w-[36px] min-h-[36px] flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Footer Actions */}
            {items.length > 0 && (
              <div className="px-5 sm:px-6 py-5 border-t border-[#E6E6E6] bg-white space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#666666]">
                    {totalCount} {totalCount === 1 ? 'Product' : 'Products'}
                  </span>
                  <span className="text-base font-bold text-[#1A1A1A] tabular-nums">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={onCheckout}
                  className="w-full py-3 rounded-full bg-[#00B207] hover:bg-[#008A05] text-white text-sm font-semibold transition-colors min-h-[44px]"
                >
                  Checkout
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={onGoToCart}
                  className="w-full py-3 rounded-full bg-[#EDF8EE] hover:bg-[#DCF3DF] text-[#008A05] text-sm font-semibold transition-colors min-h-[44px]"
                >
                  Go To Cart
                </motion.button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

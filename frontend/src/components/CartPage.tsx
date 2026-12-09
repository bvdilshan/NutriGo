import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  Building2,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  LogIn,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { stayheApi } from '../services/api';
import { paymentService } from '../services/paymentService';
import {
  AddressInfo,
  CartItem,
  CreateOrderPayload,
  OrderRecord,
} from '../types';
import {
  PaymentCurrency,
  PaymentMethodType,
  PaymentResult,
  SandboxSimulationOutcome,
} from '../types/payment';
import { SafeImage } from './SafeImage';
import { SandboxPaymentModal } from './SandboxPaymentModal';

interface CartPageProps {
  items: CartItem[];
  subtotal: number;
  address: AddressInfo;
  userEmail: string;
  userPhone: string;
  isAuthenticated: boolean;
  isSubmitting: boolean;
  lastOrder: OrderRecord | null;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onCreateOrder: (payload: CreateOrderPayload) => Promise<OrderRecord>;
  onOrderCompleted: (order: OrderRecord) => void;
  onRequireAuth: () => void;
  onContinueShopping: () => void;
  onNavigateHome: () => void;
  onViewOrderDetails: (orderId: string) => void;
}

export const CartPage: React.FC<CartPageProps> = ({
  items,
  subtotal,
  address,
  userEmail,
  userPhone,
  isAuthenticated,
  isSubmitting,
  lastOrder,
  onUpdateQuantity,
  onRemoveItem,
  onCreateOrder,
  onOrderCompleted,
  onRequireAuth,
  onContinueShopping,
  onNavigateHome,
  onViewOrderDetails,
}) => {
  const [checkoutForm, setCheckoutForm] = useState<AddressInfo>(() => ({
    ...address,
    phone: address.phone || userPhone || '',
    email: address.email || userEmail || '',
  }));
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethodType>('sandbox_card');
  const [bankTransferNote, setBankTransferNote] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sandbox Modal & Pending Order States
  const [pendingSandboxOrder, setPendingSandboxOrder] =
    useState<OrderRecord | null>(null);
  const [sandboxModalOpen, setSandboxModalOpen] = useState(false);
  const [sandboxProcessing, setSandboxProcessing] = useState(false);
  const [failedPaymentResult, setFailedPaymentResult] =
    useState<PaymentResult | null>(null);
  const [confirmedPaymentResult, setConfirmedPaymentResult] =
    useState<PaymentResult | null>(null);

  useEffect(() => {
    setCheckoutForm((prev) => ({
      firstName: address.firstName || prev.firstName,
      lastName: address.lastName || prev.lastName,
      companyOrNote: address.companyOrNote || prev.companyOrNote,
      streetAddress: address.streetAddress || prev.streetAddress,
      apartment: address.apartment || prev.apartment,
      city: address.city || prev.city,
      state: address.state || prev.state,
      zipCode: address.zipCode || prev.zipCode,
      country: address.country || prev.country || 'United States',
      phone: address.phone || userPhone || prev.phone,
      email: address.email || userEmail || prev.email,
    }));
  }, [address, userEmail, userPhone]);

  const deliveryFee = subtotal >= 50 || subtotal === 0 ? 0 : 5.99;
  const total = subtotal + deliveryFee;

  const buildOrderPayload = (
    method: 'COD' | 'BANK_TRANSFER' | 'SANDBOX_CARD'
  ): CreateOrderPayload => {
    const combinedNotes = [
      deliveryNotes.trim(),
      method === 'BANK_TRANSFER' && bankTransferNote.trim()
        ? `Bank transfer ref: ${bankTransferNote.trim()}`
        : '',
    ]
      .filter(Boolean)
      .join(' · ');

    return {
      items: items.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
      })),
      billingAddress: checkoutForm,
      shippingAddress: checkoutForm,
      orderNotes: combinedNotes || undefined,
      paymentMethod: method,
    };
  };

  const handleCheckoutFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }

    setErrorMessage(null);
    setFailedPaymentResult(null);

    if (paymentMethod === 'sandbox_card') {
      setSandboxModalOpen(true);
      return;
    }

    const backendMethod = paymentMethod === 'cod' ? 'COD' : 'BANK_TRANSFER';
    try {
      const created = await onCreateOrder(buildOrderPayload(backendMethod));
      onOrderCompleted(created);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to place order right now. Please try again.'
      );
    }
  };

  const handleSandboxSubmit = async (params: {
    outcome: SandboxSimulationOutcome;
    currency: PaymentCurrency;
    displayAmount: number;
    cardholderName: string;
    cardNumber: string;
    expiry: string;
    cvv: string;
    merchantReference: string;
  }) => {
    setSandboxProcessing(true);
    setErrorMessage(null);
    try {
      const order =
        pendingSandboxOrder ||
        (await onCreateOrder(buildOrderPayload('SANDBOX_CARD')));
      if (!pendingSandboxOrder) {
        setPendingSandboxOrder(order);
      }

      const result = await paymentService.initiateSandboxPayment(
        {
          orderId: order.id,
          paymentMethod: 'SANDBOX_CARD',
          cardLast4: params.cardNumber.slice(-4),
          simulateSuccess: params.outcome === 'success',
        },
        params.currency
      );

      if (!result.success) {
        setSandboxModalOpen(false);
        setFailedPaymentResult(result);
        return;
      }

      const refreshed = await stayheApi.getOrderById(order.id);
      setConfirmedPaymentResult(result);
      setPendingSandboxOrder(null);
      setSandboxModalOpen(false);
      onOrderCompleted(refreshed.data);
    } catch (err) {
      setSandboxModalOpen(false);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Sandbox payment gateway could not complete the request.'
      );
    } finally {
      setSandboxProcessing(false);
    }
  };

  const handleSwitchToCodAndSubmit = async () => {
    setFailedPaymentResult(null);
    setPaymentMethod('cod');
    setErrorMessage(null);
    try {
      if (pendingSandboxOrder) {
        await stayheApi.cancelOrder(pendingSandboxOrder.id).catch(() => {});
        setPendingSandboxOrder(null);
      }
      const created = await onCreateOrder(buildOrderPayload('COD'));
      onOrderCompleted(created);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to place Cash on Delivery order right now.'
      );
    }
  };

  // Confirmation View after successful order & payment
  if (items.length === 0 && lastOrder) {
    const confirmed = lastOrder;
    const isSandbox = confirmed.paymentMethod === 'SANDBOX_CARD';

    const confirmationTitle = isSandbox
      ? 'Payment Confirmed (Sandbox Demo)'
      : confirmed.paymentMethod === 'BANK_TRANSFER'
      ? 'Order Placed — Bank Transfer Pending'
      : 'Order Confirmed — Cash on Delivery';

    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="border border-[#E6E6E6] rounded-xl p-5 sm:p-8 bg-white text-center"
        >
          <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 bg-[#EDF8EE] text-[#00B207]">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <h1 className="font-display text-2xl font-bold text-[#1A1A1A] mb-2">
            {confirmationTitle}
          </h1>
          <p className="text-sm text-[#666666] mb-6">
            We are preparing your fresh organic items for delivery to{' '}
            <strong className="text-[#1A1A1A]">
              {confirmed.deliveryAddress}
            </strong>
            .
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left mb-6">
            <div className="p-3.5 rounded-lg border border-[#E6E6E6] bg-[#FAFAFA]">
              <span className="block text-[11px] font-medium text-[#666666]">
                Order Number
              </span>
              <span className="font-mono text-sm font-semibold text-[#1A1A1A]">
                #{confirmed.orderNumber}
              </span>
            </div>
            <div className="p-3.5 rounded-lg border border-[#E6E6E6] bg-[#FAFAFA]">
              <span className="block text-[11px] font-medium text-[#666666]">
                Payment Method &amp; Status
              </span>
              <span className="text-sm font-semibold text-[#1A1A1A]">
                {confirmed.paymentMethodLabel} ({confirmed.paymentStatus})
              </span>
            </div>
            <div className="p-3.5 rounded-lg border border-[#E6E6E6] bg-[#FAFAFA]">
              <span className="block text-[11px] font-medium text-[#666666]">
                Transaction / Ref ID
              </span>
              <span className="font-mono text-sm font-semibold text-[#008A05]">
                {confirmed.transactionId ||
                  confirmedPaymentResult?.transactionId ||
                  confirmed.orderNumber}
              </span>
            </div>
          </div>

          <div className="border border-[#E6E6E6] rounded-lg p-5 text-left mb-6 bg-[#FAFAFA]">
            <div className="flex items-center justify-between text-xs text-[#666666] pb-3 mb-3 border-b border-[#E6E6E6]">
              <span>Order Date: {confirmed.date}</span>
              <span className="font-semibold text-[#008A05]">
                Fulfillment: {confirmed.status.replace(/_/g, ' ')}
              </span>
            </div>
            <ul className="space-y-2 text-sm">
              {confirmed.items.map((it, idx) => (
                <li
                  key={`${it.productId}-${idx}`}
                  className="flex items-center justify-between gap-4"
                >
                  <span className="text-[#1A1A1A]">
                    {it.productName} × {it.quantity}
                  </span>
                  <span className="font-semibold text-[#1A1A1A] tabular-nums">
                    ${it.subtotal.toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="pt-3 mt-3 border-t border-[#E6E6E6] space-y-1 text-xs text-[#666666] tabular-nums">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>${confirmed.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>
                  {confirmed.shippingFee === 0
                    ? 'Free'
                    : `$${confirmed.shippingFee.toFixed(2)}`}
                </span>
              </div>
            </div>
            <div className="pt-2 mt-2 border-t border-[#E6E6E6] flex items-center justify-between text-base font-bold text-[#1A1A1A] tabular-nums">
              <span>Total Amount</span>
              <span>${confirmed.total.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onViewOrderDetails(confirmed.id)}
              className="px-5 py-2.5 rounded-full border border-[#E6E6E6] hover:border-[#00B207] text-sm font-semibold text-[#1A1A1A] transition-colors"
            >
              Track Order Details
            </button>
            <button
              type="button"
              onClick={onContinueShopping}
              className="px-6 py-2.5 rounded-full bg-[#00B207] hover:bg-[#008A05] text-white text-sm font-semibold transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </motion.div>
      </main>
    );
  }

  return (
    <main>
      <div className="border-b border-[#E6E6E6] bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center gap-2 text-xs text-[#666666]">
          <button
            type="button"
            onClick={onNavigateHome}
            className="hover:text-[#00B207]"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#00B207] font-medium">
            Shopping Cart &amp; Checkout
          </span>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-8">
          Shopping Cart &amp; Checkout
        </h1>

        <AnimatePresence>
          {failedPaymentResult && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              role="alert"
              className="mb-8 border border-[#FECDCA] bg-[#FEF3F2] rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-[#FEE4E2] text-[#B42318] flex items-center justify-center shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#1A1A1A]">
                    Sandbox Payment Declined ({failedPaymentResult.paymentStatus})
                  </h2>
                  <p className="text-sm text-[#666666] mt-0.5">
                    {failedPaymentResult.message} Order #{failedPaymentResult.orderNumber} is awaiting payment.
                  </p>
                  <p className="text-xs font-mono text-[#666666] mt-1">
                    Reference: {failedPaymentResult.transactionId}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setFailedPaymentResult(null);
                    setSandboxModalOpen(true);
                  }}
                  className="px-4 py-2.5 rounded-full bg-[#00B207] hover:bg-[#008A05] text-white text-xs font-semibold transition-colors whitespace-nowrap min-h-[40px]"
                >
                  Retry Payment
                </button>
                <button
                  type="button"
                  onClick={handleSwitchToCodAndSubmit}
                  className="px-4 py-2.5 rounded-full border border-[#E6E6E6] bg-white hover:border-[#1A1A1A] text-[#1A1A1A] text-xs font-semibold transition-colors whitespace-nowrap min-h-[40px]"
                >
                  Switch to Cash on Delivery
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {items.length === 0 ? (
          <div className="border border-[#E6E6E6] rounded-xl p-12 text-center bg-white">
            <ShoppingBag className="w-10 h-10 text-[#00B207] mx-auto mb-3" />
            <h2 className="font-display text-lg font-semibold text-[#1A1A1A] mb-2">
              Your cart is currently empty
            </h2>
            <p className="text-sm text-[#666666] mb-6">
              Add healthy bowls, organic produce, or cold-pressed juices to check out.
            </p>
            <button
              type="button"
              onClick={onContinueShopping}
              className="px-6 py-3 rounded-full bg-[#00B207] hover:bg-[#008A05] text-white text-sm font-semibold"
            >
              Return to Shop
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items & Delivery Form */}
            <div className="lg:col-span-8 space-y-8">
              <div className="border border-[#E6E6E6] rounded-xl overflow-hidden bg-white">
                {/* Mobile Card List */}
                <div className="md:hidden divide-y divide-[#E6E6E6]">
                  <AnimatePresence initial={false}>
                    {items.map(({ product, quantity }) => (
                      <motion.div
                        key={product.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -24 }}
                        transition={{ duration: 0.18 }}
                        className="p-4 flex gap-3.5"
                      >
                        <div className="w-20 h-20 rounded-md overflow-hidden border border-[#E6E6E6] bg-[#F7F8F7] shrink-0">
                          <SafeImage
                            src={product.images[0] || ''}
                            alt={product.name}
                            fallbackTitle={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-semibold text-sm text-[#1A1A1A] truncate">
                                {product.name}
                              </p>
                              <p className="text-xs text-[#666666]">
                                {product.unit} · ${product.price.toFixed(2)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(product.id)}
                              aria-label={`Remove ${product.name}`}
                              className="p-2 -mr-2 -mt-1 text-[#666666] hover:text-[#EA4B48]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#E6E6E6] rounded-full p-0.5">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(product.id, -1)}
                                aria-label="Decrease quantity"
                                className="w-8 h-8 rounded-full hover:bg-[#F7F8F7] flex items-center justify-center"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 text-center text-xs font-semibold tabular-nums">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(product.id, 1)}
                                aria-label="Increase quantity"
                                className="w-8 h-8 rounded-full hover:bg-[#F7F8F7] flex items-center justify-center"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <span className="text-sm font-bold text-[#1A1A1A] tabular-nums">
                              ${(product.price * quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#FAFAFA] border-b border-[#E6E6E6] text-xs uppercase text-[#666666]">
                      <tr>
                        <th className="py-3.5 px-5 font-semibold">Product</th>
                        <th className="py-3.5 px-4 font-semibold">Price</th>
                        <th className="py-3.5 px-4 font-semibold">Quantity</th>
                        <th className="py-3.5 px-4 font-semibold">Subtotal</th>
                        <th className="py-3.5 px-4 font-semibold text-right">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6E6E6]">
                      {items.map(({ product, quantity }) => (
                        <tr key={product.id}>
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-3.5">
                              <div className="w-16 h-14 rounded-md overflow-hidden border border-[#E6E6E6] bg-[#F7F8F7] shrink-0">
                                <SafeImage
                                  src={product.images[0] || ''}
                                  alt={product.name}
                                  fallbackTitle={product.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div>
                                <p className="font-semibold text-[#1A1A1A]">
                                  {product.name}
                                </p>
                                <p className="text-xs text-[#666666]">
                                  {product.unit}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 tabular-nums text-[#1A1A1A]">
                            ${product.price.toFixed(2)}
                          </td>
                          <td className="py-4 px-4">
                            <div className="inline-flex items-center border border-[#E6E6E6] rounded-full p-0.5">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(product.id, -1)}
                                aria-label="Decrease quantity"
                                className="w-7 h-7 rounded-full hover:bg-[#F7F8F7] flex items-center justify-center"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 text-center text-xs font-semibold tabular-nums">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(product.id, 1)}
                                aria-label="Increase quantity"
                                className="w-7 h-7 rounded-full hover:bg-[#F7F8F7] flex items-center justify-center"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                          <td className="py-4 px-4 font-semibold text-[#1A1A1A] tabular-nums">
                            ${(product.price * quantity).toFixed(2)}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => onRemoveItem(product.id)}
                              aria-label={`Remove ${product.name}`}
                              className="p-2 text-[#666666] hover:text-[#EA4B48]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Delivery Details Form */}
              <form
                id="checkout-form"
                onSubmit={handleCheckoutFormSubmit}
                className="border border-[#E6E6E6] rounded-xl p-6 bg-white space-y-4"
              >
                <h2 className="font-display text-lg font-semibold text-[#1A1A1A]">
                  Billing &amp; Delivery Information
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      First Name
                    </label>
                    <input
                      type="text"
                      required
                      value={checkoutForm.firstName}
                      onChange={(e) =>
                        setCheckoutForm({
                          ...checkoutForm,
                          firstName: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Last Name
                    </label>
                    <input
                      type="text"
                      required
                      value={checkoutForm.lastName}
                      onChange={(e) =>
                        setCheckoutForm({
                          ...checkoutForm,
                          lastName: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={checkoutForm.phone}
                      onChange={(e) =>
                        setCheckoutForm({
                          ...checkoutForm,
                          phone: e.target.value,
                        })
                      }
                      placeholder="(415) 555-0192"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Receipt Email
                    </label>
                    <input
                      type="email"
                      value={checkoutForm.email || ''}
                      onChange={(e) =>
                        setCheckoutForm({
                          ...checkoutForm,
                          email: e.target.value,
                        })
                      }
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    required
                    value={checkoutForm.streetAddress}
                    onChange={(e) =>
                      setCheckoutForm({
                        ...checkoutForm,
                        streetAddress: e.target.value,
                      })
                    }
                    placeholder="742 Evergreen Terrace"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      required
                      value={checkoutForm.city}
                      onChange={(e) =>
                        setCheckoutForm({
                          ...checkoutForm,
                          city: e.target.value,
                        })
                      }
                      placeholder="San Francisco"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      State / Province
                    </label>
                    <input
                      type="text"
                      value={checkoutForm.state}
                      onChange={(e) =>
                        setCheckoutForm({
                          ...checkoutForm,
                          state: e.target.value,
                        })
                      }
                      placeholder="CA"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Postal / Zip Code
                    </label>
                    <input
                      type="text"
                      required
                      value={checkoutForm.zipCode}
                      onChange={(e) =>
                        setCheckoutForm({
                          ...checkoutForm,
                          zipCode: e.target.value,
                        })
                      }
                      placeholder="94103"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Country
                    </label>
                    <input
                      type="text"
                      required
                      value={checkoutForm.country}
                      onChange={(e) =>
                        setCheckoutForm({
                          ...checkoutForm,
                          country: e.target.value,
                        })
                      }
                      placeholder="United States"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                    Delivery Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="Gate code, chilled bag instructions..."
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                  />
                </div>
              </form>
            </div>

            {/* Right Order Summary + Payment Method Panel */}
            <aside className="lg:col-span-4 border border-[#E6E6E6] rounded-xl p-6 bg-white space-y-5">
              <h2 className="font-display text-lg font-semibold text-[#1A1A1A]">
                Order Summary
              </h2>

              <div className="space-y-3 text-sm pb-4 border-b border-[#E6E6E6]">
                <div className="flex items-center justify-between">
                  <span className="text-[#666666]">Subtotal</span>
                  <span className="font-semibold text-[#1A1A1A] tabular-nums">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#666666]">Chilled Delivery</span>
                  <span className="font-semibold text-[#008A05] tabular-nums">
                    {deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex items-center justify-between text-base pt-2 border-t border-[#E6E6E6]">
                  <span className="font-semibold text-[#1A1A1A]">Total</span>
                  <span className="font-bold text-[#1A1A1A] tabular-nums">
                    ${total.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#1A1A1A]">
                  Payment Method
                </p>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-[#00B207] bg-[#F7FBF7]'
                      : 'border-[#E6E6E6] hover:border-[#00B207]/60'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'cod'}
                    onChange={() => {
                      setPaymentMethod('cod');
                      setFailedPaymentResult(null);
                    }}
                    className="accent-[#00B207] mt-1 shrink-0"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Banknote className="w-4 h-4 text-[#00B207] shrink-0" />
                      <span className="text-sm font-semibold text-[#1A1A1A]">
                        Cash on Delivery
                      </span>
                    </div>
                    <p className="text-xs text-[#666666] mt-0.5">
                      Pay when the healthy order arrives.
                    </p>
                  </div>
                </label>

                <div
                  className={`rounded-lg border transition-colors ${
                    paymentMethod === 'bank_transfer'
                      ? 'border-[#00B207] bg-[#F7FBF7]'
                      : 'border-[#E6E6E6] hover:border-[#00B207]/60'
                  }`}
                >
                  <label className="flex items-start gap-3 p-3.5 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'bank_transfer'}
                      onChange={() => {
                        setPaymentMethod('bank_transfer');
                        setFailedPaymentResult(null);
                      }}
                      className="accent-[#00B207] mt-1 shrink-0"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#00B207] shrink-0" />
                        <span className="text-sm font-semibold text-[#1A1A1A]">
                          Bank Transfer
                        </span>
                      </div>
                      <p className="text-xs text-[#666666] mt-0.5">
                        Direct bank deposit with optional reference note.
                      </p>
                    </div>
                  </label>

                  <AnimatePresence>
                    {paymentMethod === 'bank_transfer' && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="px-3.5 pb-3.5 pt-1 space-y-2.5 border-t border-[#E6E6E6]/80"
                      >
                        <div>
                          <label
                            htmlFor="bank-slip-ref"
                            className="block text-[11px] font-medium text-[#1A1A1A] mb-1"
                          >
                            Transfer Reference / Note (Optional)
                          </label>
                          <input
                            id="bank-slip-ref"
                            type="text"
                            value={bankTransferNote}
                            onChange={(e) => setBankTransferNote(e.target.value)}
                            placeholder="e.g. REF-982341 or bank branch"
                            className="w-full px-3 py-2 text-xs border border-[#E6E6E6] rounded-md bg-white focus:border-[#00B207] focus:outline-none"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === 'sandbox_card'
                      ? 'border-[#00B207] bg-[#F7FBF7]'
                      : 'border-[#E6E6E6] hover:border-[#00B207]/60'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'sandbox_card'}
                    onChange={() => {
                      setPaymentMethod('sandbox_card');
                      setFailedPaymentResult(null);
                    }}
                    className="accent-[#00B207] mt-1 shrink-0"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#1A1A1A]">
                        <CreditCard className="w-4 h-4 text-[#00B207] shrink-0" />
                        <span>Online Card / Sandbox Demo</span>
                      </span>
                      <span className="text-[11px] font-semibold text-[#008A05]">
                        Sandbox Mode
                      </span>
                    </div>
                    <p className="text-xs text-[#666666] mt-0.5">
                      PayHere Sandbox / Mock — test payments only, no real charge.
                    </p>
                  </div>
                </label>
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="text-xs text-[#B42318] bg-[#FDECEC] p-2.5 rounded"
                >
                  {errorMessage}
                </p>
              )}

              {!isAuthenticated ? (
                <button
                  type="button"
                  onClick={onRequireAuth}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#00B207] hover:bg-[#008A05] text-white text-sm font-semibold transition-colors min-h-[46px]"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In to Place Order</span>
                </button>
              ) : (
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.98 }}
                  form="checkout-form"
                  disabled={isSubmitting || sandboxProcessing}
                  className="w-full py-3.5 rounded-full bg-[#00B207] hover:bg-[#008A05] disabled:opacity-60 text-white text-sm font-semibold transition-colors min-h-[46px]"
                >
                  {isSubmitting
                    ? 'Placing Order...'
                    : paymentMethod === 'sandbox_card'
                    ? 'Proceed to Sandbox Payment'
                    : 'Place Order'}
                </motion.button>
              )}
            </aside>
          </div>
        )}
      </section>

      <SandboxPaymentModal
        isOpen={sandboxModalOpen}
        totalUsd={total}
        defaultCardholderName={`${checkoutForm.firstName} ${checkoutForm.lastName}`.trim()}
        orderReference={pendingSandboxOrder?.orderNumber || 'STAYHE-SBX'}
        isProcessing={sandboxProcessing}
        onClose={() => setSandboxModalOpen(false)}
        onSubmitSandboxPayment={handleSandboxSubmit}
      />
    </main>
  );
};

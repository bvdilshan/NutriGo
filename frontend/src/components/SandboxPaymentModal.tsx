import React, { useEffect, useState } from 'react';
import { CreditCard, Loader2, ShieldCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PaymentCurrency,
  SandboxSimulationOutcome,
} from '../types/payment';

interface SandboxPaymentModalProps {
  isOpen: boolean;
  totalUsd: number;
  defaultCardholderName: string;
  orderReference: string;
  isProcessing: boolean;
  onClose: () => void;
  onSubmitSandboxPayment: (params: {
    outcome: SandboxSimulationOutcome;
    currency: PaymentCurrency;
    displayAmount: number;
    cardholderName: string;
    cardNumber: string;
    expiry: string;
    cvv: string;
    merchantReference: string;
  }) => Promise<void>;
}

const USD_TO_LKR_RATE = 298.5;

export const SandboxPaymentModal: React.FC<SandboxPaymentModalProps> = ({
  isOpen,
  totalUsd,
  defaultCardholderName,
  orderReference,
  isProcessing,
  onClose,
  onSubmitSandboxPayment,
}) => {
  const [outcome, setOutcome] = useState<SandboxSimulationOutcome>('success');
  const [currency, setCurrency] = useState<PaymentCurrency>('USD');
  const [cardholderName, setCardholderName] = useState(defaultCardholderName);
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [merchantReference, setMerchantReference] = useState(orderReference);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (defaultCardholderName) {
      setCardholderName(defaultCardholderName);
    }
  }, [defaultCardholderName]);

  useEffect(() => {
    setMerchantReference(orderReference);
  }, [orderReference]);

  const displayAmount =
    currency === 'LKR'
      ? Math.round(totalUsd * USD_TO_LKR_RATE * 100) / 100
      : totalUsd;

  const formattedAmount =
    currency === 'LKR'
      ? `LKR ${displayAmount.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`
      : `USD $${displayAmount.toFixed(2)}`;

  const handleFillTestCard = () => {
    setCardholderName(defaultCardholderName || 'Stayhe Customer');
    setCardNumber('4532 8910 2345 6781');
    setExpiry('12/28');
    setCvv('424');
    setValidationError(null);
  };

  const formatCardNumberInput = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiryInput = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    return digits;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const digitsOnly = cardNumber.replace(/\s+/g, '');
    if (!cardholderName.trim()) {
      setValidationError('Please enter the cardholder name.');
      return;
    }
    if (digitsOnly.length < 13) {
      setValidationError(
        'Please enter a valid test card number or click "Fill Test Card".'
      );
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      setValidationError('Please enter card expiry in MM/YY format.');
      return;
    }
    if (cvv.trim().length < 3) {
      setValidationError('Please enter a 3 or 4 digit CVV.');
      return;
    }

    await onSubmitSandboxPayment({
      outcome,
      currency,
      displayAmount,
      cardholderName: cardholderName.trim(),
      cardNumber: digitsOnly,
      expiry,
      cvv: cvv.trim(),
      merchantReference: merchantReference.trim() || orderReference,
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-label="Stayhe Sandbox Payment"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg bg-white rounded-xl border border-[#E6E6E6] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            {/* Top Sandbox Header */}
            <div className="px-4 sm:px-6 py-4 border-b border-[#E6E6E6] bg-[#FAFAFA] flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-display text-lg font-bold text-[#1A1A1A]">
                    Stayhe Sandbox Payment
                  </h2>
                  <span className="px-2 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] text-[11px] font-semibold tracking-wide">
                    SANDBOX / TEST ONLY
                  </span>
                </div>
                <p className="text-xs text-[#666666] mt-1">
                  PayHere Demo &amp; Sandbox gateway — updates order payment status in MongoDB without real charges.
                </p>
              </div>

              <button
                type="button"
                disabled={isProcessing}
                onClick={onClose}
                aria-label="Cancel sandbox payment"
                className="p-1.5 rounded-md text-[#666666] hover:text-[#1A1A1A] hover:bg-[#E6E6E6]/50 disabled:opacity-40"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1"
            >
              {/* Total & Currency Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-lg border border-[#E6E6E6] bg-[#F7F8F7]">
                <div>
                  <span className="block text-xs text-[#666666]">
                    Order Payable Amount
                  </span>
                  <span className="font-display text-2xl font-bold text-[#1A1A1A] tabular-nums">
                    {formattedAmount}
                  </span>
                </div>

                <div className="flex items-center gap-1 p-1 rounded-md border border-[#E6E6E6] bg-white">
                  <button
                    type="button"
                    onClick={() => setCurrency('USD')}
                    className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                      currency === 'USD'
                        ? 'bg-[#00B207] text-white'
                        : 'text-[#666666] hover:text-[#1A1A1A]'
                    }`}
                  >
                    USD
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrency('LKR')}
                    className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                      currency === 'LKR'
                        ? 'bg-[#00B207] text-white'
                        : 'text-[#666666] hover:text-[#1A1A1A]'
                    }`}
                  >
                    LKR
                  </button>
                </div>
              </div>

              {/* Simulation Mode Presets */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#1A1A1A]">
                  Sandbox Outcome Simulator
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setOutcome('success')}
                    className={`px-3 py-2.5 rounded-md text-xs font-semibold border text-left transition-colors ${
                      outcome === 'success'
                        ? 'bg-[#EDF8EE] border-[#00B207] text-[#008A05]'
                        : 'bg-white border-[#E6E6E6] text-[#1A1A1A] hover:border-[#00B207]'
                    }`}
                  >
                    Simulate Success (PAID)
                  </button>
                  <button
                    type="button"
                    onClick={() => setOutcome('failed')}
                    className={`px-3 py-2.5 rounded-md text-xs font-semibold border text-left transition-colors ${
                      outcome === 'failed'
                        ? 'bg-[#FDECEC] border-[#B42318] text-[#B42318]'
                        : 'bg-white border-[#E6E6E6] text-[#1A1A1A] hover:border-[#B42318]'
                    }`}
                  >
                    Simulate Declined (FAILED)
                  </button>
                </div>
              </div>

              {/* Card / Sandbox Form Fields */}
              <div className="space-y-4 pt-1">
                <div>
                  <label
                    htmlFor="sbx-cardholder"
                    className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                  >
                    Cardholder Name
                  </label>
                  <input
                    id="sbx-cardholder"
                    type="text"
                    required
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                    placeholder="Full name on card"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="sbx-cardnumber"
                      className="text-xs font-medium text-[#1A1A1A]"
                    >
                      Card Number
                    </label>
                    <button
                      type="button"
                      onClick={handleFillTestCard}
                      className="text-xs font-semibold text-[#00B207] hover:text-[#008A05] transition-colors"
                    >
                      Fill Test Card
                    </button>
                  </div>
                  <div className="relative">
                    <CreditCard className="w-4 h-4 text-[#666666] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="sbx-cardnumber"
                      type="text"
                      inputMode="numeric"
                      required
                      value={cardNumber}
                      onChange={(e) =>
                        setCardNumber(formatCardNumberInput(e.target.value))
                      }
                      placeholder="4532 8910 2345 6781"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="sbx-expiry"
                      className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                    >
                      Expiry (MM/YY)
                    </label>
                    <input
                      id="sbx-expiry"
                      type="text"
                      inputMode="numeric"
                      required
                      value={expiry}
                      onChange={(e) => setExpiry(formatExpiryInput(e.target.value))}
                      placeholder="12/28"
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="sbx-cvv"
                      className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                    >
                      CVV
                    </label>
                    <input
                      id="sbx-cvv"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      required
                      value={cvv}
                      onChange={(e) =>
                        setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                      }
                      placeholder="424"
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {validationError && (
                <div
                  role="alert"
                  className="text-xs font-medium text-[#B42318] bg-[#FDECEC] border border-[#FECDCA] rounded-md px-3.5 py-2.5"
                >
                  {validationError}
                </div>
              )}

              <div className="flex items-center gap-2 text-xs text-[#666666]">
                <ShieldCheck className="w-4 h-4 text-[#00B207] shrink-0" />
                <span>
                  Backend Sandbox Session · /api/payments/sandbox/initiate
                </span>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={onClose}
                  className="sm:flex-1 py-3 px-4 rounded-full border border-[#E6E6E6] hover:border-[#1A1A1A] text-sm font-semibold text-[#1A1A1A] transition-colors disabled:opacity-50"
                >
                  Cancel / Back to Checkout
                </button>
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.98 }}
                  disabled={isProcessing}
                  className="sm:flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-[#00B207] hover:bg-[#008A05] disabled:opacity-70 text-white text-sm font-semibold transition-colors min-h-[44px]"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing Test Payment...</span>
                    </>
                  ) : (
                    <span>Complete Test Payment</span>
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

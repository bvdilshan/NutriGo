import React, { useState } from 'react';
import { Check, Leaf } from 'lucide-react';
import { AccountTab, Category, PageRoute } from '../types';

interface FooterProps {
  categories: Category[];
  onNavigate: (page: PageRoute, accountTab?: AccountTab) => void;
  onSelectCategory: (categoryId: string) => void;
  onSubscribeNewsletter: (email: string) => Promise<void>;
}

export const Footer: React.FC<FooterProps> = ({
  categories,
  onNavigate,
  onSelectCategory,
  onSubscribeNewsletter,
}) => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      await onSubscribeNewsletter(email.trim());
      setSubscribed(true);
      setEmail('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="mt-12">
      {/* Newsletter Bar */}
      <section className="bg-[#F7F7F7] border-t border-[#E6E6E6] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-md">
            <h2 className="font-display text-xl font-bold text-[#1A1A1A]">
              Subscribe to Our Newsletter
            </h2>
            <p className="text-sm text-[#666666] mt-1">
              Weekly seasonal harvest drops, new cold-pressed releases, and nutrition guides from our kitchen.
            </p>
          </div>

          <div className="flex-1 max-w-xl w-full flex flex-col sm:flex-row sm:items-center gap-4">
            <form
              onSubmit={handleSubscribe}
              className="flex-1 flex items-center bg-white border border-[#E6E6E6] rounded-full overflow-hidden focus-within:border-[#00B207]"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSubscribed(false);
                }}
                placeholder="Your email address"
                aria-label="Newsletter email address"
                className="flex-1 px-5 py-3 text-sm text-[#1A1A1A] placeholder:text-[#666666] focus:outline-none bg-transparent"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-full bg-[#00B207] hover:bg-[#008A05] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                {submitting ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>

            {subscribed && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#008A05] shrink-0">
                <Check className="w-4 h-4" />
                Subscribed
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0 text-xs font-medium text-[#666666]">
            <a
              href="#instagram"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('blog');
              }}
              className="px-3 py-1.5 rounded-full border border-[#E6E6E6] bg-white hover:border-[#00B207] hover:text-[#00B207] transition-colors"
            >
              Instagram
            </a>
            <a
              href="#pinterest"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('blog');
              }}
              className="px-3 py-1.5 rounded-full border border-[#E6E6E6] bg-white hover:border-[#00B207] hover:text-[#00B207] transition-colors"
            >
              Pinterest
            </a>
            <a
              href="#youtube"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('about');
              }}
              className="px-3 py-1.5 rounded-full border border-[#E6E6E6] bg-white hover:border-[#00B207] hover:text-[#00B207] transition-colors"
            >
              YouTube
            </a>
          </div>
        </div>
      </section>

      {/* Dark Main Footer */}
      <div className="bg-[#1A1A1A] text-[#999999]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2 text-left"
            >
              <span className="w-8 h-8 rounded-lg bg-[#00B207] flex items-center justify-center text-white">
                <Leaf className="w-4 h-4" strokeWidth={2.2} />
              </span>
              <span className="font-display text-2xl font-bold text-white tracking-tight">
                Stayhe
              </span>
            </button>
            <p className="text-sm leading-relaxed max-w-sm">
              Fresh healthy food ordering and organic grocery market bringing nutrient-dense meals and farm-direct produce straight to your table.
            </p>
            <div className="flex flex-wrap items-center gap-3 text-sm text-white pt-1">
              <span className="pb-0.5 border-b border-[#00B207] tabular-nums">
                (415) 555-0148
              </span>
              <span className="text-[#666666]">or</span>
              <span className="pb-0.5 border-b border-[#00B207]">
                support@stayhe.com
              </span>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              My Account
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('account', 'settings')}
                  className="hover:text-white transition-colors"
                >
                  My Account
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('account', 'orders')}
                  className="hover:text-white transition-colors"
                >
                  Order History
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('cart')}
                  className="hover:text-white transition-colors"
                >
                  Shopping Cart
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('account', 'wishlist')}
                  className="hover:text-white transition-colors"
                >
                  Wishlist
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Help
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-white transition-colors"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('blog')}
                  className="hover:text-white transition-colors"
                >
                  Nutrition Guides
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-white transition-colors"
                >
                  Sourcing Standards
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-white transition-colors"
                >
                  Delivery FAQ
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Store
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-white transition-colors"
                >
                  About Stayhe
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="hover:text-white transition-colors"
                >
                  Shop All Menu
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('blog')}
                  className="hover:text-white transition-colors"
                >
                  Healthy Guides
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('account', 'orders')}
                  className="hover:text-white transition-colors"
                >
                  Track Order
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              {categories.slice(0, 4).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className="hover:text-white transition-colors text-left"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
              {categories.length === 0 && (
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('shop')}
                    className="hover:text-white transition-colors"
                  >
                    Browse All Items
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-[#2E2E2E]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#808080]">
            <p>Stayhe Organic Kitchen &amp; Grocer © 2026. All Rights Reserved.</p>
            <p>Secured Checkout · Visa · Mastercard · Bank Transfer · Cash on Delivery</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

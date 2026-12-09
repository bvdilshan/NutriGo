import React, { useState } from 'react';
import {
  Check,
  ChevronRight,
  Clock,
  Leaf,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { EDITORIAL_IMAGES } from '../constants/catalog';
import { SafeImage } from './SafeImage';

interface SimplePageProps {
  onNavigateHome: () => void;
  onNavigateShop: () => void;
}

export const AboutPage: React.FC<SimplePageProps> = ({
  onNavigateHome,
  onNavigateShop,
}) => {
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
          <span className="text-[#00B207] font-medium">About Stayhe</span>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#00B207]">
              Our Kitchen &amp; Growers
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A1A1A] leading-tight [text-wrap:balance]">
              100% Organic Whole Foods, Prepared Every Morning
            </h1>
            <p className="text-sm sm:text-base text-[#666666] leading-relaxed">
              Stayhe connects regional regenerative farms directly with our daily commissary kitchen. Every grain bowl, cold-pressed juice, and grocery box is assembled within hours of harvest—never sitting in long-haul warehouses or wrapped in synthetic preservatives.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#EDF8EE] text-[#00B207] flex items-center justify-center shrink-0">
                  <Sprout className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#1A1A1A]">
                    Direct Farm Sourcing
                  </h2>
                  <p className="text-xs text-[#666666] mt-0.5">
                    32 certified organic partner farms within 120 miles
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#EDF8EE] text-[#00B207] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#1A1A1A]">
                    Transparent Macros
                  </h2>
                  <p className="text-xs text-[#666666] mt-0.5">
                    Verified calorie, protein, and fiber breakdowns on every meal
                  </p>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onNavigateShop}
              className="px-6 py-3 rounded-full bg-[#00B207] hover:bg-[#008A05] text-white text-sm font-semibold transition-colors"
            >
              Explore Our Fresh Menu
            </button>
          </div>

          <div className="lg:col-span-6 aspect-[4/3] rounded-xl overflow-hidden border border-[#E6E6E6] bg-[#F7F8F7]">
            <SafeImage
              src={EDITORIAL_IMAGES.healthyKitchen}
              alt="Stayhe meal prep kitchen island with organic produce and sprouted grains"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>
    </main>
  );
};

interface ContactPageProps {
  onNavigateHome: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigateHome }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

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
          <span className="text-[#00B207] font-medium">Contact Us</span>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 border border-[#E6E6E6] rounded-xl p-6 bg-white space-y-6">
            <div className="flex items-start gap-3.5">
              <MapPin className="w-5 h-5 text-[#00B207] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#1A1A1A]">
                  Flagship Kitchen &amp; Market
                </h2>
                <p className="text-sm text-[#666666] mt-0.5">
                  418 Valencia Street, San Francisco, CA 94103
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 pt-5 border-t border-[#E6E6E6]">
              <Mail className="w-5 h-5 text-[#00B207] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#1A1A1A]">
                  Support &amp; Nutrition Team
                </h2>
                <p className="text-sm text-[#666666] mt-0.5">
                  support@stayhe.com
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 pt-5 border-t border-[#E6E6E6]">
              <Phone className="w-5 h-5 text-[#00B207] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#1A1A1A]">
                  Courier &amp; Order Desk
                </h2>
                <p className="text-sm text-[#666666] mt-0.5 tabular-nums">
                  (415) 555-0148
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 pt-5 border-t border-[#E6E6E6]">
              <Clock className="w-5 h-5 text-[#00B207] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#1A1A1A]">Hours</h2>
                <p className="text-sm text-[#666666] mt-0.5">
                  Daily, 7:00 AM – 9:00 PM PST
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-8 border border-[#E6E6E6] rounded-xl p-6 sm:p-8 bg-white space-y-4"
          >
            <div className="flex items-center gap-2">
              <Leaf className="w-5 h-5 text-[#00B207]" />
              <h1 className="font-display text-2xl font-bold text-[#1A1A1A]">
                Send Us a Message
              </h1>
            </div>
            <p className="text-sm text-[#666666]">
              Questions about dietary allergens, corporate catering bowls, or delivery windows? Write to us below.
            </p>

            {submitted && (
              <div className="flex items-center gap-2 text-sm font-medium text-[#008A05] bg-[#EDF8EE] px-4 py-3 rounded-md">
                <Check className="w-4 h-4 shrink-0" />
                <span>Message received! Our support team will reply within 2 hours.</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                Subject
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Order inquiry, allergen question, wholesale..."
                className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                Message
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us how we can help..."
                className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-3 rounded-full bg-[#00B207] hover:bg-[#008A05] text-white text-sm font-semibold transition-colors"
            >
              Send Message
            </button>
          </form>
        </div>
      </section>
    </main>
  );
};

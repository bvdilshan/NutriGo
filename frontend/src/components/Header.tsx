import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  Heart,
  Leaf,
  MapPin,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AccountTab, AuthMode, PageRoute } from '../types';

interface HeaderProps {
  currentPage: PageRoute;
  searchQuery: string;
  cartCount: number;
  cartSubtotal: number;
  wishlistCount: number;
  isSignedIn: boolean;
  isAdmin: boolean;
  userFirstName: string;
  onNavigate: (page: PageRoute, accountTab?: AccountTab) => void;
  onOpenAuth: (mode: AuthMode) => void;
  onSignOut: () => void;
  onSearchSubmit: (query: string) => void;
  onOpenCartDrawer: () => void;
}

const BASE_NAV_ITEMS: {
  label: string;
  route: PageRoute;
  accountTab?: AccountTab;
  adminOnly?: boolean;
}[] = [
  { label: 'Home', route: 'home' },
  { label: 'Shop / Menu', route: 'shop' },
  { label: 'Healthy Guides', route: 'blog' },
  { label: 'About', route: 'about' },
  { label: 'Contact', route: 'contact' },
  { label: 'My Account', route: 'account', accountTab: 'settings' },
  { label: 'Admin', route: 'admin', adminOnly: true },
];

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  searchQuery,
  cartCount,
  cartSubtotal,
  wishlistCount,
  isSignedIn,
  isAdmin,
  userFirstName,
  onNavigate,
  onOpenAuth,
  onSignOut,
  onSearchSubmit,
  onOpenCartDrawer,
}) => {
  const [inputValue, setInputValue] = useState(searchQuery);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  const navItems = BASE_NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(inputValue);
    setMobileSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E6E6E6]">
      {/* Top Utility Bar */}
      <div className="hidden sm:block border-b border-[#E6E6E6] bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between text-xs text-[#666666]">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#00B207]" />
            <span>Same-day chilled organic delivery · Free shipping over $50</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:inline">Store Hours: Daily 7:00 AM – 9:00 PM</span>
            <span aria-hidden="true" className="hidden md:inline text-[#E6E6E6]">|</span>

            {isSignedIn ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-[#1A1A1A] font-medium hover:text-[#00B207] transition-colors whitespace-nowrap"
                >
                  <User className="w-3.5 h-3.5 text-[#00B207]" />
                  <span>Hi, {userFirstName || 'Member'}</span>
                  {isAdmin && (
                    <span className="px-1.5 py-0.5 rounded bg-[#EDF8EE] text-[#008A05] text-[10px] font-semibold">
                      ADMIN
                    </span>
                  )}
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      userMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-0 mt-2 w-48 rounded-lg border border-[#E6E6E6] bg-white shadow-lg py-1.5 z-50"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          onNavigate('account', 'dashboard');
                        }}
                        className="w-full text-left px-3.5 py-2 text-xs text-[#1A1A1A] hover:bg-[#F7F8F7] hover:text-[#00B207]"
                      >
                        My Account
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          onNavigate('account', 'orders');
                        }}
                        className="w-full text-left px-3.5 py-2 text-xs text-[#1A1A1A] hover:bg-[#F7F8F7] hover:text-[#00B207]"
                      >
                        Order History
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          onNavigate('account', 'settings');
                        }}
                        className="w-full text-left px-3.5 py-2 text-xs text-[#1A1A1A] hover:bg-[#F7F8F7] hover:text-[#00B207]"
                      >
                        Account Settings
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false);
                            onNavigate('admin');
                          }}
                          className="w-full text-left px-3.5 py-2 text-xs text-[#008A05] font-semibold hover:bg-[#EDF8EE]"
                        >
                          Admin Panel
                        </button>
                      )}
                      <div className="my-1 border-t border-[#E6E6E6]" />
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          onSignOut();
                        }}
                        className="w-full text-left px-3.5 py-2 text-xs text-[#B42318] hover:bg-[#FDECEC]"
                      >
                        Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth('signin')}
                  className="text-[#1A1A1A] font-medium hover:text-[#00B207] transition-colors whitespace-nowrap"
                >
                  Sign In
                </button>
                <span aria-hidden="true">/</span>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="text-[#1A1A1A] font-medium hover:text-[#00B207] transition-colors whitespace-nowrap"
                >
                  Create Account
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Brand Header */}
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
        {/* Brand Wordmark */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen((prev) => !prev);
              setMobileSearchOpen(false);
            }}
            className="lg:hidden p-2 -ml-1 rounded-md text-[#1A1A1A] hover:bg-[#F5F5F5] min-w-[44px] min-h-[44px] flex items-center justify-center active:scale-95 transition-transform"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              onNavigate('home');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 group"
          >
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#00B207] flex items-center justify-center text-white transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#008A05]">
              <Leaf className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={2.2} />
            </span>
            <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#1A1A1A]">
              Stayhe
            </span>
          </button>
        </div>

        {/* Desktop & Tablet Search Bar */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex flex-1 max-w-xl items-center border border-[#E6E6E6] rounded-md overflow-hidden focus-within:border-[#00B207] transition-colors bg-white"
        >
          <div className="pl-3.5 text-[#666666]">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="search"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Search organic bowls, produce, cold-pressed drinks..."
            aria-label="Search organic food and groceries"
            className="w-full px-3 py-2.5 text-sm text-[#1A1A1A] placeholder:text-[#666666] focus:outline-none bg-transparent"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#00B207] hover:bg-[#008A05] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            Search
          </button>
        </form>

        {/* Right Actions */}
        <div className="flex items-center gap-1 sm:gap-4 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen((prev) => !prev);
              setMobileMenuOpen(false);
            }}
            aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
            className="md:hidden p-2 rounded-md text-[#1A1A1A] hover:text-[#00B207] hover:bg-[#F7F8F7] transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              onNavigate('account', 'wishlist');
              setMobileMenuOpen(false);
            }}
            aria-label={`Wishlist (${wishlistCount} items)`}
            className="relative p-2 rounded-md text-[#1A1A1A] hover:text-[#00B207] hover:bg-[#F7F8F7] transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <Heart className="w-5 h-5" />
            <AnimatePresence mode="popLayout">
              {wishlistCount > 0 && (
                <motion.span
                  key={wishlistCount}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#00B207] text-white text-[11px] font-semibold flex items-center justify-center tabular-nums"
                >
                  {wishlistCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onOpenCartDrawer}
            aria-label={`Open shopping cart with ${cartCount} items`}
            className="flex items-center gap-2.5 sm:gap-3 pl-2.5 sm:pl-3 pr-2 py-1.5 rounded-md hover:bg-[#F7F8F7] transition-colors border-l border-[#E6E6E6] min-h-[44px]"
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5 text-[#1A1A1A]" />
              <motion.span
                key={cartCount}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[#00B207] text-white text-[11px] font-semibold flex items-center justify-center tabular-nums"
              >
                {cartCount}
              </motion.span>
            </div>
            <div className="hidden sm:flex flex-col items-start text-left">
              <span className="text-[11px] text-[#666666] leading-tight">
                Shopping cart
              </span>
              <span className="text-sm font-semibold text-[#1A1A1A] tabular-nums leading-tight">
                ${cartSubtotal.toFixed(2)}
              </span>
            </div>
          </motion.button>
        </div>
      </div>

      {/* Collapsible Mobile Search Bar */}
      <AnimatePresence>
        {mobileSearchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-t border-[#E6E6E6] bg-[#FAFAFA] px-3.5 py-2.5"
          >
            <form
              onSubmit={handleSearch}
              className="flex items-center border border-[#E6E6E6] rounded-md overflow-hidden bg-white focus-within:border-[#00B207]"
            >
              <input
                type="search"
                autoFocus
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Search bowls, produce, juices..."
                className="w-full px-3 py-2 text-sm text-[#1A1A1A] focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#00B207] text-white text-sm font-semibold shrink-0"
              >
                Search
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary Navigation Links Row */}
      <nav
        aria-label="Primary navigation"
        className="hidden lg:block border-t border-[#E6E6E6] bg-white"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-12">
          <ul className="flex items-center gap-7">
            {navItems.map((item) => {
              const isActive =
                currentPage === item.route ||
                (item.route === 'shop' && currentPage === 'product');
              return (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.route, item.accountTab)}
                    className={`relative py-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'text-[#00B207]'
                        : 'text-[#666666] hover:text-[#1A1A1A]'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00B207]"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <span className="text-xs text-[#666666]">
            Certified Organic Kitchen &amp; Grocer
          </span>
        </div>
      </nav>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden border-t border-[#E6E6E6] bg-white px-4 py-4 space-y-4 shadow-lg max-h-[80vh] overflow-y-auto"
          >
            <div className="text-xs text-[#666666] flex items-center gap-1.5 pb-2 border-b border-[#E6E6E6]">
              <MapPin className="w-3.5 h-3.5 text-[#00B207] shrink-0" />
              <span>Free chilled delivery over $50 · Daily 7 AM – 9 PM</span>
            </div>

            <ul className="space-y-1">
              {navItems.map((item) => {
                const isActive = currentPage === item.route;
                return (
                  <li key={item.label}>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate(item.route, item.accountTab);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-md text-sm font-medium min-h-[44px] flex items-center justify-between transition-colors ${
                        isActive
                          ? 'bg-[#EDF8EE] text-[#008A05]'
                          : 'text-[#1A1A1A] hover:bg-[#F7F8F7]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="text-xs font-semibold text-[#00B207]">
                          Active
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="pt-3 border-t border-[#E6E6E6] flex items-center gap-3">
              {isSignedIn ? (
                <button
                  type="button"
                  onClick={() => {
                    onSignOut();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2.5 rounded-full border border-[#E6E6E6] text-sm font-semibold text-[#B42318] min-h-[44px]"
                >
                  Sign Out ({userFirstName || 'Member'})
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenAuth('signin');
                      setMobileMenuOpen(false);
                    }}
                    className="flex-1 py-2.5 rounded-full bg-[#00B207] text-white text-sm font-semibold min-h-[44px]"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenAuth('signup');
                      setMobileMenuOpen(false);
                    }}
                    className="flex-1 py-2.5 rounded-full border border-[#E6E6E6] text-[#1A1A1A] text-sm font-semibold min-h-[44px]"
                  >
                    Create Account
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

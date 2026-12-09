import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  ChevronRight,
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
  Trash2,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AccountTab,
  AddressInfo,
  OrderRecord,
  OrderStatus,
  Product,
  UserProfile,
} from '../types';
import { SafeImage } from './SafeImage';

interface AccountPageProps {
  activeTab: AccountTab;
  isSignedIn: boolean;
  profile: UserProfile | null;
  address: AddressInfo;
  orders: OrderRecord[];
  ordersLoading: boolean;
  ordersError: string | null;
  initialSelectedOrderId?: string | null;
  wishlistProducts: Product[];
  cartCount: number;
  onSelectTab: (tab: AccountTab) => void;
  onSaveProfile: (profile: {
    firstName: string;
    lastName: string;
    phone?: string;
    avatarUrl?: string;
  }) => Promise<void>;
  onUploadAvatar: (file: File) => Promise<void>;
  onSaveAddress: (address: AddressInfo) => Promise<void>;
  onCancelOrder: (orderId: string) => Promise<void>;
  onRetryOrders: () => void;
  onLogout: () => void;
  onSignIn: () => void;
  onNavigateHome: () => void;
  onGoToCart: () => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  ORDER_RECEIVED: 'Order received',
  PROCESSING: 'Processing',
  ON_THE_WAY: 'On the way',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

function statusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case 'DELIVERED':
      return 'text-[#008A05]';
    case 'CANCELLED':
      return 'text-[#B42318]';
    default:
      return 'text-[#B54708]';
  }
}

export const AccountPage: React.FC<AccountPageProps> = ({
  activeTab,
  isSignedIn,
  profile,
  address,
  orders,
  ordersLoading,
  ordersError,
  initialSelectedOrderId,
  wishlistProducts,
  cartCount,
  onSelectTab,
  onSaveProfile,
  onUploadAvatar,
  onSaveAddress,
  onCancelOrder,
  onRetryOrders,
  onLogout,
  onSignIn,
  onNavigateHome,
  onGoToCart,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
}) => {
  const [firstName, setFirstName] = useState(profile?.firstName || '');
  const [lastName, setLastName] = useState(profile?.lastName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatarUrl || '');
  const [addressForm, setAddressForm] = useState<AddressInfo>(address);

  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [savingAddress, setSavingAddress] = useState(false);
  const [addressSavedMsg, setAddressSavedMsg] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);

  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(
    orders.find((o) => o.id === initialSelectedOrderId) || orders[0] || null
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (profile) {
      setFirstName(profile.firstName || '');
      setLastName(profile.lastName || '');
      setPhone(profile.phone || '');
      setAvatarUrl(profile.avatarUrl || '');
    }
  }, [profile]);

  useEffect(() => {
    setAddressForm(address);
  }, [address]);

  useEffect(() => {
    if (initialSelectedOrderId) {
      const match = orders.find((o) => o.id === initialSelectedOrderId);
      if (match) {
        setSelectedOrder(match);
        return;
      }
    }
    if (selectedOrder) {
      const updated = orders.find((o) => o.id === selectedOrder.id);
      if (updated) {
        setSelectedOrder(updated);
      } else {
        setSelectedOrder(orders[0] || null);
      }
    } else if (orders.length > 0) {
      setSelectedOrder(orders[0]);
    }
  }, [initialSelectedOrderId, orders]);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProfileError(null);
    setUploadingAvatar(true);
    try {
      await onUploadAvatar(file);
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Unable to upload avatar image.'
      );
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSavedMsg(false);
    setProfileError(null);
    try {
      await onSaveProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        avatarUrl,
      });
      setProfileSavedMsg(true);
      setTimeout(() => setProfileSavedMsg(false), 3000);
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Unable to save profile changes.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAddress(true);
    setAddressSavedMsg(false);
    setAddressError(null);
    try {
      await onSaveAddress(addressForm);
      setAddressSavedMsg(true);
      setTimeout(() => setAddressSavedMsg(false), 3000);
    } catch (err) {
      setAddressError(
        err instanceof Error ? err.message : 'Unable to save delivery address.'
      );
    } finally {
      setSavingAddress(false);
    }
  };

  const handleCancelOrderClick = async (orderId: string) => {
    setCancellingOrderId(orderId);
    try {
      await onCancelOrder(orderId);
    } finally {
      setCancellingOrderId(null);
    }
  };

  if (!isSignedIn || !profile) {
    return (
      <main className="max-w-lg mx-auto px-4 py-16">
        <div className="border border-[#E6E6E6] rounded-xl p-8 bg-white text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#EDF8EE] text-[#00B207] flex items-center justify-center mx-auto">
            <LogIn className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#1A1A1A]">
            Sign in to your Stayhe account
          </h1>
          <p className="text-sm text-[#666666]">
            Sign in to manage your Stayhe profile, delivery address, wishlist, and real-time order tracking.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="px-6 py-3 rounded-full bg-[#00B207] hover:bg-[#008A05] text-white text-sm font-semibold transition-colors"
          >
            Sign In to Your Account
          </button>
        </div>
      </main>
    );
  }

  const navItems: {
    id: AccountTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'orders',
      label: 'Order History',
      icon: <Package className="w-4 h-4" />,
      badge: orders.length,
    },
    {
      id: 'wishlist',
      label: 'Wishlist',
      icon: <Heart className="w-4 h-4" />,
      badge: wishlistProducts.length,
    },
    {
      id: 'cart',
      label: 'Shopping Cart',
      icon: <ShoppingBag className="w-4 h-4" />,
      badge: cartCount,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  const trackingSteps: {
    status: OrderStatus;
    label: string;
    sub: string;
  }[] = [
    {
      status: 'ORDER_RECEIVED',
      label: 'Order received',
      sub: 'Order confirmed in Stayhe',
    },
    {
      status: 'PROCESSING',
      label: 'Processing',
      sub: 'Kitchen & cold-pack prep',
    },
    {
      status: 'ON_THE_WAY',
      label: 'On the way',
      sub: 'Chilled courier en route',
    },
    {
      status: 'DELIVERED',
      label: 'Delivered',
      sub: 'Left at destination',
    },
  ];

  return (
    <main>
      {/* Breadcrumb */}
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
          <span>Account</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#00B207] font-medium capitalize">
            {activeTab === 'orders' ? 'Order History' : activeTab}
          </span>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Mobile Horizontal Account Tabs */}
        <div className="lg:hidden -mx-4 px-4 pb-4 mb-6 flex items-center gap-2 overflow-x-auto snap-x snap-mandatory border-b border-[#E6E6E6]">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'cart') {
                    onGoToCart();
                  } else {
                    onSelectTab(item.id);
                  }
                }}
                className={`snap-start shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors min-h-[38px] whitespace-nowrap ${
                  isActive
                    ? 'bg-[#00B207] border-[#00B207] text-white'
                    : 'bg-white border-[#E6E6E6] text-[#1A1A1A]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="opacity-80 tabular-nums">({item.badge})</span>
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onLogout}
            className="snap-start shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-[#E6E6E6] bg-white text-[#B42318] min-h-[38px] whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log-out</span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Desktop Left Account Navigation Menu */}
          <aside className="hidden lg:block w-64 shrink-0 border border-[#E6E6E6] rounded-lg bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E6E6E6]">
              <h2 className="font-display text-base font-bold text-[#1A1A1A]">
                Navigation
              </h2>
            </div>
            <nav aria-label="Account navigation" className="py-2">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === 'cart') {
                        onGoToCart();
                      } else {
                        onSelectTab(item.id);
                      }
                    }}
                    className={`w-full flex items-center justify-between px-5 py-3 text-sm transition-colors ${
                      isActive
                        ? 'bg-[#EDF8EE] text-[#1A1A1A] font-semibold'
                        : 'text-[#666666] hover:bg-[#FAFAFA] hover:text-[#1A1A1A]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className={isActive ? 'text-[#00B207]' : ''}>
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="text-xs tabular-nums text-[#666666]">
                        ({item.badge})
                      </span>
                    )}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-5 py-3 text-sm text-[#666666] hover:bg-[#FDECEC] hover:text-[#B42318] transition-colors border-t border-[#E6E6E6] mt-1"
              >
                <LogOut className="w-4 h-4" />
                <span>Log-out</span>
              </button>
            </nav>
          </aside>

          {/* Main Account Content Panels */}
          <div className="flex-1 w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-8"
              >
                {activeTab === 'settings' && (
                  <>
                    {/* Account Settings Form */}
                    <form
                      onSubmit={handleProfileSubmit}
                      className="border border-[#E6E6E6] rounded-lg bg-white overflow-hidden"
                    >
                      <div className="px-6 py-4 border-b border-[#E6E6E6] flex items-center justify-between">
                        <h1 className="font-display text-lg font-semibold text-[#1A1A1A]">
                          Account Settings
                        </h1>
                        {profileSavedMsg && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#008A05]">
                            <Check className="w-3.5 h-3.5" />
                            Profile updated
                          </span>
                        )}
                      </div>

                      <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                        <div className="md:col-span-7 space-y-4">
                          {profileError && (
                            <p
                              role="alert"
                              className="text-xs font-medium text-[#B42318] bg-[#FDECEC] border border-[#FECDCA] rounded-md px-3 py-2"
                            >
                              {profileError}
                            </p>
                          )}

                          <div>
                            <label
                              htmlFor="acc-first-name"
                              className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                            >
                              First Name
                            </label>
                            <input
                              id="acc-first-name"
                              type="text"
                              required
                              value={firstName}
                              onChange={(e) => setFirstName(e.target.value)}
                              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="acc-last-name"
                              className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                            >
                              Last Name
                            </label>
                            <input
                              id="acc-last-name"
                              type="text"
                              required
                              value={lastName}
                              onChange={(e) => setLastName(e.target.value)}
                              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="acc-email"
                              className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                            >
                              Email
                            </label>
                            <input
                              id="acc-email"
                              type="email"
                              disabled
                              value={profile.email}
                              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md bg-[#FAFAFA] text-[#666666] cursor-not-allowed"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="acc-phone"
                              className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                            >
                              Phone Number
                            </label>
                            <input
                              id="acc-phone"
                              type="tel"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              placeholder="(415) 555-0192"
                              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={savingProfile}
                            className="px-6 py-2.5 rounded-full bg-[#00B207] hover:bg-[#008A05] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                          >
                            {savingProfile ? 'Saving...' : 'Save Changes'}
                          </button>
                        </div>

                        {/* Profile Photo Upload */}
                        <div className="md:col-span-5 flex flex-col items-center justify-center text-center">
                          <div className="w-40 h-40 rounded-full overflow-hidden border-2 border-[#E6E6E6] bg-[#F7F8F7] mb-4">
                            <SafeImage
                              src={avatarUrl}
                              alt={`${firstName} ${lastName}`}
                              fallbackTitle={`${firstName} ${lastName}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            onChange={handlePhotoChange}
                            className="hidden"
                          />
                          <button
                            type="button"
                            disabled={uploadingAvatar}
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-2 px-5 py-2 rounded-full border-2 border-[#00B207] text-[#00B207] hover:bg-[#EDF8EE] disabled:opacity-60 text-sm font-semibold transition-colors"
                          >
                            <Camera className="w-4 h-4" />
                            <span>
                              {uploadingAvatar ? 'Uploading...' : 'Choose Image'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </form>

                    {/* Billing / Delivery Address Form */}
                    <form
                      onSubmit={handleAddressSubmit}
                      className="border border-[#E6E6E6] rounded-lg bg-white overflow-hidden"
                    >
                      <div className="px-6 py-4 border-b border-[#E6E6E6] flex items-center justify-between">
                        <h2 className="font-display text-lg font-semibold text-[#1A1A1A]">
                          Billing &amp; Delivery Address
                        </h2>
                        {addressSavedMsg && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#008A05]">
                            <Check className="w-3.5 h-3.5" />
                            Address saved
                          </span>
                        )}
                      </div>

                      <div className="p-6 space-y-4">
                        {addressError && (
                          <p
                            role="alert"
                            className="text-xs font-medium text-[#B42318] bg-[#FDECEC] border border-[#FECDCA] rounded-md px-3 py-2"
                          >
                            {addressError}
                          </p>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label
                              htmlFor="addr-first"
                              className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                            >
                              First Name
                            </label>
                            <input
                              id="addr-first"
                              type="text"
                              required
                              value={addressForm.firstName}
                              onChange={(e) =>
                                setAddressForm({
                                  ...addressForm,
                                  firstName: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="addr-last"
                              className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                            >
                              Last Name
                            </label>
                            <input
                              id="addr-last"
                              type="text"
                              required
                              value={addressForm.lastName}
                              onChange={(e) =>
                                setAddressForm({
                                  ...addressForm,
                                  lastName: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="addr-phone"
                              className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                            >
                              Delivery Phone
                            </label>
                            <input
                              id="addr-phone"
                              type="tel"
                              required
                              value={addressForm.phone}
                              onChange={(e) =>
                                setAddressForm({
                                  ...addressForm,
                                  phone: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label
                              htmlFor="addr-street"
                              className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                            >
                              Street Address
                            </label>
                            <input
                              id="addr-street"
                              type="text"
                              required
                              value={addressForm.streetAddress}
                              onChange={(e) =>
                                setAddressForm({
                                  ...addressForm,
                                  streetAddress: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="addr-company"
                              className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                            >
                              Company / Delivery Note (Optional)
                            </label>
                            <input
                              id="addr-company"
                              type="text"
                              value={addressForm.companyOrNote}
                              onChange={(e) =>
                                setAddressForm({
                                  ...addressForm,
                                  companyOrNote: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div>
                            <label
                              htmlFor="addr-city"
                              className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                            >
                              City
                            </label>
                            <input
                              id="addr-city"
                              type="text"
                              required
                              value={addressForm.city}
                              onChange={(e) =>
                                setAddressForm({
                                  ...addressForm,
                                  city: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="addr-state"
                              className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                            >
                              State / Province
                            </label>
                            <input
                              id="addr-state"
                              type="text"
                              value={addressForm.state}
                              onChange={(e) =>
                                setAddressForm({
                                  ...addressForm,
                                  state: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="addr-zip"
                              className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                            >
                              Postal / Zip Code
                            </label>
                            <input
                              id="addr-zip"
                              type="text"
                              required
                              value={addressForm.zipCode}
                              onChange={(e) =>
                                setAddressForm({
                                  ...addressForm,
                                  zipCode: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="addr-country"
                              className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                            >
                              Country
                            </label>
                            <input
                              id="addr-country"
                              type="text"
                              required
                              value={addressForm.country}
                              onChange={(e) =>
                                setAddressForm({
                                  ...addressForm,
                                  country: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={savingAddress}
                          className="px-6 py-2.5 rounded-full bg-[#00B207] hover:bg-[#008A05] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                        >
                          {savingAddress ? 'Saving Address...' : 'Save Changes'}
                        </button>
                      </div>
                    </form>
                  </>
                )}

                {activeTab === 'dashboard' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="border border-[#E6E6E6] rounded-lg p-6 bg-white flex flex-col items-center text-center">
                        <div className="w-20 h-20 rounded-full overflow-hidden border border-[#E6E6E6] mb-3">
                          <SafeImage
                            src={profile.avatarUrl || ''}
                            alt={profile.firstName}
                            fallbackTitle={`${profile.firstName} ${profile.lastName}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <h2 className="font-display text-lg font-semibold text-[#1A1A1A]">
                          {profile.firstName} {profile.lastName}
                        </h2>
                        <p className="text-xs text-[#666666] mb-3">
                          {profile.role === 'ROLE_ADMIN'
                            ? 'Stayhe Administrator'
                            : 'Stayhe Organic Member'}
                        </p>
                        <button
                          type="button"
                          onClick={() => onSelectTab('settings')}
                          className="text-sm font-semibold text-[#00B207] hover:text-[#008A05]"
                        >
                          Edit Profile
                        </button>
                      </div>

                      <div className="border border-[#E6E6E6] rounded-lg p-6 bg-white flex flex-col justify-between">
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wide text-[#666666]">
                            Default Delivery Address
                          </span>
                          {address.streetAddress ? (
                            <>
                              <h3 className="font-display text-base font-semibold text-[#1A1A1A] mt-2">
                                {address.firstName} {address.lastName}
                              </h3>
                              <p className="text-sm text-[#666666] mt-1">
                                {[
                                  address.streetAddress,
                                  address.city,
                                  address.state,
                                  address.zipCode,
                                  address.country,
                                ]
                                  .filter(Boolean)
                                  .join(', ')}
                              </p>
                            </>
                          ) : (
                            <p className="text-sm text-[#666666] mt-2">
                              No saved delivery address yet.
                            </p>
                          )}
                          <p className="text-sm text-[#1A1A1A] mt-2">
                            {profile.email}
                            {profile.phone ? ` · ${profile.phone}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelectTab('settings')}
                          className="text-sm font-semibold text-[#00B207] hover:text-[#008A05] self-start mt-4"
                        >
                          Edit Address
                        </button>
                      </div>
                    </div>

                    <div className="border border-[#E6E6E6] rounded-lg bg-white overflow-hidden">
                      <div className="px-6 py-4 border-b border-[#E6E6E6] flex items-center justify-between">
                        <h2 className="font-display text-base font-semibold text-[#1A1A1A]">
                          Recent Order History
                        </h2>
                        <button
                          type="button"
                          onClick={() => onSelectTab('orders')}
                          className="text-xs font-semibold text-[#00B207] hover:text-[#008A05]"
                        >
                          View All
                        </button>
                      </div>

                      {ordersLoading ? (
                        <div className="p-6 text-sm text-[#666666]">
                          Loading your orders...
                        </div>
                      ) : orders.length === 0 ? (
                        <div className="p-6 text-sm text-[#666666]">
                          You haven&apos;t placed any orders yet.
                        </div>
                      ) : (
                        <>
                          <div className="md:hidden divide-y divide-[#E6E6E6]">
                            {orders.slice(0, 3).map((ord) => (
                              <div key={ord.id} className="p-4 space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-xs font-semibold text-[#1A1A1A]">
                                    #{ord.orderNumber}
                                  </span>
                                  <span
                                    className={`text-xs font-semibold ${statusBadgeClass(
                                      ord.status
                                    )}`}
                                  >
                                    {ORDER_STATUS_LABELS[ord.status]}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between text-xs text-[#666666]">
                                  <span>{ord.date}</span>
                                  <span className="font-semibold text-[#1A1A1A] tabular-nums">
                                    ${ord.total.toFixed(2)} ({ord.itemCount} items)
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedOrder(ord);
                                    onSelectTab('orders');
                                  }}
                                  className="text-xs font-semibold text-[#00B207] hover:text-[#008A05] pt-1"
                                >
                                  View Details
                                </button>
                              </div>
                            ))}
                          </div>

                          <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-left text-sm">
                              <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666] border-b border-[#E6E6E6]">
                                <tr>
                                  <th className="py-3 px-5">Order ID</th>
                                  <th className="py-3 px-4">Date</th>
                                  <th className="py-3 px-4">Total</th>
                                  <th className="py-3 px-4">Status</th>
                                  <th className="py-3 px-4 text-right">Details</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#E6E6E6]">
                                {orders.slice(0, 3).map((ord) => (
                                  <tr key={ord.id}>
                                    <td className="py-3.5 px-5 font-mono text-xs font-semibold text-[#1A1A1A]">
                                      #{ord.orderNumber}
                                    </td>
                                    <td className="py-3.5 px-4 text-[#666666]">
                                      {ord.date}
                                    </td>
                                    <td className="py-3.5 px-4 font-semibold tabular-nums">
                                      ${ord.total.toFixed(2)} ({ord.itemCount} items)
                                    </td>
                                    <td className="py-3.5 px-4">
                                      <span
                                        className={`text-xs font-semibold ${statusBadgeClass(
                                          ord.status
                                        )}`}
                                      >
                                        {ORDER_STATUS_LABELS[ord.status]}
                                      </span>
                                    </td>
                                    <td className="py-3.5 px-4 text-right">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSelectedOrder(ord);
                                          onSelectTab('orders');
                                        }}
                                        className="text-xs font-semibold text-[#00B207] hover:text-[#008A05]"
                                      >
                                        View Details
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'orders' && (
                  <div className="space-y-6">
                    <div className="border border-[#E6E6E6] rounded-lg bg-white overflow-hidden">
                      <div className="px-6 py-4 border-b border-[#E6E6E6] flex items-center justify-between">
                        <h1 className="font-display text-lg font-semibold text-[#1A1A1A]">
                          Order History
                        </h1>
                        <button
                          type="button"
                          onClick={onRetryOrders}
                          className="text-xs font-semibold text-[#00B207] hover:text-[#008A05]"
                        >
                          Refresh
                        </button>
                      </div>

                      {ordersError ? (
                        <div className="p-8 text-center space-y-3">
                          <p className="text-sm text-[#B42318]">{ordersError}</p>
                          <button
                            type="button"
                            onClick={onRetryOrders}
                            className="px-4 py-2 rounded-md bg-[#00B207] text-white text-xs font-semibold"
                          >
                            Retry
                          </button>
                        </div>
                      ) : ordersLoading ? (
                        <div className="p-8 text-center text-sm text-[#666666]">
                          Loading order history...
                        </div>
                      ) : orders.length === 0 ? (
                        <div className="p-10 text-center space-y-3">
                          <p className="text-sm text-[#666666]">
                            You have no orders yet. Explore the Stayhe menu to place your first healthy order.
                          </p>
                          <button
                            type="button"
                            onClick={onNavigateHome}
                            className="px-5 py-2.5 rounded-full bg-[#00B207] text-white text-sm font-semibold"
                          >
                            Explore Menu
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="md:hidden divide-y divide-[#E6E6E6]">
                            {orders.map((ord) => (
                              <div
                                key={ord.id}
                                className={`p-4 space-y-2 ${
                                  selectedOrder?.id === ord.id ? 'bg-[#F7F8F7]' : ''
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-xs font-semibold text-[#1A1A1A]">
                                    #{ord.orderNumber}
                                  </span>
                                  <span
                                    className={`text-xs font-semibold ${statusBadgeClass(
                                      ord.status
                                    )}`}
                                  >
                                    {ORDER_STATUS_LABELS[ord.status]}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between text-xs text-[#666666]">
                                  <span>{ord.date}</span>
                                  <span className="font-semibold text-[#1A1A1A] tabular-nums">
                                    ${ord.total.toFixed(2)} ({ord.itemCount} items)
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setSelectedOrder(ord)}
                                  className="text-xs font-semibold text-[#00B207] hover:text-[#008A05] pt-1"
                                >
                                  Inspect Receipt
                                </button>
                              </div>
                            ))}
                          </div>

                          <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-left text-sm">
                              <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666] border-b border-[#E6E6E6]">
                                <tr>
                                  <th className="py-3 px-5">Order ID</th>
                                  <th className="py-3 px-4">Date</th>
                                  <th className="py-3 px-4">Total</th>
                                  <th className="py-3 px-4">Status</th>
                                  <th className="py-3 px-4 text-right">Action</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#E6E6E6]">
                                {orders.map((ord) => (
                                  <tr
                                    key={ord.id}
                                    className={
                                      selectedOrder?.id === ord.id
                                        ? 'bg-[#F7F8F7]'
                                        : ''
                                    }
                                  >
                                    <td className="py-3.5 px-5 font-mono text-xs font-semibold text-[#1A1A1A]">
                                      #{ord.orderNumber}
                                    </td>
                                    <td className="py-3.5 px-4 text-[#666666]">
                                      {ord.date}
                                    </td>
                                    <td className="py-3.5 px-4 font-semibold tabular-nums">
                                      ${ord.total.toFixed(2)} ({ord.itemCount} items)
                                    </td>
                                    <td className="py-3.5 px-4">
                                      <span
                                        className={`text-xs font-semibold ${statusBadgeClass(
                                          ord.status
                                        )}`}
                                      >
                                        {ORDER_STATUS_LABELS[ord.status]}
                                      </span>
                                    </td>
                                    <td className="py-3.5 px-4 text-right">
                                      <button
                                        type="button"
                                        onClick={() => setSelectedOrder(ord)}
                                        className="text-xs font-semibold text-[#00B207] hover:text-[#008A05]"
                                      >
                                        Inspect Receipt
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </>
                      )}
                    </div>

                    {selectedOrder && (
                      <motion.div
                        key={selectedOrder.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="border border-[#E6E6E6] rounded-lg p-5 sm:p-6 bg-white space-y-6"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E6E6E6]">
                          <div>
                            <h3 className="font-display text-base font-semibold text-[#1A1A1A]">
                              Order #{selectedOrder.orderNumber} Tracking &amp; Receipt
                            </h3>
                            <p className="text-xs text-[#666666] mt-0.5">
                              Delivered to {selectedOrder.deliveryAddress}
                            </p>
                          </div>

                          <div className="flex items-center gap-3">
                            <span
                              className={`text-xs font-semibold ${statusBadgeClass(
                                selectedOrder.status
                              )}`}
                            >
                              {ORDER_STATUS_LABELS[selectedOrder.status]}
                            </span>
                            {(selectedOrder.status === 'ORDER_RECEIVED' ||
                              selectedOrder.status === 'PROCESSING') && (
                              <button
                                type="button"
                                disabled={cancellingOrderId === selectedOrder.id}
                                onClick={() =>
                                  handleCancelOrderClick(selectedOrder.id)
                                }
                                className="px-3 py-1.5 rounded-md border border-[#FECDCA] text-[#B42318] hover:bg-[#FDECEC] text-xs font-semibold disabled:opacity-50"
                              >
                                {cancellingOrderId === selectedOrder.id
                                  ? 'Cancelling...'
                                  : 'Cancel Order'}
                              </button>
                            )}
                          </div>
                        </div>

                        {/* 4-Step Order Tracking Stepper */}
                        {selectedOrder.status === 'CANCELLED' ? (
                          <div className="p-4 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] flex items-center gap-3 text-sm text-[#B42318]">
                            <XCircle className="w-5 h-5 shrink-0" />
                            <span>
                              This order was cancelled and inventory quantities have been released.
                            </span>
                          </div>
                        ) : (
                          <div aria-label="Order tracking progress">
                            {(() => {
                              const currentIdx = trackingSteps.findIndex(
                                (s) => s.status === selectedOrder.status
                              );
                              const activeIndex = currentIdx >= 0 ? currentIdx : 0;

                              return (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                                  {trackingSteps.map((st, idx) => {
                                    const completed = idx <= activeIndex;
                                    return (
                                      <div
                                        key={st.status}
                                        className={`p-3.5 rounded-lg border ${
                                          completed
                                            ? 'border-[#00B207] bg-[#F7FBF7]'
                                            : 'border-[#E6E6E6] bg-[#FAFAFA]'
                                        }`}
                                      >
                                        <div className="flex items-center gap-2.5">
                                          <span
                                            className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                                              completed
                                                ? 'bg-[#00B207] text-white'
                                                : 'bg-[#E6E6E6] text-[#666666]'
                                            }`}
                                          >
                                            {completed ? (
                                              <Check className="w-3.5 h-3.5" />
                                            ) : (
                                              idx + 1
                                            )}
                                          </span>
                                          <span className="text-xs font-semibold text-[#1A1A1A]">
                                            {st.label}
                                          </span>
                                        </div>
                                        <p className="text-[11px] text-[#666666] mt-1 pl-8">
                                          {st.sub}
                                        </p>
                                      </div>
                                    );
                                  })}
                                </div>
                              );
                            })()}
                          </div>
                        )}

                        {/* Payment Summary Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-lg bg-[#FAFAFA] border border-[#E6E6E6] text-xs">
                          <div>
                            <span className="block text-[#666666]">
                              Payment Method
                            </span>
                            <span className="font-semibold text-[#1A1A1A]">
                              {selectedOrder.paymentMethodLabel}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[#666666]">
                              Payment Status
                            </span>
                            <span
                              className={`font-semibold ${
                                selectedOrder.paymentStatus === 'PAID'
                                  ? 'text-[#008A05]'
                                  : selectedOrder.paymentStatus === 'FAILED'
                                  ? 'text-[#B42318]'
                                  : 'text-[#B54708]'
                              }`}
                            >
                              {selectedOrder.paymentStatus}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[#666666]">
                              Transaction / Ref ID
                            </span>
                            <span className="font-mono font-semibold text-[#1A1A1A]">
                              {selectedOrder.transactionId ||
                                selectedOrder.orderNumber}
                            </span>
                          </div>
                        </div>

                        <ul className="space-y-2 text-sm">
                          {selectedOrder.items.map((item, idx) => (
                            <li
                              key={`${item.productId}-${idx}`}
                              className="flex items-center justify-between"
                            >
                              <span className="text-[#1A1A1A]">
                                {item.productName} × {item.quantity}
                              </span>
                              <span className="font-semibold tabular-nums">
                                ${item.subtotal.toFixed(2)}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <div className="pt-3 border-t border-[#E6E6E6] flex items-center justify-between text-sm font-bold text-[#1A1A1A] tabular-nums">
                          <span>
                            Total (Shipping:{' '}
                            {selectedOrder.shippingFee === 0
                              ? 'Free'
                              : `$${selectedOrder.shippingFee.toFixed(2)}`}
                            )
                          </span>
                          <span>${selectedOrder.total.toFixed(2)}</span>
                        </div>
                      </motion.div>
                    )}
                  </div>
                )}

                {activeTab === 'wishlist' && (
                  <div className="border border-[#E6E6E6] rounded-lg bg-white overflow-hidden">
                    <div className="px-6 py-4 border-b border-[#E6E6E6]">
                      <h1 className="font-display text-lg font-semibold text-[#1A1A1A]">
                        My Wishlist ({wishlistProducts.length})
                      </h1>
                    </div>

                    {wishlistProducts.length === 0 ? (
                      <div className="p-10 text-center">
                        <p className="text-sm text-[#666666] mb-4">
                          You have no saved items yet. Click the heart icon on any item in the shop to save it here.
                        </p>
                        <button
                          type="button"
                          onClick={onNavigateHome}
                          className="px-5 py-2.5 rounded-full bg-[#00B207] text-white text-sm font-semibold"
                        >
                          Explore Menu
                        </button>
                      </div>
                    ) : (
                      <div className="divide-y divide-[#E6E6E6]">
                        {wishlistProducts.map((product) => (
                          <div
                            key={product.id}
                            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-20 h-16 rounded-md overflow-hidden border border-[#E6E6E6] bg-[#F7F8F7] shrink-0">
                                <SafeImage
                                  src={product.images[0] || ''}
                                  alt={product.name}
                                  fallbackTitle={product.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div>
                                <button
                                  type="button"
                                  onClick={() => onOpenProduct(product)}
                                  className="font-semibold text-sm text-[#1A1A1A] hover:text-[#00B207] text-left"
                                >
                                  {product.name}
                                </button>
                                <p className="text-xs text-[#666666] mt-0.5 tabular-nums">
                                  ${product.price.toFixed(2)} ·{' '}
                                  {product.inStock ? 'In Stock' : 'Out of Stock'}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                disabled={!product.inStock}
                                onClick={() => onAddToCart(product)}
                                className="px-4 py-2 rounded-full bg-[#00B207] hover:bg-[#008A05] disabled:bg-[#E6E6E6] disabled:text-[#666666] text-white text-xs font-semibold transition-colors"
                              >
                                {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleWishlist(product.id)}
                                aria-label={`Remove ${product.name} from wishlist`}
                                className="p-2 text-[#666666] hover:text-[#EA4B48]"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>
    </main>
  );
};

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AboutPage, ContactPage } from './components/AboutContactPages';
import { AccountPage } from './components/AccountPage';
import { AdminPage } from './components/AdminPage';
import { AuthPages } from './components/AuthPages';
import { BlogPage } from './components/BlogPage';
import { CartDrawer } from './components/CartDrawer';
import { CartPage } from './components/CartPage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { QuickViewModal } from './components/QuickViewModal';
import { ShopPage } from './components/ShopPage';
import { useAuth } from './context/AuthContext';
import { stayheApi } from './services/api';
import {
  AccountTab,
  AddressInfo,
  AdminCategoryPayload,
  AdminProductPayload,
  AuthMode,
  BlogPost,
  CartItem,
  Category,
  CreateOrderPayload,
  OrderRecord,
  OrderStatus,
  PageRoute,
  Product,
  SortOption,
} from './types';

const CART_STORAGE_KEY = 'stayhe_cart_items';

const EMPTY_ADDRESS: AddressInfo = {
  firstName: '',
  lastName: '',
  companyOrNote: '',
  streetAddress: '',
  apartment: '',
  city: '',
  state: '',
  zipCode: '',
  country: 'United States',
  phone: '',
  email: '',
};

function readStoredCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const {
    user,
    setUser,
    isAuthenticated,
    isAdmin,
    login,
    register,
    logout,
    setOnUnauthorizedRedirect,
  } = useAuth();

  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [accountTab, setAccountTab] = useState<AccountTab>('settings');

  // Public Catalog & Blog state
  const [categories, setCategories] = useState<Category[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);

  const [homeLoading, setHomeLoading] = useState(true);
  const [homeError, setHomeError] = useState<string | null>(null);
  const [shopLoading, setShopLoading] = useState(false);
  const [shopError, setShopError] = useState<string | null>(null);
  const [blogLoading, setBlogLoading] = useState(false);
  const [blogError, setBlogError] = useState<string | null>(null);

  // Shop Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(100);
  const [minRating, setMinRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  // Product Detail & Quick View
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Cart & Wishlist State
  const [cartItems, setCartItems] = useState<CartItem[]>(() => readStoredCart());
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Orders & Admin State
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [adminOrders, setAdminOrders] = useState<OrderRecord[]>([]);
  const [adminOrdersLoading, setAdminOrdersLoading] = useState(false);
  const [adminOrdersError, setAdminOrdersError] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    }
  }, [cartItems]);

  useEffect(() => {
    setOnUnauthorizedRedirect(() => {
      setOrders([]);
      setAdminOrders([]);
      setWishlistProducts([]);
      setAuthMode('signin');
      setCurrentPage('auth');
      showToast('Session expired. Please sign in again.');
    });
    return () => setOnUnauthorizedRedirect(null);
  }, [setOnUnauthorizedRedirect, showToast]);

  const loadCatalog = useCallback(async () => {
    setHomeLoading(true);
    setHomeError(null);
    try {
      const [catRes, prodRes] = await Promise.all([
        stayheApi.getCategories(),
        stayheApi.getProducts({ size: 50 }),
      ]);
      const counts = new Map<string, number>();
      prodRes.data.forEach((p) => {
        counts.set(p.categoryId, (counts.get(p.categoryId) || 0) + 1);
      });
      setCategories(
        catRes.data.map((c) => ({
          ...c,
          productCount: counts.get(c.id) || 0,
        }))
      );
      setAllProducts(prodRes.data);
      setFilteredProducts(prodRes.data);
      setActiveProduct((prev) => prev || prodRes.data[0] || null);
    } catch (err) {
      setHomeError(
        err instanceof Error
          ? err.message
          : 'Unable to load Stayhe catalog from the backend.'
      );
    } finally {
      setHomeLoading(false);
    }
  }, []);

  const loadShopProducts = useCallback(async () => {
    setShopLoading(true);
    setShopError(null);
    try {
      const res = await stayheApi.getProducts({
        searchQuery,
        categoryId: selectedCategoryId,
        minPrice,
        maxPrice,
        minRating,
        tags: selectedTags,
        sortBy,
        size: 50,
      });
      setFilteredProducts(res.data);
    } catch (err) {
      setShopError(
        err instanceof Error
          ? err.message
          : 'Unable to load filtered products. Please try again.'
      );
    } finally {
      setShopLoading(false);
    }
  }, [
    searchQuery,
    selectedCategoryId,
    minPrice,
    maxPrice,
    minRating,
    selectedTags,
    sortBy,
  ]);

  const loadBlog = useCallback(async () => {
    setBlogLoading(true);
    setBlogError(null);
    try {
      const res = await stayheApi.getBlogPosts();
      setBlogPosts(res.data);
    } catch (err) {
      setBlogError(
        err instanceof Error
          ? err.message
          : 'Unable to load Healthy Guides right now.'
      );
    } finally {
      setBlogLoading(false);
    }
  }, []);

  const loadUserOrders = useCallback(async () => {
    if (!isAuthenticated) {
      setOrders([]);
      return;
    }
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      const res = await stayheApi.getOrderHistory();
      setOrders(res.data);
    } catch (err) {
      setOrdersError(
        err instanceof Error ? err.message : 'Unable to load your order history.'
      );
    } finally {
      setOrdersLoading(false);
    }
  }, [isAuthenticated]);

  const loadWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlistProducts([]);
      return;
    }
    try {
      const res = await stayheApi.getWishlist();
      setWishlistProducts(res.data);
    } catch {
      // Handled silently unless user opens wishlist
    }
  }, [isAuthenticated]);

  const loadAdminOrders = useCallback(async () => {
    if (!isAuthenticated || !isAdmin) {
      setAdminOrders([]);
      return;
    }
    setAdminOrdersLoading(true);
    setAdminOrdersError(null);
    try {
      const res = await stayheApi.getAdminOrders();
      setAdminOrders(res.data);
    } catch (err) {
      setAdminOrdersError(
        err instanceof Error ? err.message : 'Unable to load admin orders.'
      );
    } finally {
      setAdminOrdersLoading(false);
    }
  }, [isAuthenticated, isAdmin]);

  useEffect(() => {
    loadCatalog();
    loadBlog();
  }, [loadCatalog, loadBlog]);

  useEffect(() => {
    loadShopProducts();
  }, [loadShopProducts]);

  useEffect(() => {
    if (isAuthenticated) {
      loadUserOrders();
      loadWishlist();
      if (isAdmin) {
        loadAdminOrders();
      }
    } else {
      setOrders([]);
      setWishlistProducts([]);
      setAdminOrders([]);
    }
  }, [isAuthenticated, isAdmin, loadUserOrders, loadWishlist, loadAdminOrders]);

  const navigateTo = (page: PageRoute, nextAccountTab?: AccountTab) => {
    setCurrentPage(page);
    if (nextAccountTab) {
      setAccountTab(nextAccountTab);
    }
    if (page !== 'cart') {
      setLastOrder(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuth = (mode: AuthMode = 'signin') => {
    setAuthMode(mode);
    navigateTo('auth');
  };

  const handleSelectCategory = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    setCurrentPage('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (query: string) => {
    setSearchQuery(query);
    setCurrentPage('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategoryId('all');
    setMinPrice(0);
    setMaxPrice(100);
    setMinRating(0);
    setSelectedTags([]);
    setSortBy('featured');
  };

  const handleToggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    if (!product.inStock) return;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: Math.min(
                  product.stockCount || item.quantity + quantity,
                  item.quantity + quantity
                ),
              }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    showToast(`Added "${product.name}" to cart`);
  };

  const handleUpdateCartQuantity = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const wishlistIds = useMemo(() => {
    const ids = new Set<string>(user?.wishlistProductIds || []);
    wishlistProducts.forEach((p) => ids.add(p.id));
    return ids;
  }, [user?.wishlistProductIds, wishlistProducts]);

  const handleToggleWishlist = async (productId: string) => {
    if (!isAuthenticated) {
      showToast('Sign in to save items to your wishlist');
      handleOpenAuth('signin');
      return;
    }

    const currentlySaved = wishlistIds.has(productId);
    try {
      const res = currentlySaved
        ? await stayheApi.removeFromWishlist(productId)
        : await stayheApi.addToWishlist(productId);
      setUser(res.data);
      await loadWishlist();
      showToast(currentlySaved ? 'Removed from wishlist' : 'Saved to wishlist');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to update wishlist.'
      );
    }
  };

  const handleOpenProduct = async (product: Product) => {
    setActiveProduct(product);
    navigateTo('product');
    try {
      const [detailRes, relatedRes] = await Promise.all([
        stayheApi.getProductById(product.id),
        stayheApi.getRelatedProducts(product.id, 4),
      ]);
      setActiveProduct(detailRes.data);
      setRelatedProducts(relatedRes.data);
    } catch {
      // Keep already-selected product summary if detail refresh fails
    }
  };

  const handleProductUpdated = (updated: Product) => {
    setActiveProduct(updated);
    setAllProducts((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
    setFilteredProducts((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
  };

  const handleCreateOrder = async (
    payload: CreateOrderPayload
  ): Promise<OrderRecord> => {
    setIsPlacingOrder(true);
    try {
      const res = await stayheApi.createOrder(payload);
      return res.data;
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handleOrderCompleted = (completedOrder: OrderRecord) => {
    setOrders((prev) => [
      completedOrder,
      ...prev.filter((o) => o.id !== completedOrder.id),
    ]);
    if (isAdmin) {
      setAdminOrders((prev) => [
        completedOrder,
        ...prev.filter((o) => o.id !== completedOrder.id),
      ]);
    }
    setLastOrder(completedOrder);
    setCartItems([]);
    loadCatalog();
    showToast(`Order #${completedOrder.orderNumber} confirmed`);
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      const res = await stayheApi.cancelOrder(orderId);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.data : o)));
      if (isAdmin) {
        setAdminOrders((prev) =>
          prev.map((o) => (o.id === orderId ? res.data : o))
        );
      }
      loadCatalog();
      showToast(`Order #${res.data.orderNumber} cancelled`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to cancel order.'
      );
    }
  };

  const handleSaveProfile = async (updated: {
    firstName: string;
    lastName: string;
    phone?: string;
    avatarUrl?: string;
  }) => {
    const res = await stayheApi.updateUserProfile(updated);
    setUser(res.data);
    showToast('Account settings saved');
  };

  const handleUploadAvatar = async (file: File) => {
    const res = await stayheApi.uploadAvatar(file);
    setUser(res.data);
    showToast('Profile photo updated');
  };

  const handleSaveAddress = async (updated: AddressInfo) => {
    const res = await stayheApi.updateAddresses({
      billingAddress: updated,
      shippingAddress: updated,
    });
    setUser(res.data);
    showToast('Delivery address updated');
  };

  const handleSignOut = () => {
    logout();
    setOrders([]);
    setAdminOrders([]);
    setWishlistProducts([]);
    if (currentPage === 'admin') {
      navigateTo('home');
    }
    showToast('Signed out of Stayhe');
  };

  const handleLogin = async (payload: {
    email: string;
    password: string;
    rememberMe: boolean;
  }) => {
    const loggedIn = await login(payload);
    showToast(`Welcome back, ${loggedIn.firstName}`);
    if (loggedIn.role === 'ROLE_ADMIN') {
      navigateTo('admin');
    } else {
      navigateTo('account', 'settings');
    }
  };

  const handleRegister = async (payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
  }) => {
    const created = await register(payload);
    showToast(`Account created for ${created.firstName}`);
    navigateTo('account', 'settings');
  };

  // --- Admin Handlers ---

  const handleAdminUpdateOrderStatus = async (
    orderId: string,
    status: OrderStatus
  ) => {
    const res = await stayheApi.updateOrderStatus(orderId, status);
    setAdminOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? res.data : ord))
    );
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? res.data : ord))
    );
    showToast(`Order status updated to ${status.replace(/_/g, ' ')}`);
  };

  const handleAdminCreateProduct = async (
    payload: AdminProductPayload,
    files?: File[]
  ) => {
    const res = await stayheApi.createAdminProduct(payload, files);
    await Promise.all([loadCatalog(), loadShopProducts()]);
    showToast(`Published "${res.data.name}"`);
  };

  const handleAdminUpdateProduct = async (
    productId: string,
    payload: AdminProductPayload,
    files?: File[]
  ) => {
    const res = await stayheApi.updateAdminProduct(productId, payload, files);
    await Promise.all([loadCatalog(), loadShopProducts()]);
    if (activeProduct?.id === productId) {
      setActiveProduct(res.data);
    }
    showToast(`Updated "${res.data.name}"`);
  };

  const handleAdminDeleteProduct = async (productId: string) => {
    await stayheApi.deleteAdminProduct(productId);
    await Promise.all([loadCatalog(), loadShopProducts()]);
    showToast('Product deleted from catalog');
  };

  const handleAdminToggleStock = async (prod: Product) => {
    const nextStock = prod.inStock ? 0 : Math.max(20, prod.stockCount || 20);
    await stayheApi.updateAdminProduct(prod.id, {
      title: prod.name,
      sku: prod.sku,
      description: prod.fullDescription,
      price: prod.price,
      originalPrice: prod.originalPrice,
      stockQuantity: nextStock,
      inStock: nextStock > 0,
      tags: prod.tags,
      categoryId: prod.categoryId,
      imageUrls: prod.images,
      featured: prod.isFeatured,
    });
    await Promise.all([loadCatalog(), loadShopProducts()]);
    showToast('Inventory availability updated');
  };

  const handleAdminCreateCategory = async (
    payload: AdminCategoryPayload,
    file?: File | null
  ) => {
    const res = await stayheApi.createAdminCategory(payload, file);
    await loadCatalog();
    showToast(`Category "${res.data.name}" created`);
  };

  const handleAdminDeleteCategory = async (categoryId: string) => {
    await stayheApi.deleteAdminCategory(categoryId);
    await loadCatalog();
    showToast('Category deleted');
  };

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      ),
    [cartItems]
  );

  const cartProductIds = useMemo(
    () => new Set(cartItems.map((i) => i.product.id)),
    [cartItems]
  );

  const featuredProducts = useMemo(() => {
    const featured = allProducts.filter((p) => p.isFeatured);
    return featured.length > 0 ? featured : allProducts;
  }, [allProducts]);

  const defaultAddress: AddressInfo = useMemo(() => {
    const saved = user?.shippingAddress || user?.billingAddress;
    if (saved) return saved;
    return {
      ...EMPTY_ADDRESS,
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
      email: user?.email || '',
    };
  }, [user]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-white text-[#1A1A1A] overflow-x-clip">
        <Header
          currentPage={currentPage}
          searchQuery={searchQuery}
          cartCount={cartCount}
          cartSubtotal={cartSubtotal}
          wishlistCount={wishlistIds.size}
          isSignedIn={isAuthenticated}
          isAdmin={isAdmin}
          userFirstName={user?.firstName || ''}
          onNavigate={navigateTo}
          onOpenAuth={handleOpenAuth}
          onSignOut={handleSignOut}
          onSearchSubmit={handleSearchSubmit}
          onOpenCartDrawer={() => setCartDrawerOpen(true)}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1"
          >
            {currentPage === 'home' && (
              <HomePage
                categories={categories}
                featuredProducts={featuredProducts}
                isLoading={homeLoading}
                error={homeError}
                cartProductIds={cartProductIds}
                wishlistIds={wishlistIds}
                onRetry={loadCatalog}
                onShopAll={() => {
                  handleResetFilters();
                  navigateTo('shop');
                }}
                onSelectCategory={handleSelectCategory}
                onAddToCart={(p) => handleAddToCart(p, 1)}
                onToggleWishlist={handleToggleWishlist}
                onQuickView={(p) => setQuickViewProduct(p)}
                onOpenProduct={handleOpenProduct}
              />
            )}

            {currentPage === 'shop' && (
              <ShopPage
                products={filteredProducts}
                categories={categories}
                isLoading={shopLoading}
                error={shopError}
                selectedCategoryId={selectedCategoryId}
                minPrice={minPrice}
                maxPrice={maxPrice}
                minRating={minRating}
                selectedTags={selectedTags}
                sortBy={sortBy}
                searchQuery={searchQuery}
                cartProductIds={cartProductIds}
                wishlistIds={wishlistIds}
                onCategoryChange={setSelectedCategoryId}
                onPriceChange={(min, max) => {
                  setMinPrice(min);
                  setMaxPrice(max);
                }}
                onRatingChange={setMinRating}
                onToggleTag={handleToggleTag}
                onSortChange={setSortBy}
                onResetFilters={handleResetFilters}
                onRetry={loadShopProducts}
                onNavigateHome={() => navigateTo('home')}
                onAddToCart={(p) => handleAddToCart(p, 1)}
                onToggleWishlist={handleToggleWishlist}
                onQuickView={(p) => setQuickViewProduct(p)}
                onOpenProduct={handleOpenProduct}
              />
            )}

            {currentPage === 'product' && (
              <ProductDetailPage
                product={activeProduct}
                relatedProducts={relatedProducts}
                cartProductIds={cartProductIds}
                wishlistIds={wishlistIds}
                isAuthenticated={isAuthenticated}
                onNavigateHome={() => navigateTo('home')}
                onNavigateShop={(catId) => {
                  setSelectedCategoryId(catId || 'all');
                  navigateTo('shop');
                }}
                onRequireAuth={() => handleOpenAuth('signin')}
                onAddToCart={handleAddToCart}
                onToggleWishlist={handleToggleWishlist}
                onQuickView={(p) => setQuickViewProduct(p)}
                onOpenProduct={handleOpenProduct}
                onProductUpdated={handleProductUpdated}
              />
            )}

            {currentPage === 'blog' && (
              <BlogPage
                posts={blogPosts}
                isLoading={blogLoading}
                error={blogError}
                onRetry={loadBlog}
                onNavigateHome={() => navigateTo('home')}
              />
            )}

            {currentPage === 'about' && (
              <AboutPage
                onNavigateHome={() => navigateTo('home')}
                onNavigateShop={() => navigateTo('shop')}
              />
            )}

            {currentPage === 'contact' && (
              <ContactPage onNavigateHome={() => navigateTo('home')} />
            )}

            {currentPage === 'account' && (
              <AccountPage
                activeTab={accountTab}
                isSignedIn={isAuthenticated}
                profile={user}
                address={defaultAddress}
                orders={orders}
                ordersLoading={ordersLoading}
                ordersError={ordersError}
                initialSelectedOrderId={selectedOrderId}
                wishlistProducts={wishlistProducts}
                cartCount={cartCount}
                onSelectTab={setAccountTab}
                onSaveProfile={handleSaveProfile}
                onUploadAvatar={handleUploadAvatar}
                onSaveAddress={handleSaveAddress}
                onCancelOrder={handleCancelOrder}
                onRetryOrders={loadUserOrders}
                onLogout={handleSignOut}
                onSignIn={() => handleOpenAuth('signin')}
                onNavigateHome={() => navigateTo('home')}
                onGoToCart={() => navigateTo('cart')}
                onOpenProduct={handleOpenProduct}
                onAddToCart={(p) => handleAddToCart(p, 1)}
                onToggleWishlist={handleToggleWishlist}
              />
            )}

            {currentPage === 'auth' && (
              <AuthPages
                mode={authMode}
                onChangeMode={setAuthMode}
                onNavigateHome={() => navigateTo('home')}
                onSignIn={handleLogin}
                onRegister={handleRegister}
              />
            )}

            {currentPage === 'admin' && (
              <AdminPage
                isAuthenticated={isAuthenticated}
                isAdmin={isAdmin}
                products={allProducts}
                categories={categories}
                orders={adminOrders}
                ordersLoading={adminOrdersLoading}
                ordersError={adminOrdersError}
                onRefreshAdminData={() => {
                  loadCatalog();
                  loadAdminOrders();
                }}
                onNavigateHome={() => navigateTo('home')}
                onRequireAuth={() => handleOpenAuth('signin')}
                onUpdateOrderStatus={handleAdminUpdateOrderStatus}
                onCreateProduct={handleAdminCreateProduct}
                onUpdateProduct={handleAdminUpdateProduct}
                onDeleteProduct={handleAdminDeleteProduct}
                onToggleProductStock={handleAdminToggleStock}
                onCreateCategory={handleAdminCreateCategory}
                onDeleteCategory={handleAdminDeleteCategory}
              />
            )}

            {currentPage === 'cart' && (
              <CartPage
                items={cartItems}
                subtotal={cartSubtotal}
                address={defaultAddress}
                userEmail={user?.email || ''}
                userPhone={user?.phone || ''}
                isAuthenticated={isAuthenticated}
                isSubmitting={isPlacingOrder}
                lastOrder={lastOrder}
                onUpdateQuantity={handleUpdateCartQuantity}
                onRemoveItem={handleRemoveCartItem}
                onCreateOrder={handleCreateOrder}
                onOrderCompleted={handleOrderCompleted}
                onRequireAuth={() => handleOpenAuth('signin')}
                onContinueShopping={() => navigateTo('shop')}
                onNavigateHome={() => navigateTo('home')}
                onViewOrderDetails={(orderId) => {
                  setSelectedOrderId(orderId);
                  navigateTo('account', 'orders');
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>

        <Footer
          categories={categories}
          onNavigate={navigateTo}
          onSelectCategory={handleSelectCategory}
          onSubscribeNewsletter={async (email) => {
            showToast(`Thanks! ${email} noted for seasonal updates.`);
          }}
        />

        <CartDrawer
          isOpen={cartDrawerOpen}
          items={cartItems}
          subtotal={cartSubtotal}
          totalCount={cartCount}
          onClose={() => setCartDrawerOpen(false)}
          onUpdateQuantity={handleUpdateCartQuantity}
          onRemoveItem={handleRemoveCartItem}
          onCheckout={() => {
            setCartDrawerOpen(false);
            navigateTo('cart');
          }}
          onGoToCart={() => {
            setCartDrawerOpen(false);
            navigateTo('cart');
          }}
        />

        <QuickViewModal
          product={quickViewProduct}
          isWishlisted={
            quickViewProduct ? wishlistIds.has(quickViewProduct.id) : false
          }
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          onViewFullProduct={handleOpenProduct}
        />

        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key={toastMessage}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              role="status"
              aria-live="polite"
              className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:bottom-5 z-50 flex items-center justify-between sm:justify-start gap-2.5 px-4 py-3 rounded-lg bg-[#1A1A1A] text-white text-sm font-medium shadow-lg border border-[#333333]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-5 h-5 rounded-full bg-[#00B207] flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 text-white" />
                </span>
                <span className="truncate">{toastMessage}</span>
              </div>
              {toastMessage.toLowerCase().includes('cart') && (
                <button
                  type="button"
                  onClick={() => {
                    setToastMessage(null);
                    setCartDrawerOpen(true);
                  }}
                  className="ml-2 text-xs font-semibold text-[#7AE582] hover:underline shrink-0"
                >
                  View Cart
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  ClipboardList,
  DollarSign,
  Edit3,
  FolderPlus,
  Lock,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AdminCategoryPayload,
  AdminProductPayload,
  Category,
  OrderRecord,
  OrderStatus,
  Product,
} from '../types';
import { SafeImage } from './SafeImage';

interface AdminPageProps {
  isAuthenticated: boolean;
  isAdmin: boolean;
  products: Product[];
  categories: Category[];
  orders: OrderRecord[];
  ordersLoading: boolean;
  ordersError: string | null;
  onRefreshAdminData: () => void;
  onNavigateHome: () => void;
  onRequireAuth: () => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  onCreateProduct: (payload: AdminProductPayload, files?: File[]) => Promise<void>;
  onUpdateProduct: (
    productId: string,
    payload: AdminProductPayload,
    files?: File[]
  ) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onToggleProductStock: (product: Product) => Promise<void>;
  onCreateCategory: (
    payload: AdminCategoryPayload,
    file?: File | null
  ) => Promise<void>;
  onDeleteCategory: (categoryId: string) => Promise<void>;
}

type AdminTab = 'orders' | 'catalog' | 'categories';

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  ORDER_RECEIVED: 'Order received',
  PROCESSING: 'Processing',
  ON_THE_WAY: 'On the way',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

function getSelectableStatuses(current: OrderStatus): OrderStatus[] {
  switch (current) {
    case 'ORDER_RECEIVED':
      return ['ORDER_RECEIVED', 'PROCESSING', 'CANCELLED'];
    case 'PROCESSING':
      return ['PROCESSING', 'ON_THE_WAY', 'CANCELLED'];
    case 'ON_THE_WAY':
      return ['ON_THE_WAY', 'DELIVERED'];
    case 'DELIVERED':
      return ['DELIVERED'];
    case 'CANCELLED':
      return ['CANCELLED'];
  }
}

export const AdminPage: React.FC<AdminPageProps> = ({
  isAuthenticated,
  isAdmin,
  products,
  categories,
  orders,
  ordersLoading,
  ordersError,
  onRefreshAdminData,
  onNavigateHome,
  onRequireAuth,
  onUpdateOrderStatus,
  onCreateProduct,
  onUpdateProduct,
  onDeleteProduct,
  onToggleProductStock,
  onCreateCategory,
  onDeleteCategory,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [togglingProductId, setTogglingProductId] = useState<string | null>(null);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Product Modal State (Create or Edit)
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [title, setTitle] = useState('');
  const [sku, setSku] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [price, setPrice] = useState('13.50');
  const [originalPrice, setOriginalPrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('25');
  const [servingSize, setServingSize] = useState('400g bowl');
  const [calories, setCalories] = useState('420');
  const [protein, setProtein] = useState('18');
  const [carbs, setCarbs] = useState('44');
  const [fat, setFat] = useState('16');
  const [tagsText, setTagsText] = useState('Healthy, Organic');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [productFiles, setProductFiles] = useState<File[]>([]);
  const [featured, setFeatured] = useState(true);
  const [description, setDescription] = useState('');

  // Category Modal State
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [savingCategory, setSavingCategory] = useState(false);
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDescription, setCatDescription] = useState('');
  const [catImageUrl, setCatImageUrl] = useState('');
  const [catImageFile, setCatImageFile] = useState<File | null>(null);

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'CANCELLED')
        .reduce((sum, ord) => sum + ord.total, 0),
    [orders]
  );

  const activeOrdersCount = useMemo(
    () =>
      orders.filter(
        (o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED'
      ).length,
    [orders]
  );

  const outOfStockCount = useMemo(
    () => products.filter((p) => !p.inStock).length,
    [products]
  );

  if (!isAuthenticated || !isAdmin) {
    return (
      <main className="max-w-lg mx-auto px-4 py-16">
        <div className="border border-[#E6E6E6] rounded-xl p-8 bg-white text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#FEF3F2] text-[#B42318] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#1A1A1A]">
            Administrator Access Required
          </h1>
          <p className="text-sm text-[#666666]">
            {isAuthenticated
              ? 'Your account does not have ROLE_ADMIN permissions to manage orders and catalog inventory.'
              : 'Please sign in with an administrator account to access Stayhe Store & Kitchen Admin.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {!isAuthenticated && (
              <button
                type="button"
                onClick={onRequireAuth}
                className="px-6 py-2.5 rounded-full bg-[#00B207] hover:bg-[#008A05] text-white text-sm font-semibold"
              >
                Sign In
              </button>
            )}
            <button
              type="button"
              onClick={onNavigateHome}
              className="px-5 py-2.5 rounded-full border border-[#E6E6E6] text-sm font-semibold text-[#1A1A1A]"
            >
              Return Home
            </button>
          </div>
        </div>
      </main>
    );
  }

  const openCreateProductModal = () => {
    setEditingProduct(null);
    setActionError(null);
    setTitle('');
    setSku('');
    setCategoryId(categories[0]?.id || '');
    setPrice('13.50');
    setOriginalPrice('');
    setStockQuantity('25');
    setServingSize('400g bowl');
    setCalories('420');
    setProtein('18');
    setCarbs('44');
    setFat('16');
    setTagsText('Healthy, Organic');
    setImageUrlInput('');
    setProductFiles([]);
    setFeatured(true);
    setDescription('');
    setProductModalOpen(true);
  };

  const openEditProductModal = (prod: Product) => {
    setEditingProduct(prod);
    setActionError(null);
    setTitle(prod.name);
    setSku(prod.sku);
    setCategoryId(prod.categoryId || categories[0]?.id || '');
    setPrice(String(prod.price));
    setOriginalPrice(prod.originalPrice ? String(prod.originalPrice) : '');
    setStockQuantity(String(prod.stockCount));
    setServingSize(prod.nutrition.servingSize || prod.unit || '1 serving');
    setCalories(prod.nutrition.calories.replace(/\D/g, '') || '0');
    setProtein(prod.nutrition.protein.replace(/[^\d.]/g, '') || '0');
    setCarbs(prod.nutrition.carbs.replace(/[^\d.]/g, '') || '0');
    setFat(prod.nutrition.fat.replace(/[^\d.]/g, '') || '0');
    setTagsText(prod.tags.join(', '));
    setImageUrlInput(prod.images.join(', '));
    setProductFiles([]);
    setFeatured(Boolean(prod.isFeatured));
    setDescription(prod.fullDescription);
    setProductModalOpen(true);
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    setActionError(null);
    setUpdatingOrderId(orderId);
    try {
      await onUpdateOrderStatus(orderId, status);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to update order status.'
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleToggleStock = async (prod: Product) => {
    setActionError(null);
    setTogglingProductId(prod.id);
    try {
      await onToggleProductStock(prod);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to update product stock.'
      );
    } finally {
      setTogglingProductId(null);
    }
  };

  const handleDeleteProduct = async (prod: Product) => {
    setActionError(null);
    setDeletingProductId(prod.id);
    try {
      await onDeleteProduct(prod.id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to delete product.'
      );
    } finally {
      setDeletingProductId(null);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);

    const parsedCategoryId = categoryId || categories[0]?.id;
    if (!parsedCategoryId) {
      setActionError('Please create a category before publishing a product.');
      return;
    }

    const parsedStock = Math.max(0, parseInt(stockQuantity, 10) || 0);
    const parsedPrice = Math.max(0.01, parseFloat(price) || 1);
    const parsedOriginal = originalPrice.trim()
      ? Math.max(parsedPrice, parseFloat(originalPrice) || parsedPrice)
      : undefined;

    const imageUrls = imageUrlInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const tags = tagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: AdminProductPayload = {
      title: title.trim(),
      sku: sku.trim() || undefined,
      description: description.trim(),
      price: parsedPrice,
      originalPrice: parsedOriginal,
      stockQuantity: parsedStock,
      inStock: parsedStock > 0,
      tags,
      categoryId: parsedCategoryId,
      imageUrls,
      featured,
      nutritionSummary: {
        calories: parseInt(calories, 10) || 0,
        protein: parseFloat(protein) || 0,
        carbs: parseFloat(carbs) || 0,
        fat: parseFloat(fat) || 0,
        servingSize: servingSize.trim() || '1 serving',
      },
    };

    setSavingProduct(true);
    try {
      if (editingProduct) {
        await onUpdateProduct(editingProduct.id, payload, productFiles);
      } else {
        await onCreateProduct(payload, productFiles);
      }
      setProductModalOpen(false);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to save product.'
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleCreateCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setSavingCategory(true);
    try {
      await onCreateCategory(
        {
          name: catName.trim(),
          slug: catSlug.trim() || undefined,
          description: catDescription.trim() || undefined,
          imageUrl: catImageUrl.trim() || undefined,
          active: true,
        },
        catImageFile
      );
      setCatName('');
      setCatSlug('');
      setCatDescription('');
      setCatImageUrl('');
      setCatImageFile(null);
      setCategoryModalOpen(false);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to create category.'
      );
    } finally {
      setSavingCategory(false);
    }
  };

  return (
    <main>
      <div className="border-b border-[#E6E6E6] bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center gap-2 text-xs text-[#666666]">
          <button
            type="button"
            onClick={onNavigateHome}
            className="hover:text-[#00B207] transition-colors"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#00B207] font-medium">Admin Operations</span>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
              Stayhe Store &amp; Kitchen Admin
            </h1>
            <p className="text-sm text-[#666666] mt-1">
              Manage MongoDB catalog products, categories, stock levels, and live order fulfillment.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCategoryModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#E6E6E6] hover:border-[#00B207] text-[#1A1A1A] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <FolderPlus className="w-4 h-4 text-[#00B207]" />
              <span>Add Category</span>
            </button>
            <button
              type="button"
              onClick={openCreateProductModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#00B207] hover:bg-[#008A05] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add Menu Item</span>
            </button>
          </div>
        </div>

        {actionError && (
          <div
            role="alert"
            className="text-xs font-medium text-[#B42318] bg-[#FDECEC] border border-[#FECDCA] rounded-md px-4 py-3"
          >
            {actionError}
          </div>
        )}

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          <div className="border border-[#E6E6E6] rounded-lg p-4 sm:p-5 bg-white flex items-center gap-3 sm:gap-4">
            <div className="w-11 h-11 rounded-lg bg-[#EDF8EE] text-[#00B207] flex items-center justify-center shrink-0">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#666666]">Order Revenue</p>
              <p className="font-display text-2xl font-bold text-[#1A1A1A] tabular-nums">
                ${totalRevenue.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="border border-[#E6E6E6] rounded-lg p-5 bg-white flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-[#EDF8EE] text-[#00B207] flex items-center justify-center shrink-0">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#666666]">Active Fulfillment</p>
              <p className="font-display text-2xl font-bold text-[#1A1A1A] tabular-nums">
                {activeOrdersCount}
              </p>
            </div>
          </div>

          <div className="border border-[#E6E6E6] rounded-lg p-5 bg-white flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-[#EDF8EE] text-[#00B207] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#666666]">Catalog Items</p>
              <p className="font-display text-2xl font-bold text-[#1A1A1A] tabular-nums">
                {products.length}
              </p>
            </div>
          </div>

          <div className="border border-[#E6E6E6] rounded-lg p-5 bg-white flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-[#FEF3F2] text-[#B42318] flex items-center justify-center shrink-0">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#666666]">Out of Stock Items</p>
              <p className="font-display text-2xl font-bold text-[#1A1A1A] tabular-nums">
                {outOfStockCount}
              </p>
            </div>
          </div>
        </div>

        {/* Admin Workspace Tabs */}
        <div className="border border-[#E6E6E6] rounded-xl bg-white overflow-hidden">
          <div className="px-4 sm:px-6 border-b border-[#E6E6E6] flex items-center justify-between gap-4">
            <div className="flex items-center gap-6 sm:gap-8 overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`relative py-4 text-sm font-semibold whitespace-nowrap transition-colors shrink-0 ${
                  activeTab === 'orders'
                    ? 'text-[#00B207]'
                    : 'text-[#666666] hover:text-[#1A1A1A]'
                }`}
              >
                Orders Fulfillment ({orders.length})
                {activeTab === 'orders' && (
                  <motion.span
                    layoutId="admin-tab-underline"
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00B207]"
                  />
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('catalog')}
                className={`relative py-4 text-sm font-semibold whitespace-nowrap transition-colors shrink-0 ${
                  activeTab === 'catalog'
                    ? 'text-[#00B207]'
                    : 'text-[#666666] hover:text-[#1A1A1A]'
                }`}
              >
                Menu &amp; Inventory ({products.length})
                {activeTab === 'catalog' && (
                  <motion.span
                    layoutId="admin-tab-underline"
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00B207]"
                  />
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('categories')}
                className={`relative py-4 text-sm font-semibold whitespace-nowrap transition-colors shrink-0 ${
                  activeTab === 'categories'
                    ? 'text-[#00B207]'
                    : 'text-[#666666] hover:text-[#1A1A1A]'
                }`}
              >
                Categories ({categories.length})
                {activeTab === 'categories' && (
                  <motion.span
                    layoutId="admin-tab-underline"
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00B207]"
                  />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={onRefreshAdminData}
              className="text-xs font-semibold text-[#00B207] hover:text-[#008A05] shrink-0"
            >
              Refresh
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
            >
              {activeTab === 'orders' && (
                <>
                  {ordersError ? (
                    <div className="p-8 text-center text-sm text-[#B42318]">
                      {ordersError}
                    </div>
                  ) : ordersLoading ? (
                    <div className="p-8 text-center text-sm text-[#666666]">
                      Loading all customer orders...
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="p-10 text-center text-sm text-[#666666]">
                      No orders have been placed yet.
                    </div>
                  ) : (
                    <>
                      <div className="md:hidden divide-y divide-[#E6E6E6]">
                        {orders.map((ord) => {
                          const selectable = getSelectableStatuses(ord.status);
                          return (
                            <div key={ord.id} className="p-4 space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-xs font-semibold text-[#1A1A1A]">
                                  #{ord.orderNumber}
                                </span>
                                <span className="text-xs text-[#666666]">
                                  {ord.date}
                                </span>
                              </div>
                              <p className="text-xs text-[#666666] line-clamp-2">
                                {ord.deliveryAddress}
                              </p>
                              <div className="flex items-center justify-between gap-3 pt-1">
                                <span className="text-sm font-semibold text-[#1A1A1A] tabular-nums">
                                  ${ord.total.toFixed(2)} · {ord.paymentStatus}
                                </span>
                                <select
                                  value={ord.status}
                                  disabled={
                                    updatingOrderId === ord.id ||
                                    selectable.length <= 1
                                  }
                                  aria-label={`Update status for order ${ord.orderNumber}`}
                                  onChange={(e) =>
                                    handleStatusChange(
                                      ord.id,
                                      e.target.value as OrderStatus
                                    )
                                  }
                                  className="px-3 py-2 text-xs font-semibold border border-[#E6E6E6] rounded-md bg-white text-[#1A1A1A] focus:border-[#00B207] focus:outline-none min-h-[38px]"
                                >
                                  {selectable.map((st) => (
                                    <option key={st} value={st}>
                                      {ORDER_STATUS_LABELS[st]}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666] border-b border-[#E6E6E6]">
                            <tr>
                              <th className="py-3.5 px-6 font-semibold">Order</th>
                              <th className="py-3.5 px-4 font-semibold">Date</th>
                              <th className="py-3.5 px-4 font-semibold">Destination</th>
                              <th className="py-3.5 px-4 font-semibold">Payment</th>
                              <th className="py-3.5 px-4 font-semibold">Total</th>
                              <th className="py-3.5 px-6 font-semibold text-right">
                                Fulfillment Status
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E6E6E6]">
                            {orders.map((ord) => {
                              const selectable = getSelectableStatuses(ord.status);
                              return (
                                <tr key={ord.id}>
                                  <td className="py-4 px-6 font-mono text-xs font-semibold text-[#1A1A1A]">
                                    #{ord.orderNumber}
                                  </td>
                                  <td className="py-4 px-4 text-[#666666] whitespace-nowrap">
                                    {ord.date}
                                  </td>
                                  <td className="py-4 px-4 text-[#666666] max-w-xs truncate">
                                    {ord.deliveryAddress}
                                  </td>
                                  <td className="py-4 px-4 text-xs text-[#666666]">
                                    {ord.paymentMethod} ·{' '}
                                    <strong className="text-[#1A1A1A]">
                                      {ord.paymentStatus}
                                    </strong>
                                  </td>
                                  <td className="py-4 px-4 font-semibold text-[#1A1A1A] tabular-nums">
                                    ${ord.total.toFixed(2)}
                                  </td>
                                  <td className="py-4 px-6 text-right">
                                    <select
                                      value={ord.status}
                                      disabled={
                                        updatingOrderId === ord.id ||
                                        selectable.length <= 1
                                      }
                                      aria-label={`Update status for order ${ord.orderNumber}`}
                                      onChange={(e) =>
                                        handleStatusChange(
                                          ord.id,
                                          e.target.value as OrderStatus
                                        )
                                      }
                                      className="px-3 py-1.5 text-xs font-semibold border border-[#E6E6E6] rounded-md bg-white text-[#1A1A1A] focus:border-[#00B207] focus:outline-none disabled:bg-[#FAFAFA]"
                                    >
                                      {selectable.map((st) => (
                                        <option key={st} value={st}>
                                          {ORDER_STATUS_LABELS[st]}
                                        </option>
                                      ))}
                                    </select>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </>
              )}

              {activeTab === 'catalog' && (
                <>
                  {products.length === 0 ? (
                    <div className="p-10 text-center text-sm text-[#666666]">
                      No products in MongoDB yet. Click &ldquo;Add Menu Item&rdquo; to publish your first product.
                    </div>
                  ) : (
                    <>
                      <div className="md:hidden divide-y divide-[#E6E6E6]">
                        {products.map((prod) => (
                          <div key={prod.id} className="p-4 space-y-3">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded overflow-hidden border border-[#E6E6E6] bg-[#F7F8F7] shrink-0">
                                <SafeImage
                                  src={prod.images[0] || ''}
                                  alt={prod.name}
                                  fallbackTitle={prod.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="font-semibold text-sm text-[#1A1A1A] truncate">
                                  {prod.name}
                                </p>
                                <p className="text-xs text-[#666666] truncate">
                                  ${prod.price.toFixed(2)} · Stock: {prod.stockCount}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={togglingProductId === prod.id}
                                onClick={() => handleToggleStock(prod)}
                                className="flex-1 px-3 py-2 rounded-md text-xs font-semibold border border-[#E6E6E6]"
                              >
                                {prod.inStock ? 'Mark Out' : 'Restock'}
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditProductModal(prod)}
                                className="px-3 py-2 rounded-md text-xs font-semibold border border-[#E6E6E6]"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                disabled={deletingProductId === prod.id}
                                onClick={() => handleDeleteProduct(prod)}
                                className="px-3 py-2 rounded-md text-xs font-semibold border border-[#FECDCA] text-[#B42318]"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666] border-b border-[#E6E6E6]">
                            <tr>
                              <th className="py-3.5 px-6 font-semibold">Item</th>
                              <th className="py-3.5 px-4 font-semibold">SKU</th>
                              <th className="py-3.5 px-4 font-semibold">Category</th>
                              <th className="py-3.5 px-4 font-semibold">Price</th>
                              <th className="py-3.5 px-4 font-semibold">Stock</th>
                              <th className="py-3.5 px-6 font-semibold text-right">
                                Actions
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E6E6E6]">
                            {products.map((prod) => (
                              <tr key={prod.id}>
                                <td className="py-3.5 px-6">
                                  <div className="flex items-center gap-3">
                                    <div className="w-12 h-10 rounded overflow-hidden border border-[#E6E6E6] bg-[#F7F8F7] shrink-0">
                                      <SafeImage
                                        src={prod.images[0] || ''}
                                        alt={prod.name}
                                        fallbackTitle={prod.name}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    <div>
                                      <p className="font-semibold text-[#1A1A1A]">
                                        {prod.name}
                                      </p>
                                      <p className="text-xs text-[#666666]">
                                        {prod.unit}
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 font-mono text-xs text-[#666666]">
                                  {prod.sku}
                                </td>
                                <td className="py-3.5 px-4 text-[#666666]">
                                  {prod.categoryName}
                                </td>
                                <td className="py-3.5 px-4 font-semibold tabular-nums text-[#1A1A1A]">
                                  ${prod.price.toFixed(2)}
                                </td>
                                <td className="py-3.5 px-4">
                                  <span
                                    className={`text-xs font-semibold tabular-nums ${
                                      prod.inStock
                                        ? 'text-[#008A05]'
                                        : 'text-[#B42318]'
                                    }`}
                                  >
                                    {prod.inStock
                                      ? `In Stock (${prod.stockCount})`
                                      : 'Out of Stock (0)'}
                                  </span>
                                </td>
                                <td className="py-3.5 px-6 text-right">
                                  <div className="inline-flex items-center gap-2">
                                    <button
                                      type="button"
                                      disabled={togglingProductId === prod.id}
                                      onClick={() => handleToggleStock(prod)}
                                      className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                                        prod.inStock
                                          ? 'border-[#E6E6E6] text-[#1A1A1A] hover:border-[#B42318] hover:text-[#B42318]'
                                          : 'border-[#00B207] text-[#008A05] bg-[#EDF8EE] hover:bg-[#DCF3DF]'
                                      }`}
                                    >
                                      {prod.inStock ? 'Mark Out' : 'Restock'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => openEditProductModal(prod)}
                                      aria-label={`Edit ${prod.name}`}
                                      className="p-1.5 rounded-md border border-[#E6E6E6] text-[#666666] hover:text-[#00B207] hover:border-[#00B207]"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={deletingProductId === prod.id}
                                      onClick={() => handleDeleteProduct(prod)}
                                      aria-label={`Delete ${prod.name}`}
                                      className="p-1.5 rounded-md border border-[#E6E6E6] text-[#666666] hover:text-[#B42318] hover:border-[#FECDCA]"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </>
              )}

              {activeTab === 'categories' && (
                <div className="divide-y divide-[#E6E6E6]">
                  {categories.length === 0 ? (
                    <div className="p-10 text-center text-sm text-[#666666]">
                      No categories created yet.
                    </div>
                  ) : (
                    categories.map((cat) => (
                      <div
                        key={cat.id}
                        className="p-4 sm:px-6 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-12 h-10 rounded overflow-hidden border border-[#E6E6E6] bg-[#F7F8F7] shrink-0">
                            <SafeImage
                              src={cat.image}
                              alt={cat.name}
                              fallbackTitle={cat.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-[#1A1A1A] truncate">
                              {cat.name}
                            </p>
                            <p className="text-xs text-[#666666] truncate">
                              slug: {cat.slug} · {cat.productCount} items
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteCategory(cat.id)}
                          aria-label={`Delete ${cat.name}`}
                          className="p-2 rounded-md border border-[#E6E6E6] text-[#666666] hover:text-[#B42318] hover:border-[#FECDCA]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Create / Edit Product Modal */}
      <AnimatePresence>
        {productModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50"
            role="dialog"
            aria-modal="true"
            aria-label={editingProduct ? 'Edit Menu Item' : 'Add Menu Item'}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-2xl bg-white rounded-xl border border-[#E6E6E6] shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto"
            >
              <div className="px-5 sm:px-6 py-4 border-b border-[#E6E6E6] flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-[#1A1A1A]">
                  {editingProduct ? 'Edit Menu Item' : 'Add New Menu Item'}
                </h2>
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  aria-label="Close modal"
                  className="p-1.5 rounded-md text-[#666666] hover:bg-[#F7F8F7]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Matcha Almond Chia Bowl"
                      className="w-full px-3.5 py-2 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      SKU (Optional)
                    </label>
                    <input
                      type="text"
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      placeholder="STH-BWL-201"
                      className="w-full px-3.5 py-2 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Category
                    </label>
                    <select
                      required
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#E6E6E6] rounded-md bg-white focus:border-[#00B207] focus:outline-none"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Price ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#E6E6E6] rounded-md tabular-nums focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Original Price ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={originalPrice}
                      onChange={(e) => setOriginalPrice(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-3 py-2 text-sm border border-[#E6E6E6] rounded-md tabular-nums focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Stock Quantity
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={stockQuantity}
                      onChange={(e) => setStockQuantity(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#E6E6E6] rounded-md tabular-nums focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Serving Size
                    </label>
                    <input
                      type="text"
                      value={servingSize}
                      onChange={(e) => setServingSize(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Calories
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={calories}
                      onChange={(e) => setCalories(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#E6E6E6] rounded-md tabular-nums focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Protein (g)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={protein}
                      onChange={(e) => setProtein(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#E6E6E6] rounded-md tabular-nums focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Carbs (g)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={carbs}
                      onChange={(e) => setCarbs(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#E6E6E6] rounded-md tabular-nums focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Fat (g)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={fat}
                      onChange={(e) => setFat(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#E6E6E6] rounded-md tabular-nums focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Tags (comma separated)
                    </label>
                    <input
                      type="text"
                      value={tagsText}
                      onChange={(e) => setTagsText(e.target.value)}
                      placeholder="Healthy, Organic, High Protein"
                      className="w-full px-3.5 py-2 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Image URL(s) (comma separated)
                    </label>
                    <input
                      type="text"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="https://... or /api/images/..."
                      className="w-full px-3.5 py-2 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                    Upload Product Image(s) to MongoDB (Optional)
                  </label>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(e) =>
                      setProductFiles(
                        e.target.files ? Array.from(e.target.files) : []
                      )
                    }
                    className="w-full text-xs text-[#666666] file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-[#E6E6E6] file:bg-[#FAFAFA] file:font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe fresh ingredients and dietary highlights..."
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-[#1A1A1A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="accent-[#00B207] w-4 h-4 rounded"
                  />
                  <span>Feature this item on the Home page</span>
                </label>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setProductModalOpen(false)}
                    className="px-4 py-2 rounded-full border border-[#E6E6E6] text-sm font-semibold text-[#1A1A1A]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="px-5 py-2 rounded-full bg-[#00B207] hover:bg-[#008A05] disabled:opacity-60 text-white text-sm font-semibold"
                  >
                    {savingProduct
                      ? 'Saving...'
                      : editingProduct
                      ? 'Save Changes'
                      : 'Publish Item'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Category Modal */}
      <AnimatePresence>
        {categoryModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50"
            role="dialog"
            aria-modal="true"
            aria-label="Add Category"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md bg-white rounded-xl border border-[#E6E6E6] shadow-2xl overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-[#E6E6E6] flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-[#1A1A1A]">
                  Create Category
                </h2>
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  aria-label="Close modal"
                  className="p-1.5 rounded-md text-[#666666] hover:bg-[#F7F8F7]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateCategorySubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                    Category Name
                  </label>
                  <input
                    type="text"
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="e.g. Healthy Bowls"
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                    Slug (Optional)
                  </label>
                  <input
                    type="text"
                    value={catSlug}
                    onChange={(e) => setCatSlug(e.target.value)}
                    placeholder="healthy-bowls"
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={catDescription}
                    onChange={(e) => setCatDescription(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                    Image URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={catImageUrl}
                    onChange={(e) => setCatImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                    Or Upload Category Image
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(e) => setCatImageFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-[#666666]"
                  />
                </div>
                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setCategoryModalOpen(false)}
                    className="px-4 py-2 rounded-full border border-[#E6E6E6] text-sm font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingCategory}
                    className="px-5 py-2 rounded-full bg-[#00B207] hover:bg-[#008A05] disabled:opacity-60 text-white text-sm font-semibold"
                  >
                    {savingCategory ? 'Creating...' : 'Create Category'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

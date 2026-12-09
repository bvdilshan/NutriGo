import {
  BackendPaymentMethod,
  BackendPaymentStatus,
  PaymentCurrency,
} from './payment';

export type PageRoute =
  | 'home'
  | 'shop'
  | 'product'
  | 'blog'
  | 'about'
  | 'contact'
  | 'account'
  | 'cart'
  | 'auth'
  | 'admin';

export type AuthMode = 'signin' | 'signup' | 'forgot';

export type AccountTab =
  | 'dashboard'
  | 'orders'
  | 'wishlist'
  | 'cart'
  | 'settings';

export type SortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'rating-desc'
  | 'newest';

export type UserRole = 'ROLE_USER' | 'ROLE_ADMIN';

export type OrderStatus =
  | 'ORDER_RECEIVED'
  | 'PROCESSING'
  | 'ON_THE_WAY'
  | 'DELIVERED'
  | 'CANCELLED';

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  productCount: number;
  active: boolean;
  iconKey:
    | 'produce'
    | 'bowls'
    | 'salads'
    | 'drinks'
    | 'protein'
    | 'snacks'
    | 'pantry';
  image: string;
}

export interface ProductReview {
  id: string;
  productId?: string;
  userId?: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  verifiedPurchase: boolean;
}

export interface ProductNutrition {
  servingSize: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  fiber: string;
  summary: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  unit: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockCount: number;
  statusTag?: string;
  isFeatured?: boolean;
  shortDescription: string;
  fullDescription: string;
  tags: string[];
  images: string[];
  nutrition: ProductNutrition;
  additionalInfo: Record<string, string>;
  reviews: ProductReview[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  category: string;
  author: string;
  publishedDay: string;
  publishedMonth: string;
  publishedYear: string;
  publishedDate: string;
  readTime: string;
  tags: string[];
  image: string;
}

export interface AddressInfo {
  firstName: string;
  lastName: string;
  companyOrNote: string;
  streetAddress: string;
  apartment?: string;
  city: string;
  country: string;
  state: string;
  zipCode: string;
  phone: string;
  email?: string;
}

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  avatarUrl?: string;
  billingAddress?: AddressInfo | null;
  shippingAddress?: AddressInfo | null;
  wishlistProductIds: string[];
  createdAt?: string;
}

export interface OrderItemSummary {
  productId: string;
  productName: string;
  imageUrl?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  date: string;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  itemCount: number;
  items: OrderItemSummary[];
  deliveryAddress: string;
  billingAddress?: AddressInfo | null;
  shippingAddress?: AddressInfo | null;
  orderNotes?: string;
  paymentMethod: BackendPaymentMethod;
  paymentMethodLabel: string;
  paymentStatus: BackendPaymentStatus;
  transactionId?: string;
  currency?: PaymentCurrency;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductFilterParams {
  searchQuery?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  tags?: string[];
  featured?: boolean;
  inStock?: boolean;
  sortBy?: SortOption;
  page?: number;
  size?: number;
}

export interface CreateOrderPayload {
  items: { productId: string; quantity: number }[];
  billingAddress: AddressInfo;
  shippingAddress?: AddressInfo;
  orderNotes?: string;
  paymentMethod: BackendPaymentMethod;
}

export interface AdminProductPayload {
  title: string;
  sku?: string;
  description: string;
  additionalInfo?: Record<string, string>;
  nutritionSummary?: {
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
    fiber?: number;
    servingSize?: string;
    summary?: string;
  };
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  stockQuantity: number;
  inStock?: boolean;
  tags?: string[];
  categoryId: string;
  imageUrls?: string[];
  featured?: boolean;
}

export interface AdminCategoryPayload {
  name: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
  active?: boolean;
}

export interface ApiResponse<T> {
  data: T;
  source: 'api';
  timestamp: string;
}

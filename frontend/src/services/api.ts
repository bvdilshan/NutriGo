import {
  AddressInfo,
  AdminCategoryPayload,
  AdminProductPayload,
  ApiResponse,
  BlogPost,
  Category,
  CreateOrderPayload,
  OrderRecord,
  OrderStatus,
  Product,
  ProductFilterParams,
  ProductReview,
  UserProfile,
} from '../types';
import {
  BackendPaymentMethod,
  BackendPaymentStatus,
} from '../types/payment';

/**
 * Base URL for the Stayhe Spring Boot REST backend.
 * Configure VITE_API_BASE_URL in .env when deploying.
 */
export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const BACKEND_ORIGIN: string = API_BASE_URL.replace(/\/api\/?$/, '');

export const AUTH_TOKEN_STORAGE_KEY = 'stayhe_auth_token';
export const AUTH_USER_STORAGE_KEY = 'stayhe_auth_user';

export class ApiError extends Error {
  status: number;
  validationErrors?: Record<string, string>;

  constructor(
    message: string,
    status = 500,
    validationErrors?: Record<string, string>
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.validationErrors = validationErrors;
  }
}

type UnauthorizedListener = () => void;
let unauthorizedListener: UnauthorizedListener | null = null;

export function registerUnauthorizedHandler(listener: UnauthorizedListener | null): void {
  unauthorizedListener = listener;
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return (
    localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) ||
    sessionStorage.getItem(AUTH_TOKEN_STORAGE_KEY)
  );
}

export function setStoredToken(token: string, remember = true): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  if (remember) {
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  } else {
    sessionStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  }
}

export function clearStoredSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  localStorage.removeItem(AUTH_USER_STORAGE_KEY);
}

/**
 * Resolves relative MongoDB image routes (e.g. /api/images/{id}) against the backend origin.
 */
export function resolveMediaUrl(url?: string | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('/api/')) {
    return `${BACKEND_ORIGIN}${trimmed}`;
  }
  if (trimmed.startsWith('/')) {
    return trimmed;
  }
  return `${BACKEND_ORIGIN}/${trimmed}`;
}

interface BackendErrorPayload {
  message?: string;
  error?: string;
  validationErrors?: Record<string, string>;
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  const rawText = await response.text().catch(() => '');
  if (rawText) {
    try {
      const parsed = JSON.parse(rawText) as BackendErrorPayload;
      const firstValidation = parsed.validationErrors
        ? Object.values(parsed.validationErrors)[0]
        : undefined;
      const message =
        firstValidation ||
        parsed.message ||
        parsed.error ||
        response.statusText ||
        'Request failed';
      return new ApiError(message, response.status, parsed.validationErrors);
    } catch {
      return new ApiError(rawText, response.status);
    }
  }
  return new ApiError(response.statusText || 'Request failed', response.status);
}

interface RequestConfig extends RequestInit {
  skipUnauthorizedRedirect?: boolean;
}

/**
 * Generic HTTP wrapper for Stayhe Spring Boot REST endpoints.
 * Automatically attaches Bearer JWT tokens and dispatches 401 unauthorized events.
 */
export async function httpRequest<T>(
  endpoint: string,
  options: RequestConfig = {}
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);

  const token = getStoredToken();
  const isFormData =
    typeof FormData !== 'undefined' && options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    if (!response.ok) {
      const apiError = await parseErrorResponse(response);
      if (
        response.status === 401 &&
        !options.skipUnauthorizedRedirect &&
        unauthorizedListener
      ) {
        unauthorizedListener();
      }
      throw apiError;
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return undefined as T;
    }

    return (await response.json()) as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('Request timed out. Please check your connection.', 408);
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

// --- Backend DTO Interfaces ---

interface BackendPage<T> {
  content: T[];
  page?: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
  totalElements?: number;
}

interface BackendAddressDto {
  fullName: string;
  companyName?: string | null;
  streetAddress: string;
  apartment?: string | null;
  city: string;
  state?: string | null;
  postalCode: string;
  country: string;
  phone: string;
  email?: string | null;
}

interface BackendUserResponse {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  role: 'ROLE_USER' | 'ROLE_ADMIN';
  avatarUrl?: string | null;
  billingAddress?: BackendAddressDto | null;
  shippingAddress?: BackendAddressDto | null;
  wishlistProductIds?: string[];
  createdAt?: string;
}

interface BackendAuthResponse {
  token: string;
  tokenType: string;
  user: BackendUserResponse;
}

interface BackendCategoryResponse {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  active: boolean;
}

interface BackendNutritionSummaryDto {
  calories?: number | null;
  protein?: number | null;
  carbs?: number | null;
  fat?: number | null;
  fiber?: number | null;
  servingSize?: string | null;
  summary?: string | null;
}

interface BackendProductResponse {
  id: string;
  title: string;
  sku?: string | null;
  description: string;
  additionalInfo?: Record<string, string>;
  nutritionSummary?: BackendNutritionSummaryDto | null;
  price: number;
  originalPrice?: number | null;
  discountPercent?: number | null;
  stockQuantity?: number | null;
  inStock: boolean;
  rating?: number | null;
  reviewCount?: number | null;
  tags?: string[];
  categoryId: string;
  categoryName?: string | null;
  imageUrls?: string[];
  featured: boolean;
  createdAt?: string;
}

interface BackendReviewResponse {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface BackendOrderItemResponse {
  productId: string;
  title: string;
  imageUrl?: string | null;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

interface BackendOrderResponse {
  id: string;
  orderNumber: string;
  userId: string;
  items: BackendOrderItemResponse[];
  billingAddress?: BackendAddressDto | null;
  shippingAddress?: BackendAddressDto | null;
  orderNotes?: string | null;
  paymentMethod: BackendPaymentMethod;
  paymentStatus: BackendPaymentStatus;
  paymentReference?: string | null;
  orderStatus: OrderStatus;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  createdAt: string;
  updatedAt?: string;
}

interface BackendBlogPostResponse {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags?: string[];
  imageUrl?: string | null;
  authorName?: string | null;
  publishedDate?: string | null;
}

// --- DTO Mappers ---

function unwrapPage<T>(payload: BackendPage<T> | T[]): T[] {
  if (Array.isArray(payload)) return payload;
  return Array.isArray(payload?.content) ? payload.content : [];
}

function mapAddressFromBackend(dto?: BackendAddressDto | null): AddressInfo | null {
  if (!dto) return null;
  const parts = (dto.fullName || '').trim().split(/\s+/);
  const firstName = parts[0] || '';
  const lastName = parts.slice(1).join(' ');
  return {
    firstName,
    lastName,
    companyOrNote: dto.companyName || '',
    streetAddress: dto.streetAddress || '',
    apartment: dto.apartment || '',
    city: dto.city || '',
    state: dto.state || '',
    zipCode: dto.postalCode || '',
    country: dto.country || 'United States',
    phone: dto.phone || '',
    email: dto.email || '',
  };
}

export function mapAddressToBackend(address: AddressInfo): BackendAddressDto {
  const fullName = `${address.firstName || ''} ${address.lastName || ''}`.trim() || 'Stayhe Customer';
  return {
    fullName,
    companyName: address.companyOrNote?.trim() || undefined,
    streetAddress: address.streetAddress.trim(),
    apartment: address.apartment?.trim() || undefined,
    city: address.city.trim(),
    state: address.state?.trim() || undefined,
    postalCode: address.zipCode.trim(),
    country: address.country.trim(),
    phone: address.phone.trim(),
    email: address.email?.trim() || undefined,
  };
}

function mapUser(dto: BackendUserResponse): UserProfile {
  return {
    id: dto.id,
    firstName: dto.firstName,
    lastName: dto.lastName,
    email: dto.email,
    phone: dto.phone || '',
    role: dto.role,
    avatarUrl: resolveMediaUrl(dto.avatarUrl),
    billingAddress: mapAddressFromBackend(dto.billingAddress),
    shippingAddress: mapAddressFromBackend(dto.shippingAddress),
    wishlistProductIds: dto.wishlistProductIds || [],
    createdAt: dto.createdAt,
  };
}

function inferCategoryIcon(slug: string, name: string): Category['iconKey'] {
  const text = `${slug} ${name}`.toLowerCase();
  if (text.includes('bowl')) return 'bowls';
  if (text.includes('salad')) return 'salads';
  if (text.includes('drink') || text.includes('juice') || text.includes('smoothie')) return 'drinks';
  if (text.includes('protein')) return 'protein';
  if (text.includes('snack')) return 'snacks';
  if (text.includes('pantry') || text.includes('grain')) return 'pantry';
  return 'produce';
}

function mapCategory(dto: BackendCategoryResponse): Category {
  return {
    id: dto.id,
    slug: dto.slug,
    name: dto.name,
    description: dto.description || '',
    productCount: 0,
    active: dto.active,
    iconKey: inferCategoryIcon(dto.slug || '', dto.name || ''),
    image: resolveMediaUrl(dto.imageUrl),
  };
}

function mapProduct(dto: BackendProductResponse): Product {
  const nutrition = dto.nutritionSummary;
  const discount = dto.discountPercent && dto.discountPercent > 0 ? dto.discountPercent : undefined;
  let statusTag: string | undefined;
  if (!dto.inStock) {
    statusTag = 'Out of Stock';
  } else if (discount) {
    statusTag = `Sale ${discount}%`;
  } else if (dto.featured) {
    statusTag = 'Featured';
  }

  const servingSize = nutrition?.servingSize || dto.additionalInfo?.servingSize || '1 serving';
  const shortDesc =
    dto.description.length > 150
      ? `${dto.description.slice(0, 147).trim()}...`
      : dto.description;

  return {
    id: dto.id,
    sku: dto.sku || `STH-${dto.id.slice(-6).toUpperCase()}`,
    name: dto.title,
    slug: dto.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    categoryId: dto.categoryId,
    categoryName: dto.categoryName || 'Healthy Meals',
    price: Number(dto.price),
    originalPrice: dto.originalPrice ? Number(dto.originalPrice) : undefined,
    discountPercent: discount,
    unit: servingSize,
    rating: Number(dto.rating ?? 0),
    reviewCount: Number(dto.reviewCount ?? 0),
    inStock: Boolean(dto.inStock),
    stockCount: Number(dto.stockQuantity ?? 0),
    statusTag,
    isFeatured: Boolean(dto.featured),
    shortDescription: shortDesc,
    fullDescription: dto.description,
    tags: dto.tags || [],
    images: (dto.imageUrls || []).map((u) => resolveMediaUrl(u)).filter(Boolean),
    nutrition: {
      servingSize,
      calories: nutrition?.calories != null ? `${nutrition.calories} kcal` : '—',
      protein: nutrition?.protein != null ? `${nutrition.protein}g` : '—',
      carbs: nutrition?.carbs != null ? `${nutrition.carbs}g` : '—',
      fat: nutrition?.fat != null ? `${nutrition.fat}g` : '—',
      fiber: nutrition?.fiber != null ? `${nutrition.fiber}g` : '—',
      summary: nutrition?.summary || '',
    },
    additionalInfo: dto.additionalInfo || {},
    reviews: [],
  };
}

function mapReview(dto: BackendReviewResponse): ProductReview {
  const formattedDate = dto.createdAt
    ? new Date(dto.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      })
    : '';
  return {
    id: dto.id,
    productId: dto.productId,
    userId: dto.userId,
    author: dto.userName || 'Stayhe Customer',
    rating: dto.rating,
    date: formattedDate,
    comment: dto.comment,
    verifiedPurchase: true,
  };
}

function formatPaymentMethodLabel(method: BackendPaymentMethod): string {
  switch (method) {
    case 'SANDBOX_CARD':
      return 'Online Card - Sandbox';
    case 'BANK_TRANSFER':
      return 'Bank Transfer';
    case 'COD':
    default:
      return 'Cash on Delivery';
  }
}

function formatAddressLine(addr?: BackendAddressDto | null): string {
  if (!addr) return 'Address not specified';
  return [addr.streetAddress, addr.apartment, addr.city, addr.state, addr.postalCode, addr.country]
    .filter(Boolean)
    .join(', ');
}

function mapOrder(dto: BackendOrderResponse): OrderRecord {
  const addr = dto.shippingAddress || dto.billingAddress;
  const formattedDate = dto.createdAt
    ? new Date(dto.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      })
    : '';

  return {
    id: dto.id,
    orderNumber: dto.orderNumber,
    userId: dto.userId,
    date: formattedDate,
    status: dto.orderStatus,
    subtotal: Number(dto.subtotal ?? 0),
    discount: Number(dto.discount ?? 0),
    shippingFee: Number(dto.shippingFee ?? 0),
    total: Number(dto.total ?? 0),
    itemCount: (dto.items || []).reduce((sum, item) => sum + item.quantity, 0),
    items: (dto.items || []).map((item) => ({
      productId: item.productId,
      productName: item.title,
      imageUrl: resolveMediaUrl(item.imageUrl),
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      subtotal: Number(item.subtotal),
    })),
    deliveryAddress: formatAddressLine(addr),
    billingAddress: mapAddressFromBackend(dto.billingAddress),
    shippingAddress: mapAddressFromBackend(dto.shippingAddress),
    orderNotes: dto.orderNotes || undefined,
    paymentMethod: dto.paymentMethod,
    paymentMethodLabel: formatPaymentMethodLabel(dto.paymentMethod),
    paymentStatus: dto.paymentStatus,
    transactionId: dto.paymentReference || undefined,
    currency: 'USD',
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };
}

function mapBlogPost(dto: BackendBlogPostResponse): BlogPost {
  const rawDate = dto.publishedDate || new Date().toISOString().slice(0, 10);
  const parsed = new Date(`${rawDate}T00:00:00`);
  const day = String(parsed.getDate()).padStart(2, '0');
  const month = parsed.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  const year = String(parsed.getFullYear());
  const paragraphs = (dto.content || '')
    .split(/\n{2,}|\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const wordCount = (dto.content || '').trim().split(/\s+/).filter(Boolean).length;
  const readMinutes = Math.max(2, Math.ceil(wordCount / 180));

  return {
    id: dto.id,
    slug: dto.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    title: dto.title,
    excerpt: dto.excerpt,
    content: paragraphs.length > 0 ? paragraphs : [dto.excerpt],
    category: dto.category,
    author: dto.authorName || 'Stayhe Editorial Team',
    publishedDay: day,
    publishedMonth: month,
    publishedYear: year,
    publishedDate: rawDate,
    readTime: `${readMinutes} min read`,
    tags: dto.tags || [],
    image: resolveMediaUrl(dto.imageUrl),
  };
}

function mapSortToBackend(sortBy?: ProductFilterParams['sortBy']): string | undefined {
  switch (sortBy) {
    case 'price-asc':
      return 'price_asc';
    case 'price-desc':
      return 'price_desc';
    case 'rating-desc':
      return 'rating';
    case 'newest':
      return 'newest';
    case 'featured':
    default:
      return undefined;
  }
}

function wrapApi<T>(data: T): ApiResponse<T> {
  return {
    data,
    source: 'api',
    timestamp: new Date().toISOString(),
  };
}

/**
 * Live Stayhe Spring Boot REST API service layer.
 */
export const stayheApi = {
  async login(payload: {
    email: string;
    password: string;
    rememberMe?: boolean;
  }): Promise<ApiResponse<{ token: string; user: UserProfile }>> {
    const res = await httpRequest<BackendAuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: payload.email.trim(),
        password: payload.password,
      }),
      skipUnauthorizedRedirect: true,
    });
    setStoredToken(res.token, payload.rememberMe !== false);
    return wrapApi({ token: res.token, user: mapUser(res.user) });
  },

  async register(payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
  }): Promise<ApiResponse<{ token: string; user: UserProfile }>> {
    const res = await httpRequest<BackendAuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        firstName: payload.firstName.trim(),
        lastName: payload.lastName.trim(),
        email: payload.email.trim(),
        password: payload.password,
        phone: payload.phone?.trim() || undefined,
      }),
      skipUnauthorizedRedirect: true,
    });
    setStoredToken(res.token, true);
    return wrapApi({ token: res.token, user: mapUser(res.user) });
  },

  async getCurrentUser(): Promise<ApiResponse<UserProfile>> {
    const res = await httpRequest<BackendUserResponse>('/auth/me');
    return wrapApi(mapUser(res));
  },

  async updateUserProfile(profile: {
    firstName: string;
    lastName: string;
    phone?: string;
    avatarUrl?: string;
  }): Promise<ApiResponse<UserProfile>> {
    const res = await httpRequest<BackendUserResponse>('/users/me', {
      method: 'PUT',
      body: JSON.stringify({
        firstName: profile.firstName.trim(),
        lastName: profile.lastName.trim(),
        phone: profile.phone?.trim() || '',
        avatarUrl: profile.avatarUrl?.trim() || undefined,
      }),
    });
    return wrapApi(mapUser(res));
  },

  async uploadAvatar(file: File): Promise<ApiResponse<UserProfile>> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await httpRequest<BackendUserResponse>('/users/me/avatar', {
      method: 'POST',
      body: formData,
    });
    return wrapApi(mapUser(res));
  },

  async updateAddresses(payload: {
    billingAddress?: AddressInfo;
    shippingAddress?: AddressInfo;
  }): Promise<ApiResponse<UserProfile>> {
    const res = await httpRequest<BackendUserResponse>('/users/me/addresses', {
      method: 'PUT',
      body: JSON.stringify({
        billingAddress: payload.billingAddress
          ? mapAddressToBackend(payload.billingAddress)
          : undefined,
        shippingAddress: payload.shippingAddress
          ? mapAddressToBackend(payload.shippingAddress)
          : undefined,
      }),
    });
    return wrapApi(mapUser(res));
  },

  async getWishlist(): Promise<ApiResponse<Product[]>> {
    const res = await httpRequest<BackendProductResponse[]>('/wishlist');
    return wrapApi(res.map(mapProduct));
  },

  async addToWishlist(productId: string): Promise<ApiResponse<UserProfile>> {
    const res = await httpRequest<BackendUserResponse>(
      `/wishlist/${encodeURIComponent(productId)}`,
      { method: 'POST' }
    );
    return wrapApi(mapUser(res));
  },

  async removeFromWishlist(productId: string): Promise<ApiResponse<UserProfile>> {
    const res = await httpRequest<BackendUserResponse>(
      `/wishlist/${encodeURIComponent(productId)}`,
      { method: 'DELETE' }
    );
    return wrapApi(mapUser(res));
  },

  async getCategories(): Promise<ApiResponse<Category[]>> {
    const res = await httpRequest<BackendCategoryResponse[]>('/categories');
    return wrapApi(res.map(mapCategory));
  },

  async getProducts(filters?: ProductFilterParams): Promise<ApiResponse<Product[]>> {
    const params = new URLSearchParams();
    params.set('size', String(filters?.size ?? 50));
    if (filters?.page !== undefined) params.set('page', String(filters.page));
    if (filters?.searchQuery?.trim()) params.set('search', filters.searchQuery.trim());
    if (filters?.categoryId && filters.categoryId !== 'all') {
      params.set('category', filters.categoryId);
    }
    if (typeof filters?.minPrice === 'number' && filters.minPrice > 0) {
      params.set('minPrice', String(filters.minPrice));
    }
    if (typeof filters?.maxPrice === 'number') {
      params.set('maxPrice', String(filters.maxPrice));
    }
    if (typeof filters?.minRating === 'number' && filters.minRating > 0) {
      params.set('minRating', String(filters.minRating));
    }
    if (filters?.tags && filters.tags.length === 1) {
      params.set('tag', filters.tags[0]);
    }
    if (typeof filters?.featured === 'boolean') {
      params.set('featured', String(filters.featured));
    }
    if (typeof filters?.inStock === 'boolean') {
      params.set('inStock', String(filters.inStock));
    }
    const sortParam = mapSortToBackend(filters?.sortBy);
    if (sortParam) params.set('sort', sortParam);

    const raw = await httpRequest<BackendPage<BackendProductResponse> | BackendProductResponse[]>(
      `/products?${params.toString()}`
    );
    let mapped = unwrapPage(raw).map(mapProduct);

    if (filters?.tags && filters.tags.length > 1) {
      const loweredSelected = filters.tags.map((t) => t.toLowerCase());
      mapped = mapped.filter((p) =>
        loweredSelected.some((tag) =>
          p.tags.map((pt) => pt.toLowerCase()).includes(tag)
        )
      );
    }

    return wrapApi(mapped);
  },

  async getProductById(productId: string): Promise<ApiResponse<Product>> {
    const res = await httpRequest<BackendProductResponse>(
      `/products/${encodeURIComponent(productId)}`
    );
    return wrapApi(mapProduct(res));
  },

  async getRelatedProducts(productId: string, limit = 4): Promise<ApiResponse<Product[]>> {
    const res = await httpRequest<BackendProductResponse[]>(
      `/products/${encodeURIComponent(productId)}/related?limit=${limit}`
    );
    return wrapApi(res.map(mapProduct));
  },

  async getProductReviews(productId: string): Promise<ApiResponse<ProductReview[]>> {
    const raw = await httpRequest<BackendPage<BackendReviewResponse> | BackendReviewResponse[]>(
      `/products/${encodeURIComponent(productId)}/reviews?size=50`
    );
    return wrapApi(unwrapPage(raw).map(mapReview));
  },

  async addProductReview(
    productId: string,
    payload: { rating: number; comment: string }
  ): Promise<ApiResponse<ProductReview>> {
    const res = await httpRequest<BackendReviewResponse>(
      `/products/${encodeURIComponent(productId)}/reviews`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    return wrapApi(mapReview(res));
  },

  async getBlogPosts(): Promise<ApiResponse<BlogPost[]>> {
    const raw = await httpRequest<BackendPage<BackendBlogPostResponse> | BackendBlogPostResponse[]>(
      '/blogs?size=50'
    );
    return wrapApi(unwrapPage(raw).map(mapBlogPost));
  },

  async createOrder(payload: CreateOrderPayload): Promise<ApiResponse<OrderRecord>> {
    const res = await httpRequest<BackendOrderResponse>('/orders', {
      method: 'POST',
      body: JSON.stringify({
        items: payload.items,
        billingAddress: mapAddressToBackend(payload.billingAddress),
        shippingAddress: payload.shippingAddress
          ? mapAddressToBackend(payload.shippingAddress)
          : mapAddressToBackend(payload.billingAddress),
        orderNotes: payload.orderNotes?.trim() || undefined,
        paymentMethod: payload.paymentMethod,
      }),
    });
    return wrapApi(mapOrder(res));
  },

  async getOrderHistory(): Promise<ApiResponse<OrderRecord[]>> {
    const raw = await httpRequest<BackendPage<BackendOrderResponse> | BackendOrderResponse[]>(
      '/orders/my-orders?size=50'
    );
    return wrapApi(unwrapPage(raw).map(mapOrder));
  },

  async getOrderById(orderId: string): Promise<ApiResponse<OrderRecord>> {
    const res = await httpRequest<BackendOrderResponse>(
      `/orders/${encodeURIComponent(orderId)}`
    );
    return wrapApi(mapOrder(res));
  },

  async cancelOrder(orderId: string): Promise<ApiResponse<OrderRecord>> {
    const res = await httpRequest<BackendOrderResponse>(
      `/orders/${encodeURIComponent(orderId)}/cancel`,
      { method: 'PATCH' }
    );
    return wrapApi(mapOrder(res));
  },

  // --- Admin Endpoints (ROLE_ADMIN) ---

  async getAdminOrders(): Promise<ApiResponse<OrderRecord[]>> {
    const raw = await httpRequest<BackendPage<BackendOrderResponse> | BackendOrderResponse[]>(
      '/admin/orders?size=100'
    );
    return wrapApi(unwrapPage(raw).map(mapOrder));
  },

  async updateOrderStatus(
    orderId: string,
    orderStatus: OrderStatus
  ): Promise<ApiResponse<OrderRecord>> {
    const res = await httpRequest<BackendOrderResponse>(
      `/admin/orders/${encodeURIComponent(orderId)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ orderStatus }),
      }
    );
    return wrapApi(mapOrder(res));
  },

  async getAdminCategories(): Promise<ApiResponse<Category[]>> {
    const res = await httpRequest<BackendCategoryResponse[]>('/admin/categories');
    return wrapApi(res.map(mapCategory));
  },

  async createAdminCategory(
    payload: AdminCategoryPayload,
    file?: File | null
  ): Promise<ApiResponse<Category>> {
    let res: BackendCategoryResponse;
    if (file) {
      const formData = new FormData();
      formData.append('category', JSON.stringify(payload));
      formData.append('file', file);
      res = await httpRequest<BackendCategoryResponse>('/admin/categories', {
        method: 'POST',
        body: formData,
      });
    } else {
      res = await httpRequest<BackendCategoryResponse>('/admin/categories', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    return wrapApi(mapCategory(res));
  },

  async updateAdminCategory(
    categoryId: string,
    payload: AdminCategoryPayload,
    file?: File | null
  ): Promise<ApiResponse<Category>> {
    let res: BackendCategoryResponse;
    if (file) {
      const formData = new FormData();
      formData.append('category', JSON.stringify(payload));
      formData.append('file', file);
      res = await httpRequest<BackendCategoryResponse>(
        `/admin/categories/${encodeURIComponent(categoryId)}`,
        { method: 'PUT', body: formData }
      );
    } else {
      res = await httpRequest<BackendCategoryResponse>(
        `/admin/categories/${encodeURIComponent(categoryId)}`,
        { method: 'PUT', body: JSON.stringify(payload) }
      );
    }
    return wrapApi(mapCategory(res));
  },

  async deleteAdminCategory(categoryId: string): Promise<void> {
    await httpRequest<void>(`/admin/categories/${encodeURIComponent(categoryId)}`, {
      method: 'DELETE',
    });
  },

  async createAdminProduct(
    payload: AdminProductPayload,
    files?: File[]
  ): Promise<ApiResponse<Product>> {
    let res: BackendProductResponse;
    if (files && files.length > 0) {
      const formData = new FormData();
      formData.append('product', JSON.stringify(payload));
      files.forEach((file) => formData.append('files', file));
      res = await httpRequest<BackendProductResponse>('/admin/products', {
        method: 'POST',
        body: formData,
      });
    } else {
      res = await httpRequest<BackendProductResponse>('/admin/products', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    return wrapApi(mapProduct(res));
  },

  async updateAdminProduct(
    productId: string,
    payload: AdminProductPayload,
    files?: File[]
  ): Promise<ApiResponse<Product>> {
    let res: BackendProductResponse;
    if (files && files.length > 0) {
      const formData = new FormData();
      formData.append('product', JSON.stringify(payload));
      files.forEach((file) => formData.append('files', file));
      res = await httpRequest<BackendProductResponse>(
        `/admin/products/${encodeURIComponent(productId)}`,
        { method: 'PUT', body: formData }
      );
    } else {
      res = await httpRequest<BackendProductResponse>(
        `/admin/products/${encodeURIComponent(productId)}`,
        { method: 'PUT', body: JSON.stringify(payload) }
      );
    }
    return wrapApi(mapProduct(res));
  },

  async deleteAdminProduct(productId: string): Promise<void> {
    await httpRequest<void>(`/admin/products/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
    });
  },
};

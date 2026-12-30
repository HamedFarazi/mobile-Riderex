export interface AuthUser {
  id: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  fullName?: string;
  phoneNumber?: string;
  phone?: string;
  nationalCode?: string;
  avatar?: string;
  email?: string;
  role?: string;
  createdAt?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export interface AuthResponse {
  user?: AuthUser;
  accessToken: string;
  refreshToken?: string;
}

export interface OtpSendResponse {
  message?: string;
  expiresIn?: number;
}

export interface ApiEnvelope<T> {
  data?: T;
  message?: string;
  success?: boolean;
}

export interface Banner {
  id: string;
  eyebrow?: string;
  title?: string;
  titleLine1?: string;
  titleLine2?: string;
  subtitle?: string;
  subtitleLine1?: string;
  subtitleLine2?: string;
  image?: string;
  imageUrl?: string;
  mobileImageUrl?: string;
  link?: string;
  targetUrl?: string;
  showButton?: boolean;
  ctaText?: string;
  ctaLink?: string;
  showIntroButton?: boolean;
  introButtonText?: string;
  introMediaUrl?: string;
}

export interface HomeStory {
  id: string;
  title: string;
  tag?: string;
  coverImage?: string;
  mediaType?: 'image' | 'video';
  mediaUrl?: string;
  headline?: string;
  description?: string;
  ctaText?: string;
  ctaLink?: string;
}

export interface Category {
  id: string;
  name?: string;
  title?: string;
  slug: string;
  image?: string;
  imageUrl?: string;
  icon?: string;
  productCount?: number;
  parentId?: string | null;
  children?: Category[];
}

export interface GarageCategory {
  id: string;
  categoryId: string;
  categorySlug: string;
  title: string;
  desc?: string;
  image?: string;
}

export interface Brand {
  id: string;
  name?: string;
  title?: string;
  slug: string;
  logo?: string;
  logoUrl?: string;
  image?: string;
  imageUrl?: string;
}

export interface MotorcycleModel {
  id: string;
  name?: string;
  title?: string;
  slug: string;
  brand?: string | { name?: string };
  year?: string | number;
  image?: string;
  imageUrl?: string;
}

export interface ProductSpecification {
  id?: string;
  key?: string;
  specKey?: string;
  name?: string;
  label?: string;
  value?: string | number;
  specValue?: string | number;
}

export interface ProductVariant {
  id: string;
  sku?: string;
  name?: string;
  priceIrr?: string | number | null;
  discountPriceIrr?: string | number | null;
  isActive?: boolean;
  quantityAvailable?: number;
}

export interface Product {
  id: string;
  name?: string;
  title?: string;
  slug: string;
  sku?: string;
  price?: number;
  salePrice?: number | null;
  discountPrice?: number | null;
  originalPrice?: number | null;
  minPriceIrr?: string | number | null;
  maxPriceIrr?: string | number | null;
  variants?: ProductVariant[];
  stock?: number;
  totalQuantityAvailable?: number;
  inStock?: boolean;
  isInStock?: boolean;
  isAvailable?: boolean;
  isFeatured?: boolean;
  primaryImage?: string | null;
  image?: string;
  imageUrl?: string;
  thumbnail?: string;
  images?: Array<string | { url?: string; imageUrl?: string; path?: string }>;
  description?: string;
  shortDescription?: string;
  category?: { id?: string; name?: string; title?: string; slug?: string } | null;
  brand?: { id?: string; name?: string; title?: string; slug?: string } | null;
  motorcycleModels?: MotorcycleModel[];
  compatibleModels?: MotorcycleModel[];
  specifications?: ProductSpecification[] | Record<string, string | number>;
}

export interface PaginatedProducts {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  price?: number;
  unitPrice?: number;
  totalPrice?: number;
  product?: Product;
}

export interface Cart {
  id?: string;
  items: CartItem[];
  subtotal?: number;
  discountAmount?: number;
  shippingCost?: number;
  totalAmount?: number;
  total?: number;
  itemCount?: number;
}

export interface Address {
  id: string;
  title?: string;
  recipientName?: string;
  fullName?: string;
  phone?: string;
  province?: string;
  city?: string;
  postalCode?: string;
  address?: string;
  street?: string;
  isDefault?: boolean;
}

export interface CheckoutPreview {
  subtotal?: number;
  shippingCost?: number;
  discountAmount?: number;
  totalAmount?: number;
  total?: number;
  items?: CartItem[];
}

export interface OrderItem {
  id?: string;
  productId?: string;
  title?: string;
  name?: string;
  quantity: number;
  price?: number;
  unitPrice?: number;
  totalPrice?: number;
  product?: Product;
}

export interface Order {
  id: string;
  orderNumber?: string;
  status: string;
  paymentStatus?: string;
  subtotal?: number;
  shippingCost?: number;
  discountAmount?: number;
  totalAmount?: number;
  total?: number;
  trackId?: string;
  createdAt?: string;
  items?: OrderItem[];
  address?: Address;
}

export interface PaymentInitiateResponse {
  paymentUrl?: string;
  url?: string;
  redirectUrl?: string;
  gatewayUrl?: string;
  trackId?: string | number;
}

export interface ContactSettings {
  phone?: string;
  supportPhone?: string;
  primaryPhone?: string;
  secondaryPhone?: string;
  email?: string;
  address?: string;
  workingHours?: string;
  workingHoursLine1?: string;
  workingHoursLine2?: string;
  whatsapp?: string;
  telegram?: string;
}

export interface FooterSocial {
  id?: string;
  key?: string;
  label?: string;
  name?: string;
  title?: string;
  platform?: string;
  url: string;
  icon?: string;
  enabled?: boolean;
}

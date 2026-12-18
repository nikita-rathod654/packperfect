export interface ProductImage {
  url: string;
  alt?: string;
  sortOrder?: number;
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  iconName: string | null;
  sortOrder: number;
  isFeatured: boolean;
  productCount?: number;
}

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  modelCode: string | null;
  shortDesc: string | null;
  description: string;
  specifications: Record<string, string>;
  price: number;
  comparePrice: number | null;
  stock: number;
  inStock: boolean;
  isVisible: boolean;
  isFeatured: boolean;
  ribbon: string | null;
  primaryImage: string;
  images: ProductImage[];
  seoTitle: string | null;
  seoDescription: string | null;
  categories: { id: string; name: string; slug: string }[];
}

export interface HeroBannerDTO {
  id: string;
  badgeText: string | null;
  title: string;
  subtitle: string | null;
  ctaText: string;
  ctaLink: string;
  imageUrl: string;
  highlights: string[];
  sortOrder: number;
  isActive: boolean;
}

export interface GalleryItemDTO {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  caption: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface BlogPostDTO {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  author: string;
  isPublished: boolean;
  publishedAt: string;
}

export interface ClientLogoDTO {
  id: string;
  name: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export interface SiteSettingsDTO {
  companyName: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  whatsapp: string;
  customersCount: number;
  machinesInstalled: number;
  productRangeCount: number;
  indiaInstallations: number;
  mncCount: number;
}

export interface CartItemDTO {
  productId: string;
  slug: string;
  name: string;
  price: number;
  primaryImage: string;
  quantity: number;
  sku?: string | null;
}

export interface UserProfileDTO {
  id: string;
  username: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  companyName: string | null;
  gstin: string | null;
  address: string | null;
  role: "CUSTOMER" | "ADMIN";
  wishlistIds?: string[];
}

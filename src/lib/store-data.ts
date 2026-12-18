import { prisma } from "@/lib/prisma";
import type {
  BlogPostDTO,
  CategoryDTO,
  ClientLogoDTO,
  GalleryItemDTO,
  HeroBannerDTO,
  ProductDTO,
  ProductImage,
  SiteSettingsDTO,
} from "@/types/store";

export const DEFAULT_SITE_SETTINGS: SiteSettingsDTO = {
  companyName: "PACKPERFECT AUTOMATION",
  tagline: "Industrial Packaging Machinery Manufacturer & Supplier",
  phone: "+91 9172856677 / 9561926677",
  email: "salepackperfect@gmail.com",
  address:
    "U 8, Gala no. 6, Ed Estate, Sagpada, Near Bhajanlal Dairy, Vasai - East, Dist - Palghar, Maharashtra Pin - 401208",
  whatsapp: "918433550162",
  customersCount: 2500,
  machinesInstalled: 5000,
  productRangeCount: 90,
  indiaInstallations: 28,
  mncCount: 150,
};

function serializeProduct(p: {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  modelCode: string | null;
  shortDesc: string | null;
  description: string;
  specifications: unknown;
  price: { toString(): string } | number;
  comparePrice: { toString(): string } | number | null;
  stock: number;
  inStock: boolean;
  isVisible: boolean;
  isFeatured: boolean;
  ribbon: string | null;
  primaryImage: string;
  images: unknown;
  seoTitle: string | null;
  seoDescription: string | null;
  categories?: { category: { id: string; name: string; slug: string } }[];
}): ProductDTO {
  const specs =
    p.specifications && typeof p.specifications === "object" && !Array.isArray(p.specifications)
      ? (p.specifications as Record<string, string>)
      : {};
  const imgs = Array.isArray(p.images) ? (p.images as ProductImage[]) : [];

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    modelCode: p.modelCode,
    shortDesc: p.shortDesc,
    description: p.description,
    specifications: specs,
    price: Number(p.price),
    comparePrice: p.comparePrice !== null ? Number(p.comparePrice) : null,
    stock: p.stock,
    inStock: p.inStock,
    isVisible: p.isVisible,
    isFeatured: p.isFeatured,
    ribbon: p.ribbon,
    primaryImage: p.primaryImage,
    images: imgs.length > 0 ? imgs : [{ url: p.primaryImage, alt: p.name, sortOrder: 0 }],
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    categories: (p.categories || []).map((c) => c.category),
  };
}

export async function getSiteSettings(): Promise<{ settings: SiteSettingsDTO; dbOnline: boolean }> {
  try {
    const row = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    if (!row) return { settings: DEFAULT_SITE_SETTINGS, dbOnline: true };
    return {
      dbOnline: true,
      settings: {
        companyName: row.companyName,
        tagline: row.tagline,
        phone: row.phone,
        email: row.email,
        address: row.address,
        whatsapp: row.whatsapp,
        customersCount: row.customersCount,
        machinesInstalled: row.machinesInstalled,
        productRangeCount: row.productRangeCount,
        indiaInstallations: row.indiaInstallations,
        mncCount: row.mncCount,
      },
    };
  } catch {
    return { settings: DEFAULT_SITE_SETTINGS, dbOnline: false };
  }
}

export async function getCategories(): Promise<CategoryDTO[]> {
  try {
    const rows = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { products: true } } },
    });
    return rows.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      imageUrl: c.imageUrl,
      iconName: c.iconName,
      sortOrder: c.sortOrder,
      isFeatured: c.isFeatured,
      productCount: c._count.products,
    }));
  } catch {
    return [];
  }
}

export async function getHeroBanners(includeInactive = false): Promise<HeroBannerDTO[]> {
  try {
    const rows = await prisma.heroBanner.findMany({
      where: includeInactive ? undefined : { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    return rows.map((b) => ({
      id: b.id,
      badgeText: b.badgeText,
      title: b.title,
      subtitle: b.subtitle,
      ctaText: b.ctaText,
      ctaLink: b.ctaLink,
      imageUrl: b.imageUrl,
      highlights: Array.isArray(b.highlights) ? (b.highlights as string[]) : [],
      sortOrder: b.sortOrder,
      isActive: b.isActive,
    }));
  } catch {
    return [];
  }
}

export async function getProducts(options?: {
  categorySlug?: string;
  query?: string;
  featuredOnly?: boolean;
  pricedOnly?: boolean;
  includeHidden?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "name";
  limit?: number;
}): Promise<ProductDTO[]> {
  try {
    const where: Record<string, unknown> = {};
    if (!options?.includeHidden) {
      where.isVisible = true;
    }
    if (options?.featuredOnly) {
      where.isFeatured = true;
    }
    if (options?.pricedOnly) {
      where.price = { gt: 0 };
    }
    if (options?.categorySlug && options.categorySlug !== "all") {
      where.categories = {
        some: { category: { slug: options.categorySlug } },
      };
    }
    if (options?.query) {
      const q = options.query.trim();
      where.OR = [
        { name: { contains: q } },
        { sku: { contains: q } },
        { modelCode: { contains: q } },
        { shortDesc: { contains: q } },
      ];
    }

    let orderBy: Record<string, string> = { createdAt: "desc" };
    if (options?.sort === "price_asc") orderBy = { price: "asc" };
    else if (options?.sort === "price_desc") orderBy = { price: "desc" };
    else if (options?.sort === "name") orderBy = { name: "asc" };

    const rows = await prisma.product.findMany({
      where,
      orderBy,
      take: options?.limit,
      include: {
        categories: {
          include: {
            category: { select: { id: true, name: true, slug: true } },
          },
        },
      },
    });
    return rows.map(serializeProduct);
  } catch {
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
  try {
    const row = await prisma.product.findUnique({
      where: { slug },
      include: {
        categories: {
          include: {
            category: { select: { id: true, name: true, slug: true } },
          },
        },
      },
    });
    return row ? serializeProduct(row) : null;
  } catch {
    return null;
  }
}

export async function getGalleryItems(includeInactive = false): Promise<GalleryItemDTO[]> {
  try {
    return await prisma.galleryItem.findMany({
      where: includeInactive ? undefined : { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    return [];
  }
}

export async function getClientLogos(): Promise<ClientLogoDTO[]> {
  try {
    return await prisma.clientLogo.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    return [];
  }
}

export async function getBlogPosts(includeUnpublished = false): Promise<BlogPostDTO[]> {
  try {
    const rows = await prisma.blogPost.findMany({
      where: includeUnpublished ? undefined : { isPublished: true },
      orderBy: { publishedAt: "desc" },
    });
    return rows.map((b) => ({
      id: b.id,
      title: b.title,
      slug: b.slug,
      excerpt: b.excerpt,
      content: b.content,
      coverImage: b.coverImage,
      author: b.author,
      isPublished: b.isPublished,
      publishedAt: b.publishedAt.toISOString(),
    }));
  } catch {
    return [];
  }
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPostDTO | null> {
  try {
    const b = await prisma.blogPost.findUnique({ where: { slug } });
    if (!b) return null;
    return {
      id: b.id,
      title: b.title,
      slug: b.slug,
      excerpt: b.excerpt,
      content: b.content,
      coverImage: b.coverImage,
      author: b.author,
      isPublished: b.isPublished,
      publishedAt: b.publishedAt.toISOString(),
    };
  } catch {
    return null;
  }
}

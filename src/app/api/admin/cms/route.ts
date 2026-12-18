import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [banners, gallery, blogs, settings] = await Promise.all([
    prisma.heroBanner.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.galleryItem.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.blogPost.findMany({ orderBy: { publishedAt: "desc" } }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  return NextResponse.json({ banners, gallery, blogs, settings });
}

export async function POST(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const section = body.section;

  if (section === "banner") {
    const banner = await prisma.heroBanner.create({
      data: {
        badgeText: body.badgeText || null,
        title: String(body.title || "Industrial Packaging Machinery"),
        subtitle: body.subtitle || null,
        ctaText: body.ctaText || "Explore Machines",
        ctaLink: body.ctaLink || "/products",
        imageUrl: body.imageUrl || "/images/site/about-hero.jpg",
        highlights: Array.isArray(body.highlights) ? body.highlights : [],
        sortOrder: Number(body.sortOrder || 0),
        isActive: body.isActive !== false,
      },
    });
    return NextResponse.json({ item: banner }, { status: 201 });
  }

  if (section === "gallery") {
    const item = await prisma.galleryItem.create({
      data: {
        title: String(body.title || "Packperfect Machine"),
        category: String(body.category || "Machinery"),
        imageUrl: String(body.imageUrl || "/images/site/packperfect-logo.png"),
        caption: body.caption || null,
        sortOrder: Number(body.sortOrder || 0),
        isActive: body.isActive !== false,
      },
    });
    return NextResponse.json({ item }, { status: 201 });
  }

  if (section === "blog") {
    const title = String(body.title || "").trim();
    if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });
    const baseSlug = slugify(body.slug || title);
    const existing = await prisma.blogPost.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
    const post = await prisma.blogPost.create({
      data: {
        title,
        slug,
        excerpt: String(body.excerpt || title),
        content: String(body.content || ""),
        coverImage: body.coverImage || "/images/site/about-hero.jpg",
        author: body.author || "Packperfect Team",
        isPublished: body.isPublished !== false,
      },
    });
    return NextResponse.json({ item: post }, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid CMS section" }, { status: 400 });
}

export async function PATCH(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const section = body.section;

  if (section === "settings") {
    const settings = await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: {
        companyName: body.companyName,
        tagline: body.tagline,
        phone: body.phone,
        email: body.email,
        address: body.address,
        whatsapp: body.whatsapp,
        customersCount: Number(body.customersCount || 2500),
        machinesInstalled: Number(body.machinesInstalled || 5000),
        productRangeCount: Number(body.productRangeCount || 90),
        indiaInstallations: Number(body.indiaInstallations || 28),
        mncCount: Number(body.mncCount || 150),
      },
      create: {
        id: "default",
        companyName: body.companyName || "PACKPERFECT AUTOMATION",
        tagline: body.tagline || "Industrial Packaging Machinery Manufacturer & Supplier",
        phone: body.phone || "+91 9172856677",
        email: body.email || "salepackperfect@gmail.com",
        address: body.address || "Vasai-East, Palghar, Maharashtra",
      },
    });
    return NextResponse.json({ settings });
  }

  if (section === "banner" && body.id) {
    const item = await prisma.heroBanner.update({
      where: { id: body.id },
      data: {
        title: body.title,
        subtitle: body.subtitle,
        badgeText: body.badgeText,
        ctaText: body.ctaText,
        ctaLink: body.ctaLink,
        imageUrl: body.imageUrl,
        isActive: body.isActive,
        sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
      },
    });
    return NextResponse.json({ item });
  }

  if (section === "blog" && body.id) {
    const item = await prisma.blogPost.update({
      where: { id: body.id },
      data: {
        title: body.title,
        excerpt: body.excerpt,
        content: body.content,
        coverImage: body.coverImage,
        isPublished: body.isPublished,
      },
    });
    return NextResponse.json({ item });
  }

  return NextResponse.json({ error: "Invalid CMS update" }, { status: 400 });
}

export async function DELETE(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const section = searchParams.get("section");
  const id = searchParams.get("id");
  if (!section || !id) return NextResponse.json({ error: "section and id required" }, { status: 400 });

  if (section === "banner") await prisma.heroBanner.delete({ where: { id } });
  else if (section === "gallery") await prisma.galleryItem.delete({ where: { id } });
  else if (section === "blog") await prisma.blogPost.delete({ where: { id } });
  else return NextResponse.json({ error: "Invalid section" }, { status: 400 });

  return NextResponse.json({ deleted: true });
}

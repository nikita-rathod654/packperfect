import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const seedPath = path.join(process.cwd(), "prisma", "seed-data.json");
  if (!fs.existsSync(seedPath)) {
    throw new Error("prisma/seed-data.json not found. Run scripts/download-and-prepare.mjs first.");
  }

  const data = JSON.parse(fs.readFileSync(seedPath, "utf8"));

  console.log("Seeding default Admin and Customer users...");
  const adminHash = await bcrypt.hash("Admin@123", 10);
  const customerHash = await bcrypt.hash("Customer@123", 10);

  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      fullName: "Packperfect Administrator",
      email: "salepackperfect@gmail.com",
      phone: "+91 9172856677",
      companyName: "Packperfect Automation",
      passwordHash: adminHash,
      role: "ADMIN",
    },
  });

  await prisma.user.upsert({
    where: { username: "customer" },
    update: {},
    create: {
      username: "customer",
      fullName: "Demo Industrial Buyer",
      email: "buyer@example.com",
      phone: "+91 9876543210",
      companyName: "Apex Packaging Pvt Ltd",
      address: "Plot 14, MIDC Industrial Area, Mumbai, Maharashtra - 400093",
      passwordHash: customerHash,
      role: "CUSTOMER",
    },
  });

  console.log("Seeding SiteSettings...");
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      companyName: "PACKPERFECT AUTOMATION",
      tagline: "Industrial Packaging Machinery Manufacturer & Supplier",
      phone: "+91 9172856677 / 9561926677",
      email: "salepackperfect@gmail.com",
      address:
        "U 8, Gala no. 6, Ed Estate, Sagpada, Near Bhajanlal Dairy, Vasai - East, Dist - Palghar, Maharashtra Pin - 401208",
      whatsapp: "918433550162",
      customersCount: 2500,
      machinesInstalled: 5000,
      productRangeCount: data.products.length,
      indiaInstallations: 28,
      mncCount: 150,
    },
  });

  console.log(`Seeding ${data.categories.length} categories...`);
  const categoryBySlug = new Map<string, string>();
  for (const cat of data.categories) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
        isFeatured: cat.isFeatured,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
        isFeatured: cat.isFeatured,
      },
    });
    categoryBySlug.set(cat.slug, saved.id);
  }

  console.log(`Seeding ${data.products.length} products...`);
  for (const prod of data.products) {
    const saved = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        name: prod.name,
        sku: prod.sku,
        modelCode: prod.modelCode,
        shortDesc: prod.shortDesc,
        description: prod.description,
        specifications: prod.specifications,
        price: prod.price,
        comparePrice: prod.comparePrice,
        stock: prod.stock,
        inStock: prod.inStock,
        isVisible: prod.isVisible,
        isFeatured: prod.isFeatured,
        ribbon: prod.ribbon,
        primaryImage: prod.primaryImage,
        images: prod.images,
        seoTitle: prod.seoTitle,
        seoDescription: prod.seoDescription,
      },
      create: {
        name: prod.name,
        slug: prod.slug,
        sku: prod.sku,
        modelCode: prod.modelCode,
        shortDesc: prod.shortDesc,
        description: prod.description,
        specifications: prod.specifications,
        price: prod.price,
        comparePrice: prod.comparePrice,
        stock: prod.stock,
        inStock: prod.inStock,
        isVisible: prod.isVisible,
        isFeatured: prod.isFeatured,
        ribbon: prod.ribbon,
        primaryImage: prod.primaryImage,
        images: prod.images,
        seoTitle: prod.seoTitle,
        seoDescription: prod.seoDescription,
      },
    });

    await prisma.productCategory.deleteMany({ where: { productId: saved.id } });
    for (const cSlug of prod.categorySlugs) {
      const cid = categoryBySlug.get(cSlug);
      if (cid) {
        await prisma.productCategory.create({
          data: { productId: saved.id, categoryId: cid },
        });
      }
    }
  }

  console.log("Seeding Hero Banners...");
  const bannerCount = await prisma.heroBanner.count();
  if (bannerCount === 0) {
    const fillerThumb =
      data.categories.find((c: { slug: string }) => c.slug === "filler")?.imageUrl ||
      data.products[0]?.primaryImage;
    const vacuumThumb =
      data.categories.find((c: { slug: string }) => c.slug === "vaccum")?.imageUrl ||
      data.products[1]?.primaryImage;
    const printerThumb =
      data.categories.find((c: { slug: string }) => c.slug === "inkjet-printer")?.imageUrl ||
      data.products[2]?.primaryImage;

    await prisma.heroBanner.createMany({
      data: [
        {
          badgeText: "COMPLETE PACKAGING SOLUTIONS",
          title: "Automatic Filling & Sealing Machines",
          subtitle: "High-Performance | Precise Filling | Reliable Industrial Operation",
          ctaText: "Explore Filling Machines",
          ctaLink: "/products?category=filler",
          imageUrl: fillerThumb,
          highlights: ["Accurate & Consistent", "High Efficiency", "Low Maintenance"],
          sortOrder: 1,
          isActive: true,
        },
        {
          badgeText: "HEAVY-DUTY PACKAGING AUTOMATION",
          title: "Industrial Vacuum & Band Sealers",
          subtitle: "Extend Shelf Life | Airtight Stainless-Steel Sealing | Pan-India Support",
          ctaText: "Explore Vacuum Machines",
          ctaLink: "/products?category=vaccum",
          imageUrl: vacuumThumb,
          highlights: ["SS304 Construction", "Digital Vacuum Control", "1-Year Warranty"],
          sortOrder: 2,
          isActive: true,
        },
        {
          badgeText: "HIGH-SPEED CODING & STRAPPING",
          title: "Online Inkjet Printers & L-Sealers",
          subtitle: "Batch Coding, Date Marking, Barcode Printing & Automated Wrapping Lines",
          ctaText: "View Coding Printers",
          ctaLink: "/products?category=inkjet-printer",
          imageUrl: printerThumb,
          highlights: ["Sharp TIJ Printing", "Conveyor Ready", "Zero Downtime"],
          sortOrder: 3,
          isActive: true,
        },
      ],
    });
  }

  console.log(`Seeding ${data.galleryItems.length} gallery items...`);
  const existingGallery = await prisma.galleryItem.count();
  if (existingGallery === 0 && data.galleryItems.length > 0) {
    await prisma.galleryItem.createMany({ data: data.galleryItems });
  }

  console.log(`Seeding ${data.clientLogos.length} client logos...`);
  const existingClients = await prisma.clientLogo.count();
  if (existingClients === 0 && data.clientLogos.length > 0) {
    await prisma.clientLogo.createMany({ data: data.clientLogos });
  }

  console.log("Seeding Blog posts...");
  const existingBlogs = await prisma.blogPost.count();
  if (existingBlogs === 0) {
    await prisma.blogPost.createMany({
      data: [
        {
          title: "How to Choose the Right Liquid & Viscous Filling Machine for Your Factory",
          slug: "choose-right-liquid-viscous-filling-machine",
          excerpt:
            "Compare pneumatic single-head, double-head, and electric liquid fillers to match your bottle volume, viscosity, and production speed.",
          content:
            "Selecting the right filling machine depends on product viscosity, container volume, and hourly output targets. For free-flowing liquids like water, oils, or juices, electric peristaltic or double-head fillers like the PA-LT130 offer quick changeover and clean dosing. For thick pastes, creams, honey, or sauces, pneumatic piston fillers deliver accurate positive-displacement dosing without dripping. Packperfect Automation supplies custom nozzle configurations and conveyor integration across India.",
          coverImage: data.products[0]?.primaryImage || "/images/site/about-hero.jpg",
          author: "Packperfect Engineering Team",
          isPublished: true,
        },
        {
          title: "Continuous Band Sealers vs. Vacuum Packaging Machines: Which Does Your Product Need?",
          slug: "continuous-band-sealers-vs-vacuum-packaging",
          excerpt:
            "Understand airtight pouch sealing, nitrogen flushing, and chamber vacuum machines for FMCG, spices, grains, and medical supplies.",
          content:
            "Band sealers such as the PA-B900 (available in horizontal and vertical MS/SS models) provide rapid continuous sealing for stand-up pouches, laminated bags, and dry goods. When extending shelf life by removing oxygen is critical—such as for cashews, coffee, frozen foods, or electronics—single and double chamber vacuum machines (PA-400/2E, PA-600/2SA) evacuate air before heat-sealing.",
          coverImage: data.products[1]?.primaryImage || "/images/site/about-workshop.jpg",
          author: "Packperfect Automation",
          isPublished: true,
        },
        {
          title: "Integrating Online TIJ Inkjet Coders onto Existing Packaging Conveyors",
          slug: "integrating-online-inkjet-coders-conveyors",
          excerpt:
            "Learn how PA-P100 and 7-inch Online Inkjet Printers automate MRP, batch number, expiry date, and QR barcode printing.",
          content:
            "Modern compliance requires crisp, smudge-free batch codes, manufacturing dates, and QR codes on cartons, pouches, and HDPE bottles. Packperfect's online thermal inkjet printers pair directly with 1.5M SS belt conveyors and photo-sensors for zero-contact high-resolution coding up to 600 DPI.",
          coverImage: data.products[2]?.primaryImage || "/images/site/about-banner.png",
          author: "Packperfect Automation",
          isPublished: true,
        },
      ],
    });
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

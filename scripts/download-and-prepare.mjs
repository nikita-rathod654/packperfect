import fs from 'node:fs';
import path from 'node:path';

const SCRAPED_DIR = 'C:\\Users\\Abcom\\.gemini\\antigravity\\brain\\ad9b1877-dd3c-4c85-8519-70d1ca03563e\\scratch\\scraped';
const PUBLIC_IMAGES = path.join(process.cwd(), 'public', 'images');

const DIRS = {
  products: path.join(PUBLIC_IMAGES, 'products'),
  gallery: path.join(PUBLIC_IMAGES, 'gallery'),
  clients: path.join(PUBLIC_IMAGES, 'clients'),
  site: path.join(PUBLIC_IMAGES, 'site'),
};
for (const d of Object.values(DIRS)) fs.mkdirSync(d, { recursive: true });

const productsRaw = JSON.parse(fs.readFileSync(path.join(SCRAPED_DIR, 'products.json'), 'utf8'));
const pagesRaw = JSON.parse(fs.readFileSync(path.join(SCRAPED_DIR, 'pages.json'), 'utf8'));

// Category definitions from live Wix site filters
const CATEGORY_MAP = new Map([
  ['e6d0c068-de51-2147-4125-fbe52c1083ef', { name: 'Filling Machines', wixName: 'Filler', slug: 'filler', sortOrder: 1 }],
  ['50d95aa6-85b0-48cd-aa57-372f462f45d6', { name: 'Sealing Machines', wixName: 'Sealer', slug: 'sealer', sortOrder: 2 }],
  ['84aa801a-c11a-6f19-76dc-55c495a6cb29', { name: 'Packing Machines (Automatic)', wixName: 'Automatic', slug: 'automatic', sortOrder: 3 }],
  ['551ea3b2-131e-ed7e-dd56-588a05da6c6c', { name: 'Labelling Machines', wixName: 'Labelling', slug: 'labelling', sortOrder: 4 }],
  ['9a3e4fe7-73d0-d558-4779-db343cb26113', { name: 'Coding & Inkjet Printers', wixName: 'Inkjet Printer', slug: 'inkjet-printer', sortOrder: 5 }],
  ['3e4ff858-923a-ccda-9b78-4fe58e207267', { name: 'Vacuum Packaging', wixName: 'Vaccum', slug: 'vaccum', sortOrder: 6 }],
  ['62324200-724a-2a27-a230-ac9a49f74e2c', { name: 'Wrapping Machines', wixName: 'Wrapping', slug: 'wrapping', sortOrder: 7 }],
  ['229ee888-73ae-c6fd-7f88-88e59938aa92', { name: 'Conveyor Systems', wixName: 'Conveyor', slug: 'conveyor', sortOrder: 8 }],
  ['21d1648c-7d87-e0bd-de21-f2ec717d4ba1', { name: 'Flowwrap Machines', wixName: 'Flowwrap', slug: 'flowwrap', sortOrder: 9 }],
  ['54566b7f-2d9d-0bd7-a3da-3a5d44761acd', { name: 'Automatic L Sealer', wixName: 'Automatic L Sealer', slug: 'automatic-l-sealer', sortOrder: 10 }],
  ['ed01b783-f854-61f8-87e5-7360eeb56bc3', { name: 'Shrink Tunnel', wixName: 'Shrink Tunnel', slug: 'shrink-tunnel', sortOrder: 11 }],
  ['a7de6b3d-e243-9335-1900-8fc7b3a206aa', { name: 'Box Strapping', wixName: 'Box Strapping', slug: 'box-strapping', sortOrder: 12 }],
  ['e9b02f36-90db-9aa7-3b02-e7e802fe9481', { name: 'Carton Machine', wixName: 'Carton Machine', slug: 'carton-machine', sortOrder: 13 }],
  ['744ed398-82b2-5678-aceb-17a5b87af198', { name: 'Induction Sealer', wixName: 'Induction Sealer', slug: 'induction-sealer', sortOrder: 14 }],
  ['327d40d2-87f4-5171-499d-4b2976745245', { name: 'Cup Sealer', wixName: 'Cup Sealer', slug: 'cup-sealer', sortOrder: 15 }],
  ['1d8b5085-f783-2dd1-3ac3-f38870444083', { name: 'Capping Machine', wixName: 'Capping', slug: 'capping', sortOrder: 16 }],
  ['d461f178-cad0-aaac-3b5d-1fcb2f1d3db4', { name: 'Weighing Machine', wixName: 'Weighing Machine', slug: 'weighing-machine', sortOrder: 17 }],
  ['827228c4-0055-41f8-030b-80212c1c115e', { name: 'Pad Printer', wixName: 'Pad Printer', slug: 'pad-printer', sortOrder: 18 }],
]);

function guessCategorySlug(name) {
  const n = name.toLowerCase();
  if (n.includes('fill')) return 'filler';
  if (n.includes('induction')) return 'induction-sealer';
  if (n.includes('cup seal')) return 'cup-sealer';
  if (n.includes('l seal') || n.includes('web seal')) return 'automatic-l-sealer';
  if (n.includes('carton')) return 'carton-machine';
  if (n.includes('seal')) return 'sealer';
  if (n.includes('label')) return 'labelling';
  if (n.includes('inkjet') || n.includes('printer')) return 'inkjet-printer';
  if (n.includes('vacuum') || n.includes('vaccum')) return 'vaccum';
  if (n.includes('shrink')) return 'shrink-tunnel';
  if (n.includes('strap')) return 'box-strapping';
  if (n.includes('wrap')) return 'wrapping';
  if (n.includes('conveyor')) return 'conveyor';
  if (n.includes('weigh')) return 'weighing-machine';
  if (n.includes('capping') || n.includes('cap')) return 'capping';
  if (n.includes('pouch') || n.includes('packing') || n.includes('ffs')) return 'automatic';
  return 'sealer';
}

function sanitizeFilename(raw) {
  return decodeURIComponent(raw).replace(/[^a-zA-Z0-9._-]/g, '_');
}

async function downloadImage(url, folder, filenameHint) {
  if (!url) return null;
  let cleanUrl = url;
  if (!cleanUrl.startsWith('http')) {
    cleanUrl = `https://static.wixstatic.com/media/${cleanUrl}`;
  }
  const baseMatch = cleanUrl.match(/https:\/\/static\.wixstatic\.com\/media\/([^/]+)/);
  const mediaName = baseMatch ? baseMatch[1] : path.basename(cleanUrl.split('?')[0]);
  const extMatch = mediaName.match(/\.(png|jpg|jpeg|webp|gif|svg)$/i);
  const ext = extMatch ? extMatch[0].toLowerCase() : '.png';
  const fileName = sanitizeFilename(filenameHint ? `${filenameHint}${ext}` : mediaName);
  const outPath = path.join(DIRS[folder], fileName);
  const publicUrl = `/images/${folder}/${fileName}`;

  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 200) {
    return publicUrl;
  }

  // Try base media URL first (full resolution), fallback to original URL
  const tryUrls = baseMatch
    ? [`https://static.wixstatic.com/media/${baseMatch[1]}`, cleanUrl]
    : [cleanUrl];

  for (const target of tryUrls) {
    try {
      const res = await fetch(target, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0' }
      });
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length > 100) {
          fs.writeFileSync(outPath, buf);
          return publicUrl;
        }
      }
    } catch {}
  }
  console.warn('Failed to download:', cleanUrl);
  return cleanUrl;
}

function stripHtml(html = '') {
  return html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

// 1. Download site branding/about images
const siteImages = {
  logo: await downloadImage('https://static.wixstatic.com/media/efb6d2_cb66f15229d34bde8a86e10bd3b68280%7Emv2.png', 'site', 'packperfect-logo'),
  headerBadge: await downloadImage('https://static.wixstatic.com/media/efb6d2_94c6d368b3844de0aa81a92aa8e54262~mv2.png', 'site', 'packperfect-header'),
  aboutHero: await downloadImage('https://static.wixstatic.com/media/efb6d2_f2dcb5e9567248519878c54583d7732c~mv2.jpg', 'site', 'about-hero'),
  aboutBanner: await downloadImage('https://static.wixstatic.com/media/efb6d2_c9593affbfe746f987b70ca0d76566ee~mv2.png', 'site', 'about-banner'),
  aboutWorkshop: await downloadImage('https://static.wixstatic.com/media/efb6d2_dd7cd7102f9a4775b0f10a2878f63131~mv2.jpg', 'site', 'about-workshop'),
  contactBanner: await downloadImage('https://static.wixstatic.com/media/efb6d2_e5e13859151448ed88e5c9f2e8ad76f2~mv2.jpg', 'site', 'contact-banner'),
};

// 2. Process & download products in batches
const products = [];
const categoryThumbMap = new Map();

for (let i = 0; i < productsRaw.length; i += 8) {
  const batch = productsRaw.slice(i, i + 8);
  const processed = await Promise.all(batch.map(async (item) => {
    const p = item.product;
    if (!p) return null;
    const mediaList = p.media || [];
    const localImages = [];
    for (let mIdx = 0; mIdx < mediaList.length; mIdx++) {
      const m = mediaList[mIdx];
      const src = m.fullUrl || (m.url ? `https://static.wixstatic.com/media/${m.url}` : null);
      if (!src) continue;
      const localUrl = await downloadImage(src, 'products', `${item.slug}-${mIdx + 1}`);
      if (localUrl) {
        localImages.push({ url: localUrl, alt: m.altText || p.name, sortOrder: mIdx });
      }
    }

    const catSlugs = [];
    for (const cid of (p.categoryIds || [])) {
      const mapped = CATEGORY_MAP.get(cid);
      if (mapped && !catSlugs.includes(mapped.slug)) {
        catSlugs.push(mapped.slug);
      }
    }
    if (catSlugs.length === 0) {
      catSlugs.push(guessCategorySlug(p.name));
    }

    const primaryImage = localImages[0]?.url || '/images/site/packperfect-logo.png';
    for (const cs of catSlugs) {
      if (!categoryThumbMap.has(cs) && localImages[0]?.url) {
        categoryThumbMap.set(cs, localImages[0].url);
      }
    }

    const modelMatch = p.name.match(/\(([^)]+)\)/);
    const shortDesc = stripHtml(p.description).slice(0, 220);

    return {
      name: p.name,
      slug: item.slug,
      sku: p.sku || `PA-${item.slug.slice(0, 10).toUpperCase()}`,
      modelCode: modelMatch ? modelMatch[1] : null,
      shortDesc,
      description: p.description || `<p>${p.name}</p>`,
      specifications: {
        Category: catSlugs.join(', '),
        'Machine Grade': 'Industrial Heavy-Duty',
        Power: '220V / 50Hz Single Phase (or 3-Phase Industrial)',
        Warranty: '1 Year Manufacturer Warranty & Pan-India Support',
      },
      price: Number(p.price || 0),
      comparePrice: p.comparePrice && Number(p.comparePrice) > Number(p.price || 0) ? Number(p.comparePrice) : null,
      stock: 15,
      inStock: true,
      isVisible: p.isVisible !== false,
      isFeatured: Number(p.price || 0) > 0,
      ribbon: p.ribbon || null,
      primaryImage,
      images: localImages,
      seoTitle: p.seoTitle || p.name,
      seoDescription: p.seoDescription || shortDesc,
      categorySlugs: catSlugs,
    };
  }));
  products.push(...processed.filter(Boolean));
  console.log(`Processed products: ${Math.min(i + 8, productsRaw.length)}/${productsRaw.length}`);
}

// 3. Categories
const categories = [...CATEGORY_MAP.values()].map(c => ({
  name: c.name,
  slug: c.slug,
  description: `High-performance ${c.name} manufactured and supplied by Packperfect Automation for industrial and commercial packaging lines.`,
  imageUrl: categoryThumbMap.get(c.slug) || '/images/site/packperfect-logo.png',
  sortOrder: c.sortOrder,
  isFeatured: c.sortOrder <= 8,
}));

// 4. Gallery items from /our-gallery
const galleryPage = pagesRaw.find(pg => pg.url.endsWith('/our-gallery'));
const skipSet = new Set([
  'efb6d2_cb66f15229d34bde8a86e10bd3b68280%7Emv2.png',
  'efb6d2_94c6d368b3844de0aa81a92aa8e54262~mv2.png',
  '11062b_a84995cc8b024f4ea398f5744a56bc27~mv2.png',
  '11062b_9e78da3320da497ab23ce28d738d388a~mv2.png',
  '8d6893330740455c96d218258a458aa4.png',
  'a1b09fe8b7f04378a9fe076748ad4a6a.png',
]);
const galleryMedia = (galleryPage?.media || []).filter(u => !skipSet.has(u.split('/media/')[1]));
const galleryItems = [];
for (let i = 0; i < galleryMedia.length; i++) {
  const local = await downloadImage(galleryMedia[i], 'gallery', `gallery-${i + 1}`);
  if (local) {
    galleryItems.push({
      title: `Packperfect Packaging Machine #${i + 1}`,
      category: i % 3 === 0 ? 'Filling & Packing' : i % 3 === 1 ? 'Sealing & Vacuum' : 'Coding & Strapping',
      imageUrl: local,
      caption: 'Industrial grade packaging machinery supplied & installed across India.',
      sortOrder: i + 1,
    });
  }
}

// 5. Client logos from /our-client
const clientPage = pagesRaw.find(pg => pg.url.endsWith('/our-client'));
const clientMedia = (clientPage?.media || []).filter(u => !skipSet.has(u.split('/media/')[1]));
const clientLogos = [];
for (let i = 0; i < clientMedia.length; i++) {
  const local = await downloadImage(clientMedia[i], 'clients', `client-${i + 1}`);
  if (local) {
    clientLogos.push({
      name: `Valued Client ${i + 1}`,
      imageUrl: local,
      sortOrder: i + 1,
    });
  }
}

const seedBundle = {
  siteImages,
  categories,
  products,
  galleryItems,
  clientLogos,
};

fs.writeFileSync(path.join(process.cwd(), 'prisma', 'seed-data.json'), JSON.stringify(seedBundle, null, 2));
console.log(`Done! Saved prisma/seed-data.json (${products.length} products, ${categories.length} categories, ${galleryItems.length} gallery, ${clientLogos.length} clients)`);

import fs from "fs";
import path from "path";
import { PrismaClient, type Prisma } from "@prisma/client";
import {
  KIDS_BOTTOM_SIZE_CHART,
  KIDS_DRESS_SIZE_CHART,
  KIDS_TOP_SIZE_CHART,
  MOCK_BANNERS,
  MOCK_CATEGORIES,
  MOCK_PRODUCTS,
  MOCK_STORE_CONFIG,
} from "../src/lib/repositories/mock-data";
import { hashPassword } from "../src/lib/security/password";
import { normalizeIndonesianPhone } from "../src/lib/domain/phone";

function loadEnvFiles() {
  const initialKeys = new Set(Object.keys(process.env));
  const files = [".env", ".env.local"];

  for (const filename of files) {
    const filePath = path.resolve(process.cwd(), filename);
    if (!fs.existsSync(filePath)) continue;

    for (const rawLine of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const eqIndex = line.indexOf("=");
      if (eqIndex < 1) continue;

      const key = line.slice(0, eqIndex).trim();
      if (initialKeys.has(key)) continue;

      let value = line.slice(eqIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      } else {
        const inlineComment = value.indexOf(" #");
        if (inlineComment >= 0) {
          value = value.slice(0, inlineComment).trim();
        }
      }

      process.env[key] = value;
    }
  }
}

loadEnvFiles();

const prisma = new PrismaClient();

function toInputJson(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

async function seedAdminUser() {
  const email = (process.env.SEED_ADMIN_EMAIL ?? "admin@nanostore.id").trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMeStrongPassword123!";
  const passwordHash = hashPassword(password);

  await prisma.user.upsert({
    where: { email },
    update: {
      name: "Admin NANO STORE",
      role: "ADMIN",
      passwordHash,
    },
    create: {
      email,
      name: "Admin NANO STORE",
      role: "ADMIN",
      passwordHash,
    },
  });

  console.log(`Seeded admin user: ${email}`);
}

async function seedStoreSettings() {
  const defaultWhatsappNumber = normalizeIndonesianPhone(
    MOCK_STORE_CONFIG.whatsappNumber
  );
  await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: {
      storeName: MOCK_STORE_CONFIG.storeName,
      announcementText: MOCK_STORE_CONFIG.announcementText,
      whatsappNumber: defaultWhatsappNumber,
      shopeeUrl: MOCK_STORE_CONFIG.shopeeUrl,
      tiktokUrl: MOCK_STORE_CONFIG.tiktokUrl,
      originSubdistrictId: process.env.SHIPPING_ORIGIN_SUBDISTRICT_ID ?? "bekasi-tambun",
      originLabel: MOCK_STORE_CONFIG.originLabel,
      activeCouriersJson: toInputJson(["jne", "jnt", "sicepat"]),
      manualTransferEnabled: true,
      midtransEnabled: false,
      midtransMode: "SANDBOX",
      paymentExpiryHours: 6,
      uniqueCodeEnabled: true,
      returnPolicyText: MOCK_STORE_CONFIG.returnPolicyText,
      notificationEmail: process.env.NOTIFICATION_ADMIN_EMAIL || null,
      telegramChatId: process.env.TELEGRAM_ADMIN_CHAT_ID || null,
    },
    create: {
      id: "default",
      storeName: MOCK_STORE_CONFIG.storeName,
      announcementText: MOCK_STORE_CONFIG.announcementText,
      whatsappNumber: defaultWhatsappNumber,
      shopeeUrl: MOCK_STORE_CONFIG.shopeeUrl,
      tiktokUrl: MOCK_STORE_CONFIG.tiktokUrl,
      originSubdistrictId: process.env.SHIPPING_ORIGIN_SUBDISTRICT_ID ?? "bekasi-tambun",
      originLabel: MOCK_STORE_CONFIG.originLabel,
      activeCouriersJson: toInputJson(["jne", "jnt", "sicepat"]),
      manualTransferEnabled: true,
      midtransEnabled: false,
      midtransMode: "SANDBOX",
      paymentExpiryHours: 6,
      uniqueCodeEnabled: true,
      returnPolicyText: MOCK_STORE_CONFIG.returnPolicyText,
      notificationEmail: process.env.NOTIFICATION_ADMIN_EMAIL || null,
      telegramChatId: process.env.TELEGRAM_ADMIN_CHAT_ID || null,
    },
  });

  console.log("Seeded default StoreSetting");
}

async function seedCategories() {
  const categoryIdBySlug = new Map<string, string>();

  for (const cat of MOCK_CATEGORIES) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description ?? null,
        audience: cat.audience,
        sortOrder: cat.sortOrder,
        isActive: cat.isActive,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description ?? null,
        audience: cat.audience,
        sortOrder: cat.sortOrder,
        isActive: cat.isActive,
      },
    });
    categoryIdBySlug.set(saved.slug, saved.id);
  }

  console.log(`Seeded ${categoryIdBySlug.size} categories`);
  return categoryIdBySlug;
}

async function seedSizeChartTemplates() {
  const templates = [
    {
      name: "Dress & Setelan Anak (5–12 Thn)",
      audience: "KIDS_GIRL" as const,
      headersJson: toInputJson(KIDS_DRESS_SIZE_CHART.headers),
      rowsJson: toInputJson(KIDS_DRESS_SIZE_CHART.rows),
    },
    {
      name: "Atasan Anak (5–12 Thn)",
      audience: "KIDS_GIRL" as const,
      headersJson: toInputJson(KIDS_TOP_SIZE_CHART.headers),
      rowsJson: toInputJson(KIDS_TOP_SIZE_CHART.rows),
    },
  ];

  for (const tpl of templates) {
    await prisma.sizeChartTemplate.upsert({
      where: { name: tpl.name },
      update: {
        audience: tpl.audience,
        headersJson: tpl.headersJson,
        rowsJson: tpl.rowsJson,
      },
      create: tpl,
    });
  }

  console.log(`Seeded ${templates.length} size chart templates`);
}

async function seedBankAccounts() {
  const accounts = [
    {
      bankName: "BCA",
      accountNumber: "1234567890",
      accountHolder: "NANO STORE CONTOH",
      sortOrder: 1,
      isActive: true,
    },
    {
      bankName: "Bank Mandiri",
      accountNumber: "0987654321000",
      accountHolder: "NANO STORE CONTOH",
      sortOrder: 2,
      isActive: true,
    },
  ];

  for (const acc of accounts) {
    await prisma.bankAccount.upsert({
      where: {
        bankName_accountNumber: {
          bankName: acc.bankName,
          accountNumber: acc.accountNumber,
        },
      },
      update: {
        accountHolder: acc.accountHolder,
        sortOrder: acc.sortOrder,
        isActive: acc.isActive,
      },
      create: acc,
    });
  }

  console.log(`Seeded ${accounts.length} sample bank accounts`);
}

async function seedBanners() {
  for (const banner of MOCK_BANNERS) {
    await prisma.banner.upsert({
      where: { id: banner.id },
      update: {
        eyebrow: banner.eyebrow,
        title: banner.title,
        subtitle: banner.subtitle,
        ctaText: banner.ctaText,
        ctaUrl: banner.ctaUrl,
        secondaryCtaText: banner.secondaryCtaText ?? null,
        secondaryCtaUrl: banner.secondaryCtaUrl ?? null,
        desktopImageUrl: banner.desktopImageUrl,
        mobileImageUrl: banner.mobileImageUrl,
        sortOrder: banner.sortOrder,
        isActive: banner.isActive,
      },
      create: {
        id: banner.id,
        eyebrow: banner.eyebrow,
        title: banner.title,
        subtitle: banner.subtitle,
        ctaText: banner.ctaText,
        ctaUrl: banner.ctaUrl,
        secondaryCtaText: banner.secondaryCtaText ?? null,
        secondaryCtaUrl: banner.secondaryCtaUrl ?? null,
        desktopImageUrl: banner.desktopImageUrl,
        mobileImageUrl: banner.mobileImageUrl,
        sortOrder: banner.sortOrder,
        isActive: banner.isActive,
      },
    });
  }

  console.log(`Seeded ${MOCK_BANNERS.length} banner(s)`);
}

async function seedProducts(categoryIdBySlug: Map<string, string>) {
  for (const product of MOCK_PRODUCTS) {
    const categoryId = categoryIdBySlug.get(product.categorySlug);
    if (!categoryId) {
      throw new Error(`Missing category for slug: ${product.categorySlug}`);
    }

    const sizeChart =
      product.categorySlug === "rok-celana"
        ? KIDS_BOTTOM_SIZE_CHART
        : product.categorySlug === "atasan"
          ? KIDS_TOP_SIZE_CHART
          : KIDS_DRESS_SIZE_CHART;

    const savedProduct = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        description: product.description,
        material: product.material,
        careInstructions: product.careInstructions,
        audience: product.audience,
        categoryId,
        basePrice: product.basePrice,
        compareAtPrice: product.compareAtPrice,
        weightGram: product.weightGram,
        sizeChartJson: toInputJson(sizeChart),
        isFeatured: product.isFeatured,
        isNewArrival: product.isNewArrival,
        isBestSeller: product.isBestSeller,
        isActive: product.isActive,
      },
      create: {
        id: product.id,
        name: product.name,
        slug: product.slug,
        description: product.description,
        material: product.material,
        careInstructions: product.careInstructions,
        audience: product.audience,
        categoryId,
        basePrice: product.basePrice,
        compareAtPrice: product.compareAtPrice,
        weightGram: product.weightGram,
        sizeChartJson: toInputJson(sizeChart),
        isFeatured: product.isFeatured,
        isNewArrival: product.isNewArrival,
        isBestSeller: product.isBestSeller,
        isActive: product.isActive,
        createdAt: new Date(product.createdAt),
      },
    });

    for (const variant of product.variants) {
      await prisma.productVariant.upsert({
        where: { sku: variant.sku },
        update: {
          productId: savedProduct.id,
          colorName: variant.colorName,
          colorHex: variant.colorHex,
          sizeLabel: variant.sizeLabel,
          ageLabel: variant.ageLabel,
          priceOverride: variant.priceOverride,
          stock: variant.stock,
          isActive: variant.isActive,
        },
        create: {
          id: variant.id,
          productId: savedProduct.id,
          sku: variant.sku,
          colorName: variant.colorName,
          colorHex: variant.colorHex,
          sizeLabel: variant.sizeLabel,
          ageLabel: variant.ageLabel,
          priceOverride: variant.priceOverride,
          stock: variant.stock,
          isActive: variant.isActive,
        },
      });
    }

    for (const image of product.images) {
      await prisma.productImage.upsert({
        where: { id: image.id },
        update: {
          productId: savedProduct.id,
          url: image.url,
          alt: image.alt,
          colorName: image.colorName,
          isPrimary: image.isPrimary,
          sortOrder: image.sortOrder,
        },
        create: {
          id: image.id,
          productId: savedProduct.id,
          url: image.url,
          alt: image.alt,
          colorName: image.colorName,
          isPrimary: image.isPrimary,
          sortOrder: image.sortOrder,
        },
      });
    }
  }

  console.log(`Seeded ${MOCK_PRODUCTS.length} products with variants and images`);
}

async function main() {
  await seedAdminUser();
  await seedStoreSettings();
  const categoryIdBySlug = await seedCategories();
  await seedSizeChartTemplates();
  await seedBankAccounts();
  await seedBanners();
  await seedProducts(categoryIdBySlug);
  console.log("Database seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

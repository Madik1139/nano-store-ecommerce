import { ORDER_STATUSES, STORE_DEFAULTS, type Audience, type OrderStatus } from "@/lib/constants";

const PAID_ORDER_STATUSES = new Set<OrderStatus>([
  ORDER_STATUSES.PROCESSING,
  ORDER_STATUSES.SHIPPED,
  ORDER_STATUSES.COMPLETED,
]);

const KIDS_SIZE_AGE_DEFAULTS: Record<string, string> = {
  S: "5–6 Thn",
  M: "7–8 Thn",
  L: "9–10 Thn",
  XL: "11–12 Thn",
};

export interface DashboardOrderMetricInput {
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
}

export interface DashboardMetrics {
  todayRevenue: number;
  monthRevenue: number;
  totalRevenue: number;
  paidOrderCount: number;
  statusCounts: Record<OrderStatus, number>;
  totalOrderCount: number;
}

export function createEmptyOrderStatusCounts(): Record<OrderStatus, number> {
  return {
    PENDING_PAYMENT: 0,
    WAITING_VERIFICATION: 0,
    PROCESSING: 0,
    SHIPPED: 0,
    COMPLETED: 0,
    CANCELLED: 0,
    EXPIRED: 0,
  };
}

export function slugify(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function isLowStock(
  stock: number,
  threshold: number = STORE_DEFAULTS.LOW_STOCK_THRESHOLD
): boolean {
  return Math.max(0, Math.floor(stock)) <= threshold;
}

function getJakartaDateParts(date: Date): { year: number; month: number; day: number } {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const [yearStr, monthStr, dayStr] = formatter.format(date).split("-");
  return {
    year: Number(yearStr),
    month: Number(monthStr),
    day: Number(dayStr),
  };
}

export function computeDashboardMetrics(
  orders: ReadonlyArray<DashboardOrderMetricInput>,
  now: Date = new Date()
): DashboardMetrics {
  const statusCounts = createEmptyOrderStatusCounts();
  const today = getJakartaDateParts(now);

  let todayRevenue = 0;
  let monthRevenue = 0;
  let totalRevenue = 0;
  let paidOrderCount = 0;

  for (const order of orders) {
    statusCounts[order.status] = (statusCounts[order.status] ?? 0) + 1;

    if (!PAID_ORDER_STATUSES.has(order.status)) {
      continue;
    }

    const amount = Math.max(0, Math.round(order.totalAmount));
    totalRevenue += amount;
    paidOrderCount += 1;

    const createdDate = new Date(order.createdAt);
    if (Number.isNaN(createdDate.getTime())) {
      continue;
    }

    const created = getJakartaDateParts(createdDate);
    if (created.year === today.year && created.month === today.month) {
      monthRevenue += amount;
      if (created.day === today.day) {
        todayRevenue += amount;
      }
    }
  }

  return {
    todayRevenue,
    monthRevenue,
    totalRevenue,
    paidOrderCount,
    statusCounts,
    totalOrderCount: orders.length,
  };
}

export interface MatrixColorInput {
  colorName: string;
  colorHex: string;
}

export interface GeneratedVariantRow {
  colorName: string;
  colorHex: string;
  sizeLabel: string;
  ageLabel: string | null;
  sku: string;
  priceOverride: number | null;
  stock: number;
  isActive: boolean;
}

function skuSegment(value: string): string {
  const cleaned = value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "")
    .slice(0, 4);
  return cleaned || "VAR";
}

export function generateVariantMatrixCombinations(input: {
  skuPrefix: string;
  audience: Audience;
  colors: ReadonlyArray<MatrixColorInput>;
  sizes: ReadonlyArray<string>;
  defaultStock?: number;
  existingSkus?: ReadonlySet<string>;
}): GeneratedVariantRow[] {
  const prefix = skuSegment(input.skuPrefix || "NS");
  const defaultStock = Math.max(0, Math.floor(input.defaultStock ?? 5));
  const usedSkus = new Set(
    [...(input.existingSkus ?? [])].map((sku) => sku.trim().toUpperCase())
  );
  const generated: GeneratedVariantRow[] = [];

  for (const color of input.colors) {
    const colorName = color.colorName.trim();
    if (!colorName) continue;
    const colorHex = /^#[0-9a-fA-F]{6}$/.test(color.colorHex.trim())
      ? color.colorHex.trim().toUpperCase()
      : "#38BDF8";

    for (const rawSize of input.sizes) {
      const sizeLabel = rawSize.trim();
      if (!sizeLabel) continue;

      const baseSku = `${prefix}-${skuSegment(colorName)}-${skuSegment(sizeLabel)}`;
      let candidateSku = baseSku;
      let suffix = 2;
      while (usedSkus.has(candidateSku)) {
        candidateSku = `${baseSku}-${suffix}`;
        suffix += 1;
      }
      usedSkus.add(candidateSku);

      const ageLabel =
        input.audience === "KIDS_GIRL"
          ? KIDS_SIZE_AGE_DEFAULTS[sizeLabel.toUpperCase()] ?? null
          : null;

      generated.push({
        colorName,
        colorHex,
        sizeLabel,
        ageLabel,
        sku: candidateSku,
        priceOverride: null,
        stock: defaultStock,
        isActive: true,
      });
    }
  }

  return generated;
}

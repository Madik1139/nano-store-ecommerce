import { prisma } from "@/lib/db";
import type { OrderStatus } from "@/lib/constants";

export interface UploadableOrderRecord {
  id: string;
  orderNumber: string;
  status: OrderStatus;
}

export interface OrderLookupRepository {
  findByOrderNumber(orderNumber: string): Promise<UploadableOrderRecord | null>;
}

export class PrismaOrderLookupRepository implements OrderLookupRepository {
  async findByOrderNumber(orderNumber: string): Promise<UploadableOrderRecord | null> {
    const normalized = orderNumber.trim().toUpperCase();
    if (!normalized) return null;

    return prisma.order.findUnique({
      where: { orderNumber: normalized },
      select: {
        id: true,
        orderNumber: true,
        status: true,
      },
    });
  }
}

export const orderLookupRepository: OrderLookupRepository =
  new PrismaOrderLookupRepository();

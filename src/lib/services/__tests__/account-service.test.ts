import { describe, expect, it, vi } from "vitest";
import type { AddressRepository } from "@/lib/repositories/address-repository";
import type { OrderRepository } from "@/lib/repositories/order-repository";
import { createAccountService } from "@/lib/services/account-service";
import { createAdminOrderService } from "@/lib/services/admin-order-service";

describe("accountService & adminOrderService", () => {
  it("links guest orders by email, runs lazy expiry, and normalizes phone when saving address", async () => {
    const addressRepo: AddressRepository = {
      listByUserId: vi.fn(async () => []),
      saveForUser: vi.fn(async (_uid, input) => ({ id: "addr-1", ...input })),
      deleteForUser: vi.fn(async () => true),
      setDefaultForUser: vi.fn(async () => true),
    };

    const orderRepo = {
      linkGuestOrdersByEmail: vi.fn(async () => 2),
      listOrdersForCustomer: vi.fn(async () => []),
      listAdminOrders: vi.fn(async () => []),
    } as unknown as OrderRepository;

    const expireStaleOrders = vi.fn(async () => ({
      expiredCount: 1,
      expiredOrderIds: ["ord-old"],
    }));

    const accountService = createAccountService({
      addressRepo,
      orderRepo,
      expireStaleOrders,
    });

    const data = await accountService.getCustomerAccountData({
      id: "user-1",
      name: "Ibu Rina",
      email: "rina@example.com",
    });

    expect(orderRepo.linkGuestOrdersByEmail).toHaveBeenCalledWith(
      "user-1",
      "rina@example.com"
    );
    expect(expireStaleOrders).toHaveBeenCalledTimes(1);
    expect(data.linkedGuestOrderCount).toBe(2);

    const saved = await accountService.saveAddress(
      { id: "user-1", name: "Ibu Rina", email: "rina@example.com" },
      {
        label: "Rumah",
        recipientName: "Ibu Rina",
        phone: "0812-3456-7890",
        addressLine: "Jl. Melati Indah No. 14",
        subdistrictId: "622",
        destinationLabel: "Tambun Selatan, Bekasi",
        postalCode: "17510",
        isDefault: true,
      }
    );

    expect(saved.phone).toBe("6281234567890");

    const adminOrderService = createAdminOrderService({
      orderRepo,
      adminOrderRepo: {} as never,
      storeSettingsRepo: {} as never,
      expireStaleOrders,
    });
    const adminList = await adminOrderService.listOrders();
    expect(adminList.expiredCount).toBe(1);
    expect(orderRepo.listAdminOrders).toHaveBeenCalledTimes(1);
  });
});

import { normalizeIndonesianPhone } from "@/lib/domain/phone";
import { NotFoundError, ValidationError } from "@/lib/errors";
import {
  expireStaleOrders,
  type ExpireStaleOrdersOptions,
  type ExpireStaleOrdersResult,
} from "@/lib/orders/expire";
import {
  addressRepository,
  type AddressRepository,
  type SavedAddressDTO,
} from "@/lib/repositories/address-repository";
import {
  orderRepository,
  type OrderRepository,
  type OrderSummaryRecord,
} from "@/lib/repositories/order-repository";
import type { AddressInput } from "@/lib/validations/account";

export interface AccountActor {
  id: string;
  email: string;
  name: string;
}

export interface CustomerAccountDataDTO {
  addresses: SavedAddressDTO[];
  orders: OrderSummaryRecord[];
  linkedGuestOrderCount: number;
}

export interface AccountServiceDeps {
  addressRepo: AddressRepository;
  orderRepo: OrderRepository;
  expireStaleOrders: (
    options?: ExpireStaleOrdersOptions
  ) => Promise<ExpireStaleOrdersResult>;
}

export function createAccountService(deps: AccountServiceDeps) {
  return {
    async getCustomerAccountData(
      actor: AccountActor
    ): Promise<CustomerAccountDataDTO> {
      // Automatically link any prior guest orders using the same email address
      const linkedGuestOrderCount = await deps.orderRepo.linkGuestOrdersByEmail(
        actor.id,
        actor.email
      );

      // Run lazy expiry so displayed customer order statuses are up-to-date
      await deps.expireStaleOrders();

      const [addresses, orders] = await Promise.all([
        deps.addressRepo.listByUserId(actor.id),
        deps.orderRepo.listOrdersForCustomer(actor.id, actor.email),
      ]);

      return {
        addresses,
        orders,
        linkedGuestOrderCount,
      };
    },

    async saveAddress(
      actor: AccountActor,
      input: AddressInput
    ): Promise<SavedAddressDTO> {
      const normalizedPhone = normalizeIndonesianPhone(input.phone);
      if (normalizedPhone.length < 10) {
        throw new ValidationError("Nomor WhatsApp alamat tidak valid.");
      }

      return deps.addressRepo.saveForUser(actor.id, {
        id: input.id,
        label: input.label.trim(),
        recipientName: input.recipientName.trim(),
        phone: normalizedPhone,
        addressLine: input.addressLine.trim(),
        subdistrictId: input.subdistrictId.trim(),
        destinationLabel: input.destinationLabel.trim(),
        postalCode: input.postalCode.trim(),
        isDefault: input.isDefault,
      });
    },

    async deleteAddress(actor: AccountActor, addressId: string): Promise<void> {
      const deleted = await deps.addressRepo.deleteForUser(actor.id, addressId);
      if (!deleted) {
        throw new NotFoundError("Alamat yang ingin dihapus tidak ditemukan.");
      }
    },

    async setDefaultAddress(actor: AccountActor, addressId: string): Promise<void> {
      const updated = await deps.addressRepo.setDefaultForUser(actor.id, addressId);
      if (!updated) {
        throw new NotFoundError("Alamat yang dipilih tidak ditemukan.");
      }
    },
  };
}

export const accountService = createAccountService({
  addressRepo: addressRepository,
  orderRepo: orderRepository,
  expireStaleOrders,
});

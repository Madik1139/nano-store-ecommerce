import { prisma } from "@/lib/db";

export interface SavedAddressDTO {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  addressLine: string;
  subdistrictId: string;
  destinationLabel: string;
  postalCode: string;
  isDefault: boolean;
}

export interface SaveAddressRecordInput {
  id?: string;
  label: string;
  recipientName: string;
  phone: string;
  addressLine: string;
  subdistrictId: string;
  destinationLabel: string;
  postalCode: string;
  isDefault: boolean;
}

export interface AddressRepository {
  listByUserId(userId: string): Promise<SavedAddressDTO[]>;
  saveForUser(userId: string, input: SaveAddressRecordInput): Promise<SavedAddressDTO>;
  deleteForUser(userId: string, addressId: string): Promise<boolean>;
  setDefaultForUser(userId: string, addressId: string): Promise<boolean>;
}

const ADDRESS_SELECT = {
  id: true,
  label: true,
  recipientName: true,
  phone: true,
  addressLine: true,
  subdistrictId: true,
  destinationLabel: true,
  postalCode: true,
  isDefault: true,
} as const;

export class PrismaAddressRepository implements AddressRepository {
  async listByUserId(userId: string): Promise<SavedAddressDTO[]> {
    return prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }],
      select: ADDRESS_SELECT,
    });
  }

  async saveForUser(
    userId: string,
    input: SaveAddressRecordInput
  ): Promise<SavedAddressDTO> {
    return prisma.$transaction(async (tx) => {
      const existingCount = await tx.address.count({ where: { userId } });
      const shouldBeDefault = input.isDefault || existingCount === 0;

      if (shouldBeDefault) {
        await tx.address.updateMany({
          where: { userId, isDefault: true },
          data: { isDefault: false },
        });
      }

      if (input.id) {
        const existing = await tx.address.findFirst({
          where: { id: input.id, userId },
          select: { id: true },
        });
        if (existing) {
          return tx.address.update({
            where: { id: existing.id },
            data: {
              label: input.label,
              recipientName: input.recipientName,
              phone: input.phone,
              addressLine: input.addressLine,
              subdistrictId: input.subdistrictId,
              destinationLabel: input.destinationLabel,
              postalCode: input.postalCode,
              isDefault: shouldBeDefault,
            },
            select: ADDRESS_SELECT,
          });
        }
      }

      return tx.address.create({
        data: {
          userId,
          label: input.label,
          recipientName: input.recipientName,
          phone: input.phone,
          addressLine: input.addressLine,
          subdistrictId: input.subdistrictId,
          destinationLabel: input.destinationLabel,
          postalCode: input.postalCode,
          isDefault: shouldBeDefault,
        },
        select: ADDRESS_SELECT,
      });
    });
  }

  async deleteForUser(userId: string, addressId: string): Promise<boolean> {
    return prisma.$transaction(async (tx) => {
      const target = await tx.address.findFirst({
        where: { id: addressId, userId },
        select: { id: true, isDefault: true },
      });
      if (!target) {
        return false;
      }

      await tx.address.delete({ where: { id: target.id } });

      if (target.isDefault) {
        const nextAddress = await tx.address.findFirst({
          where: { userId },
          orderBy: { updatedAt: "desc" },
          select: { id: true },
        });
        if (nextAddress) {
          await tx.address.update({
            where: { id: nextAddress.id },
            data: { isDefault: true },
          });
        }
      }

      return true;
    });
  }

  async setDefaultForUser(userId: string, addressId: string): Promise<boolean> {
    return prisma.$transaction(async (tx) => {
      const target = await tx.address.findFirst({
        where: { id: addressId, userId },
        select: { id: true },
      });
      if (!target) {
        return false;
      }

      await tx.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });

      await tx.address.update({
        where: { id: target.id },
        data: { isDefault: true },
      });

      return true;
    });
  }
}

export const addressRepository: AddressRepository = new PrismaAddressRepository();

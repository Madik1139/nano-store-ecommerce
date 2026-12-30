import { prisma } from "@/lib/db";
import type { UserRole } from "@/lib/domain/auth";

export interface AuthUserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  passwordHash: string | null;
}

export interface UserRepository {
  findByEmail(email: string): Promise<AuthUserRecord | null>;
  upsertGoogleUser(input: { name: string; email: string }): Promise<{
    id: string;
    name: string;
    email: string;
    role: UserRole;
  }>;
}

export class PrismaUserRepository implements UserRepository {
  async findByEmail(email: string): Promise<AuthUserRecord | null> {
    const normalized = email.trim().toLowerCase();
    if (!normalized) return null;

    const user = await prisma.user.findUnique({
      where: { email: normalized },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        passwordHash: true,
      },
    });

    return user;
  }

  async upsertGoogleUser(input: { name: string; email: string }): Promise<{
    id: string;
    name: string;
    email: string;
    role: UserRole;
  }> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const safeName = input.name.trim() || normalizedEmail.split("@")[0] || "Pelanggan";

    // Preserve existing ADMIN role if this email already belongs to an admin account.
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, name: true, email: true, role: true },
    });

    if (existing) {
      if (existing.name !== safeName && safeName.length > 0) {
        return prisma.user.update({
          where: { id: existing.id },
          data: { name: safeName },
          select: { id: true, name: true, email: true, role: true },
        });
      }
      return existing;
    }

    return prisma.user.create({
      data: {
        email: normalizedEmail,
        name: safeName,
        role: "CUSTOMER",
        passwordHash: null,
      },
      select: { id: true, name: true, email: true, role: true },
    });
  }
}

export const userRepository: UserRepository = new PrismaUserRepository();

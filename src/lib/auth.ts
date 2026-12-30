import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import type { Provider } from "next-auth/providers";
import { authConfig } from "@/lib/auth.config";
import { isAdminRole, type UserRole } from "@/lib/domain/auth";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import { userRepository } from "@/lib/repositories/user-repository";
import { verifyPassword } from "@/lib/security/password";
import { adminLoginSchema } from "@/lib/validations/auth";

export function isGoogleAuthConfigured(): boolean {
  return Boolean(
    process.env.AUTH_GOOGLE_ID?.trim() && process.env.AUTH_GOOGLE_SECRET?.trim()
  );
}

const providers: Provider[] = [
  Credentials({
    id: "credentials",
    name: "Admin Credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(rawCredentials) {
      const parsed = adminLoginSchema.safeParse(rawCredentials);
      if (!parsed.success) {
        return null;
      }

      const user = await userRepository.findByEmail(parsed.data.email);
      if (!user || !isAdminRole(user.role)) {
        return null;
      }

      const passwordMatches = verifyPassword(parsed.data.password, user.passwordHash);
      if (!passwordMatches) {
        return null;
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };
    },
  }),
];

if (isGoogleAuthConfigured()) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!.trim(),
      clientSecret: process.env.AUTH_GOOGLE_SECRET!.trim(),
    })
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        const email = user.email?.trim().toLowerCase();
        if (!email) {
          return false;
        }
        const persisted = await userRepository.upsertGoogleUser({
          name: user.name ?? "",
          email,
        });
        user.id = persisted.id;
        user.name = persisted.name;
        user.email = persisted.email;
        user.role = persisted.role;
      }
      return true;
    },
  },
});

export interface AuthenticatedActor {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export async function requireAuth(): Promise<AuthenticatedActor> {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    throw new UnauthorizedError("Silakan login terlebih dahulu.");
  }

  return {
    id: session.user.id,
    name: session.user.name ?? "",
    email: session.user.email,
    role: isAdminRole(session.user.role) ? "ADMIN" : "CUSTOMER",
  };
}

export async function requireAdmin(): Promise<
  AuthenticatedActor & { role: "ADMIN" }
> {
  const actor = await requireAuth();
  if (!isAdminRole(actor.role)) {
    throw new ForbiddenError("Hanya admin yang dapat mengakses halaman atau tindakan ini.");
  }
  return { ...actor, role: "ADMIN" };
}

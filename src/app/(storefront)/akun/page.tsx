import type { Metadata } from "next";
import { auth, isGoogleAuthConfigured } from "@/lib/auth";
import { isAdminRole } from "@/lib/domain/auth";
import { AccountAuthCard } from "@/components/storefront/AccountAuthCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Akun Pelanggan",
};

export default async function AccountPage() {
  const session = await auth();
  const googleEnabled = isGoogleAuthConfigured();

  const user =
    session?.user?.email
      ? {
          name: session.user.name ?? "",
          email: session.user.email,
          role: isAdminRole(session.user.role) ? ("ADMIN" as const) : ("CUSTOMER" as const),
        }
      : null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <AccountAuthCard googleEnabled={googleEnabled} user={user} />
    </div>
  );
}

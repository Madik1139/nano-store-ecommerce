import type { Metadata } from "next";
import { auth, isGoogleAuthConfigured } from "@/lib/auth";
import { isAdminRole } from "@/lib/domain/auth";
import { accountService } from "@/lib/services/account-service";
import { AccountAuthCard } from "@/components/storefront/AccountAuthCard";
import { CustomerAddressBook } from "@/components/storefront/CustomerAddressBook";
import { CustomerOrderHistory } from "@/components/storefront/CustomerOrderHistory";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Akun Pelanggan",
};

export default async function AccountPage() {
  const session = await auth();
  const googleEnabled = isGoogleAuthConfigured();

  const user =
    session?.user?.id && session.user.email
      ? {
          id: session.user.id,
          name: session.user.name ?? "",
          email: session.user.email,
          role: isAdminRole(session.user.role)
            ? ("ADMIN" as const)
            : ("CUSTOMER" as const),
        }
      : null;

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
        <AccountAuthCard googleEnabled={googleEnabled} user={null} />
      </div>
    );
  }

  const accountData = await accountService.getCustomerAccountData({
    id: user.id,
    name: user.name,
    email: user.email,
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <AccountAuthCard
        googleEnabled={googleEnabled}
        user={{
          name: user.name,
          email: user.email,
          role: user.role,
        }}
      />

      <CustomerAddressBook
        initialAddresses={accountData.addresses}
        defaultRecipientName={user.name}
      />

      <CustomerOrderHistory
        orders={accountData.orders}
        linkedGuestOrderCount={accountData.linkedGuestOrderCount}
      />
    </div>
  );
}

import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { getCheckoutService } from "@/lib/services/checkout-service";
import { CheckoutClient } from "@/components/storefront/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
};

export default async function CheckoutPage() {
  const session = await auth();
  const actor =
    session?.user?.id && session.user.email
      ? {
          id: session.user.id,
          name: session.user.name ?? "",
          email: session.user.email,
        }
      : null;

  const context = await getCheckoutService().getCheckoutContext(actor);

  return <CheckoutClient context={context} />;
}

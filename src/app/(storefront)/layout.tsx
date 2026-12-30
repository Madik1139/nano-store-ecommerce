import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/domain/auth";
import { productService } from "@/lib/services/product-service";
import { AnnouncementBar } from "@/components/storefront/AnnouncementBar";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { Footer } from "@/components/storefront/Footer";
import { Navbar } from "@/components/storefront/Navbar";

export const dynamic = "force-dynamic";

export default async function StorefrontLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [{ storeConfig, categories }, session] = await Promise.all([
    productService.getLayoutStoreData(),
    auth(),
  ]);
  const isAdmin = isAdminRole(session?.user?.role);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FBFF]">
      <AnnouncementBar text={storeConfig.announcementText} />
      <Navbar categories={categories} isAdmin={isAdmin} />
      <main className="flex-1">{children}</main>
      <Footer storeConfig={storeConfig} categories={categories} />
      <CartDrawer />
    </div>
  );
}

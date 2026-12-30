import type { Metadata } from "next";
import { TrackOrderClient } from "@/components/storefront/TrackOrderClient";

export const metadata: Metadata = {
  title: "Lacak Pesanan",
  description:
    "Cek status pembayaran, pengiriman, dan nomor resi pesanan NANO STORE secara real-time.",
};

export default function TrackOrderPage() {
  return <TrackOrderClient />;
}

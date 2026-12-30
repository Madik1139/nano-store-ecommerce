import Link from "next/link";
import { LogOut, User } from "lucide-react";
import {
  loginCustomerGoogleAction,
  signOutToHomeAction,
} from "@/actions/auth-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface AccountAuthCardProps {
  googleEnabled: boolean;
  user: {
    name: string;
    email: string;
    role: "CUSTOMER" | "ADMIN";
  } | null;
}

export function AccountAuthCard({ googleEnabled, user }: AccountAuthCardProps) {
  if (user) {
    return (
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center sm:p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0284C7]">
          <User className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <div className="flex items-center justify-center gap-2">
          <h1 className="font-heading text-2xl font-bold text-[#0F172A]">
            Halo, {user.name || "Pelanggan"}
          </h1>
          <Badge variant={user.role === "ADMIN" ? "new" : "neutral"}>
            {user.role === "ADMIN" ? "Admin" : "Member"}
          </Badge>
        </div>
        <p className="mt-1.5 text-sm text-[#64748B]">{user.email}</p>

        <p className="mt-4 rounded-xl bg-[#F8FBFF] px-4 py-3 text-xs leading-relaxed text-[#64748B]">
          Buku alamat tersimpan dan riwayat pesanan akan terhubung otomatis setelah modul Checkout
          &amp; pesanan diaktifkan.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild variant="primary">
            <Link href="/katalog">Lanjut Belanja</Link>
          </Button>
          {user.role === "ADMIN" && (
            <Button asChild variant="outlineSky">
              <Link href="/admin">Buka Panel Admin</Link>
            </Button>
          )}
          <form action={signOutToHomeAction}>
            <Button type="submit" variant="outline">
              <LogOut className="h-4 w-4" strokeWidth={1.75} />
              <span>Keluar</span>
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center sm:p-8">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0284C7]">
        <User className="h-5 w-5" strokeWidth={1.75} />
      </div>
      <h1 className="font-heading text-2xl font-bold text-[#0F172A]">Akun Pelanggan</h1>
      <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
        Login bersifat opsional. Anda tetap bisa berbelanja langsung tanpa akun, atau masuk
        dengan Google untuk menyiapkan penyimpanan alamat dan riwayat pesanan.
      </p>

      {googleEnabled ? (
        <form action={loginCustomerGoogleAction} className="mt-6 flex justify-center">
          <Button type="submit" variant="primary" size="lg">
            Masuk dengan Google
          </Button>
        </form>
      ) : (
        <div
          role="status"
          className="mt-5 rounded-xl border border-[#E2E8F0] bg-[#F8FBFF] px-4 py-3 text-xs leading-relaxed text-[#64748B]"
        >
          Login Google belum dikonfigurasi pada environment ini (isi{" "}
          <code className="rounded bg-white px-1 py-0.5 text-[#0F172A]">AUTH_GOOGLE_ID</code>{" "}
          dan{" "}
          <code className="rounded bg-white px-1 py-0.5 text-[#0F172A]">
            AUTH_GOOGLE_SECRET
          </code>{" "}
          untuk mengaktifkan).
        </div>
      )}

      <div className="mt-6 flex justify-center">
        <Button asChild variant="outline">
          <Link href="/katalog">Kembali Belanja</Link>
        </Button>
      </div>
    </div>
  );
}

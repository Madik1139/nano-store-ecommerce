"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MapPin, Plus, Star, Trash2 } from "lucide-react";
import {
  deleteAddressAction,
  saveAddressAction,
  setDefaultAddressAction,
} from "@/actions/account-actions";
import type { ShippingArea } from "@/lib/adapters/shipping/types";
import type { SavedAddressDTO } from "@/lib/repositories/address-repository";
import { ShippingAreaCombobox } from "@/components/storefront/ShippingAreaCombobox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface CustomerAddressBookProps {
  initialAddresses: SavedAddressDTO[];
  defaultRecipientName?: string;
}

export function CustomerAddressBook({
  initialAddresses,
  defaultRecipientName = "",
}: CustomerAddressBookProps) {
  const router = useRouter();
  const [addresses, setAddresses] = useState<SavedAddressDTO[]>(initialAddresses);
  const [showForm, setShowForm] = useState(false);
  const [label, setLabel] = useState("Rumah");
  const [recipientName, setRecipientName] = useState(defaultRecipientName);
  const [phone, setPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [subdistrictId, setSubdistrictId] = useState("");
  const [destinationLabel, setDestinationLabel] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [isDefault, setIsDefault] = useState(initialAddresses.length === 0);
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setLabel("Rumah");
    setRecipientName(defaultRecipientName);
    setPhone("");
    setAddressLine("");
    setSubdistrictId("");
    setDestinationLabel("");
    setPostalCode("");
    setIsDefault(addresses.length === 0);
    setError(null);
  }

  function handleSelectArea(area: ShippingArea) {
    setSubdistrictId(area.id);
    setDestinationLabel(area.label);
    if (area.postalCode) {
      setPostalCode(area.postalCode);
    }
  }

  async function handleSaveAddress(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!subdistrictId || !destinationLabel) {
      setError("Pilih kecamatan / kota tujuan terlebih dahulu.");
      return;
    }

    setIsSaving(true);
    try {
      const result = await saveAddressAction({
        label,
        recipientName,
        phone,
        addressLine,
        subdistrictId,
        destinationLabel,
        postalCode,
        isDefault,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setAddresses((prev) => {
        const updated = result.data.isDefault
          ? prev.map((addr) => ({ ...addr, isDefault: false }))
          : prev;
        return [result.data, ...updated.filter((a) => a.id !== result.data.id)];
      });
      setShowForm(false);
      resetForm();
      router.refresh();
    } catch {
      setError("Gagal menyimpan alamat. Silakan coba lagi.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(addressId: string) {
    setBusyId(addressId);
    setError(null);
    try {
      const result = await deleteAddressAction(addressId);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setAddresses((prev) => prev.filter((addr) => addr.id !== addressId));
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleSetDefault(addressId: string) {
    setBusyId(addressId);
    setError(null);
    try {
      const result = await setDefaultAddressAction(addressId);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setAddresses((prev) =>
        prev.map((addr) => ({ ...addr, isDefault: addr.id === addressId }))
      );
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-[#0F172A]">
            <MapPin className="h-4 w-4 text-[#0284C7]" strokeWidth={1.75} />
            <span>Buku Alamat</span>
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Alamat tersimpan akan terisi otomatis saat Anda melakukan Checkout.
          </p>
        </div>

        <Button
          type="button"
          variant={showForm ? "outline" : "secondary"}
          size="sm"
          onClick={() => {
            setShowForm((open) => !open);
            setError(null);
          }}
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          <span>{showForm ? "Tutup Form" : "Tambah Alamat"}</span>
        </Button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-[#FEE2E2] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#B91C1C]"
        >
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSaveAddress}
          className="mt-4 space-y-4 rounded-xl border border-[#E2E8F0] bg-[#F8FBFF] p-4 sm:p-5"
        >
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="addr-label" className="block text-xs font-medium text-[#0F172A]">
                Label Alamat
              </label>
              <Input
                id="addr-label"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Rumah / Kantor"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="addr-recipient" className="block text-xs font-medium text-[#0F172A]">
                Nama Penerima
              </label>
              <Input
                id="addr-recipient"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Nama lengkap penerima"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="addr-phone" className="block text-xs font-medium text-[#0F172A]">
                Nomor WhatsApp
              </label>
              <Input
                id="addr-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="081234567890"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="addr-postal" className="block text-xs font-medium text-[#0F172A]">
                Kode Pos
              </label>
              <Input
                id="addr-postal"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="17510"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="addr-destination" className="block text-xs font-medium text-[#0F172A]">
                Kecamatan / Kota Tujuan
              </label>
              <ShippingAreaCombobox
                id="addr-destination"
                selectedId={subdistrictId}
                selectedLabel={destinationLabel}
                onSelect={handleSelectArea}
                onClear={() => {
                  setSubdistrictId("");
                  setDestinationLabel("");
                }}
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="addr-line" className="block text-xs font-medium text-[#0F172A]">
                Alamat Lengkap
              </label>
              <textarea
                id="addr-line"
                required
                rows={2}
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                placeholder="Nama jalan, blok, nomor rumah, RT/RW, patokan"
                className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus-visible:border-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/40"
              />
            </div>
          </div>

          <label className="flex min-h-[44px] items-center gap-2.5 text-xs text-[#0F172A] cursor-pointer">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="h-5 w-5 rounded border-[#CBD5E1] accent-[#0284C7]"
            />
            <span>Jadikan sebagai alamat pengiriman utama</span>
          </label>

          <div className="flex flex-wrap gap-2.5">
            <Button type="submit" variant="primary" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <span>Simpan Alamat</span>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
            >
              Batal
            </Button>
          </div>
        </form>
      )}

      {addresses.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FBFF] px-4 py-6 text-center text-sm text-[#64748B]">
          Belum ada alamat tersimpan. Tambahkan alamat agar Checkout berikutnya lebih cepat.
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {addresses.map((address) => (
            <div
              key={address.id}
              className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FBFF]/60 p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading text-sm font-semibold text-[#0F172A]">
                    {address.label}
                  </span>
                  {address.isDefault && <Badge variant="new">Alamat Utama</Badge>}
                </div>
                <p className="mt-1.5 text-sm font-medium text-[#0F172A]">
                  {address.recipientName}
                </p>
                <p className="text-xs tabular-nums text-[#64748B]">{address.phone}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                  {address.addressLine}
                </p>
                <p className="mt-1 text-xs font-medium text-[#0284C7]">
                  {address.destinationLabel}
                  {address.postalCode ? ` (${address.postalCode})` : ""}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-3">
                {!address.isDefault && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busyId === address.id}
                    onClick={() => handleSetDefault(address.id)}
                  >
                    <Star className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Jadikan Utama</span>
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={busyId === address.id}
                  onClick={() => handleDelete(address.id)}
                  className="text-[#EF4444] hover:bg-[#FEE2E2]/60 hover:text-[#B91C1C]"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Hapus</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

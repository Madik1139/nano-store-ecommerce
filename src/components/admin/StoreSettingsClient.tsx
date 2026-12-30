"use client";

import { useState } from "react";
import { Building2, Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import {
  deleteBankAccountAction,
  updateStoreSettingsAction,
  upsertBankAccountAction,
} from "@/actions/admin-content-actions";
import { AVAILABLE_COURIER_OPTIONS } from "@/lib/constants";
import type { AdminBankAccountDTO } from "@/lib/repositories/admin-content-repository";
import type { FullStoreSettings } from "@/lib/repositories/store-settings-repository";
import { ShippingAreaCombobox } from "@/components/storefront/ShippingAreaCombobox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface StoreSettingsClientProps {
  initialSettings: FullStoreSettings;
  initialBankAccounts: AdminBankAccountDTO[];
}

export function StoreSettingsClient({
  initialSettings,
  initialBankAccounts,
}: StoreSettingsClientProps) {
  const [settings, setSettings] = useState<FullStoreSettings>(initialSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const [banks, setBanks] = useState<AdminBankAccountDTO[]>(initialBankAccounts);
  const [editingBankId, setEditingBankId] = useState<string | undefined>(undefined);
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountHolder, setAccountHolder] = useState("");
  const [bankSortOrder, setBankSortOrder] = useState("1");
  const [bankActive, setBankActive] = useState(true);
  const [savingBank, setSavingBank] = useState(false);
  const [bankFeedback, setBankFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  function toggleCourier(code: string) {
    setSettings((prev) => {
      const exists = prev.activeCouriers.includes(code);
      return {
        ...prev,
        activeCouriers: exists
          ? prev.activeCouriers.filter((item) => item !== code)
          : [...prev.activeCouriers, code],
      };
    });
  }

  async function handleSaveSettings(event: React.FormEvent) {
    event.preventDefault();
    setSavingSettings(true);
    setSettingsFeedback(null);

    const result = await updateStoreSettingsAction({
      ...settings,
      telegramChatId: settings.telegramChatId ?? null,
      notificationEmail: settings.notificationEmail ?? null,
    });
    setSavingSettings(false);

    if (!result.ok) {
      setSettingsFeedback({ type: "error", text: result.error });
      return;
    }

    setSettings(result.data);
    setSettingsFeedback({
      type: "ok",
      text: "Pengaturan toko berhasil disimpan dan langsung aktif di storefront.",
    });
  }

  function resetBankForm() {
    setEditingBankId(undefined);
    setBankName("");
    setAccountNumber("");
    setAccountHolder("");
    setBankSortOrder(String(banks.length + 1));
    setBankActive(true);
  }

  function startEditBank(bank: AdminBankAccountDTO) {
    setEditingBankId(bank.id);
    setBankName(bank.bankName);
    setAccountNumber(bank.accountNumber);
    setAccountHolder(bank.accountHolder);
    setBankSortOrder(String(bank.sortOrder));
    setBankActive(bank.isActive);
    setBankFeedback(null);
  }

  async function handleSaveBank(event: React.FormEvent) {
    event.preventDefault();
    setSavingBank(true);
    setBankFeedback(null);

    const result = await upsertBankAccountAction({
      id: editingBankId,
      bankName,
      accountNumber,
      accountHolder,
      sortOrder: Number.parseInt(bankSortOrder, 10) || 0,
      isActive: bankActive,
    });
    setSavingBank(false);

    if (!result.ok) {
      setBankFeedback({ type: "error", text: result.error });
      return;
    }

    setBanks((prev) =>
      editingBankId
        ? prev.map((b) => (b.id === result.data.id ? result.data : b))
        : [...prev, result.data].sort((a, b) => a.sortOrder - b.sortOrder)
    );
    resetBankForm();
    setBankFeedback({ type: "ok", text: "Rekening bank berhasil disimpan." });
  }

  async function handleDeleteBank(bank: AdminBankAccountDTO) {
    setBankFeedback(null);
    const result = await deleteBankAccountAction({ id: bank.id });
    if (!result.ok) {
      setBankFeedback({ type: "error", text: result.error });
      return;
    }
    setBanks((prev) => prev.filter((item) => item.id !== bank.id));
    if (editingBankId === bank.id) resetBankForm();
    setBankFeedback({ type: "ok", text: `Rekening ${bank.bankName} dihapus.` });
  }

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#0F172A]">
          Pengaturan Toko
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Konfigurasi info toko, nomor WhatsApp resmi, origin ongkir, metode pembayaran,
          rekening transfer manual, dan notifikasi admin.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Store Info */}
        <section className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
          <h2 className="font-heading text-base font-semibold text-[#0F172A]">
            Informasi Toko &amp; Kebijakan
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="st-name" className="text-xs font-medium text-[#475569]">
                Nama Toko
              </label>
              <Input
                id="st-name"
                value={settings.storeName}
                onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="st-wa" className="text-xs font-medium text-[#475569]">
                Nomor WhatsApp Resmi Admin
              </label>
              <Input
                id="st-wa"
                value={settings.whatsappNumber}
                onChange={(e) =>
                  setSettings({ ...settings, whatsappNumber: e.target.value })
                }
                placeholder="085232005698"
                className="tabular-nums"
                required
              />
              <p className="text-[11px] text-[#64748B]">
                Otomatis dinormalisasi ke format 62... (misal 085232005698 → 6285232005698).
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="st-shopee" className="text-xs font-medium text-[#475569]">
                URL Toko Shopee
              </label>
              <Input
                id="st-shopee"
                type="url"
                value={settings.shopeeUrl}
                onChange={(e) => setSettings({ ...settings, shopeeUrl: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="st-tiktok" className="text-xs font-medium text-[#475569]">
                URL TikTok Resmi
              </label>
              <Input
                id="st-tiktok"
                type="url"
                value={settings.tiktokUrl}
                onChange={(e) => setSettings({ ...settings, tiktokUrl: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="st-announcement" className="text-xs font-medium text-[#475569]">
              Teks Announcement Bar
            </label>
            <Input
              id="st-announcement"
              value={settings.announcementText}
              onChange={(e) =>
                setSettings({ ...settings, announcementText: e.target.value })
              }
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="st-return" className="text-xs font-medium text-[#475569]">
              Kebijakan Retur &amp; Tukar Ukuran
            </label>
            <textarea
              id="st-return"
              rows={3}
              value={settings.returnPolicyText}
              onChange={(e) =>
                setSettings({ ...settings, returnPolicyText: e.target.value })
              }
              className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/40"
              required
            />
          </div>
        </section>

        {/* Shipping Settings */}
        <section className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
          <h2 className="font-heading text-base font-semibold text-[#0F172A]">
            Pengiriman (RajaOngkir V2)
          </h2>

          <div className="space-y-1.5">
            <label htmlFor="st-origin-search" className="text-xs font-medium text-[#475569]">
              Cari Kecamatan Asal Pengiriman (Opsional, via API RajaOngkir)
            </label>
            <ShippingAreaCombobox
              id="st-origin-search"
              selectedId={settings.originSubdistrictId}
              selectedLabel={settings.originLabel}
              onSelect={(area) =>
                setSettings({
                  ...settings,
                  originSubdistrictId: area.id,
                  originLabel: area.label,
                })
              }
              onClear={() =>
                setSettings({
                  ...settings,
                  originSubdistrictId: "",
                  originLabel: "",
                })
              }
              placeholder="Cari Tambun Selatan / Bekasi Utara..."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="st-origin-id" className="text-xs font-medium text-[#475569]">
                Origin Subdistrict ID
              </label>
              <Input
                id="st-origin-id"
                value={settings.originSubdistrictId}
                onChange={(e) =>
                  setSettings({ ...settings, originSubdistrictId: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="st-origin-label" className="text-xs font-medium text-[#475569]">
                Label Asal Pengiriman
              </label>
              <Input
                id="st-origin-label"
                value={settings.originLabel}
                onChange={(e) =>
                  setSettings({ ...settings, originLabel: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-[#475569]">Kurir Aktif</p>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_COURIER_OPTIONS.map((courier) => {
                const checked = settings.activeCouriers.includes(courier.code);
                return (
                  <label
                    key={courier.code}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-sm font-medium cursor-pointer transition-colors ${
                      checked
                        ? "border-[#0284C7] bg-[#E0F2FE] text-[#0284C7]"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#0284C7]/50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCourier(courier.code)}
                      className="h-4 w-4 accent-[#0284C7]"
                    />
                    <span>{courier.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </section>

        {/* Payment Toggles */}
        <section className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
          <h2 className="font-heading text-base font-semibold text-[#0F172A]">
            Metode Pembayaran &amp; Batas Waktu
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="flex min-h-[56px] items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FBFF] p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.manualTransferEnabled}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    manualTransferEnabled: e.target.checked,
                  })
                }
                className="mt-0.5 h-5 w-5 accent-[#0284C7]"
              />
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">
                  Transfer Bank Manual
                </p>
                <p className="text-xs text-[#64748B]">
                  Pelanggan upload bukti transfer &amp; diverifikasi oleh admin.
                </p>
              </div>
            </label>

            <label className="flex min-h-[56px] items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FBFF] p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.midtransEnabled}
                onChange={(e) =>
                  setSettings({ ...settings, midtransEnabled: e.target.checked })
                }
                className="mt-0.5 h-5 w-5 accent-[#0284C7]"
              />
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">
                  Midtrans Payment Gateway
                </p>
                <p className="text-xs text-[#64748B]">
                  Pastikan env MIDTRANS_SERVER_KEY &amp; CLIENT_KEY sudah terpasang.
                </p>
              </div>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label htmlFor="st-midtrans-mode" className="text-xs font-medium text-[#475569]">
                Mode Midtrans
              </label>
              <select
                id="st-midtrans-mode"
                value={settings.midtransMode}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    midtransMode:
                      e.target.value === "PRODUCTION" ? "PRODUCTION" : "SANDBOX",
                  })
                }
                className="min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A]"
              >
                <option value="SANDBOX">SANDBOX (Uji Coba)</option>
                <option value="PRODUCTION">PRODUCTION (Live)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="st-expiry" className="text-xs font-medium text-[#475569]">
                Batas Waktu Bayar (Jam)
              </label>
              <Input
                id="st-expiry"
                type="number"
                min={1}
                max={72}
                value={settings.paymentExpiryHours}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    paymentExpiryHours: Number.parseInt(e.target.value, 10) || 6,
                  })
                }
                className="tabular-nums"
              />
            </div>

            <div className="flex items-end">
              <label className="flex min-h-[44px] w-full items-center gap-2 rounded-xl border border-[#E2E8F0] px-3 text-sm text-[#0F172A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.uniqueCodeEnabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      uniqueCodeEnabled: e.target.checked,
                    })
                  }
                  className="h-5 w-5 accent-[#0284C7]"
                />
                <span>Kode unik 3 digit</span>
              </label>
            </div>
          </div>
        </section>

        {/* Admin Notifications */}
        <section className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
          <h2 className="font-heading text-base font-semibold text-[#0F172A]">
            Notifikasi Order Baru &amp; Bukti Transfer
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="st-email" className="text-xs font-medium text-[#475569]">
                Email Admin (Resend)
              </label>
              <Input
                id="st-email"
                type="email"
                value={settings.notificationEmail ?? ""}
                onChange={(e) =>
                  setSettings({ ...settings, notificationEmail: e.target.value })
                }
                placeholder="admin@nanostore.id"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="st-telegram" className="text-xs font-medium text-[#475569]">
                Telegram Chat ID Admin
              </label>
              <Input
                id="st-telegram"
                value={settings.telegramChatId ?? ""}
                onChange={(e) =>
                  setSettings({ ...settings, telegramChatId: e.target.value })
                }
                placeholder="Contoh: 123456789"
                className="tabular-nums"
              />
            </div>
          </div>
        </section>

        {settingsFeedback && (
          <p
            role={settingsFeedback.type === "error" ? "alert" : "status"}
            className={
              settingsFeedback.type === "error"
                ? "rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#B91C1C]"
                : "rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-sm font-medium text-[#047857]"
            }
          >
            {settingsFeedback.text}
          </p>
        )}

        <Button type="submit" variant="primary" disabled={savingSettings}>
          {savingSettings ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" strokeWidth={1.75} />
          )}
          <span>{savingSettings ? "Menyimpan..." : "Simpan Pengaturan Toko"}</span>
        </Button>
      </form>

      {/* Bank Accounts CRUD */}
      <section className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-[#0284C7]" strokeWidth={1.75} />
          <h2 className="font-heading text-base font-semibold text-[#0F172A]">
            Rekening Bank Transfer Manual
          </h2>
        </div>

        <form
          onSubmit={handleSaveBank}
          className="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FBFF] p-4 md:grid-cols-12"
        >
          <div className="md:col-span-2">
            <Input
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="Bank (BCA)"
              aria-label="Nama bank"
              required
            />
          </div>
          <div className="md:col-span-3">
            <Input
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="Nomor rekening"
              aria-label="Nomor rekening"
              className="tabular-nums"
              required
            />
          </div>
          <div className="md:col-span-3">
            <Input
              value={accountHolder}
              onChange={(e) => setAccountHolder(e.target.value)}
              placeholder="Atas nama pemilik"
              aria-label="Nama pemilik rekening"
              required
            />
          </div>
          <div className="md:col-span-1">
            <Input
              type="number"
              min={0}
              value={bankSortOrder}
              onChange={(e) => setBankSortOrder(e.target.value)}
              aria-label="Urutan rekening"
              className="tabular-nums"
            />
          </div>
          <div className="flex items-center gap-2 md:col-span-3">
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={bankActive}
                onChange={(e) => setBankActive(e.target.checked)}
                className="h-4 w-4 accent-[#0284C7]"
              />
              <span>Aktif</span>
            </label>
            <Button type="submit" variant="primary" size="sm" disabled={savingBank}>
              {savingBank ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" strokeWidth={1.75} />
              )}
              <span>{editingBankId ? "Simpan" : "Tambah"}</span>
            </Button>
            {editingBankId && (
              <Button type="button" variant="ghost" size="sm" onClick={resetBankForm}>
                Batal
              </Button>
            )}
          </div>
        </form>

        {bankFeedback && (
          <p
            role={bankFeedback.type === "error" ? "alert" : "status"}
            className={
              bankFeedback.type === "error"
                ? "rounded-xl bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]"
                : "rounded-xl bg-[#ECFDF5] px-3 py-2 text-xs font-medium text-[#047857]"
            }
          >
            {bankFeedback.text}
          </p>
        )}

        <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0]">
          {banks.map((bank) => (
            <div
              key={bank.id}
              className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-heading text-sm font-semibold text-[#0F172A]">
                    {bank.bankName}
                  </p>
                  <Badge variant={bank.isActive ? "success" : "neutral"}>
                    {bank.isActive ? "Aktif" : "Nonaktif"}
                  </Badge>
                </div>
                <p className="text-xs tabular-nums text-[#64748B]">
                  {bank.accountNumber} · a.n. {bank.accountHolder}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => startEditBank(bank)}
                >
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Edit</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Hapus rekening ${bank.bankName}`}
                  onClick={() => void handleDeleteBank(bank)}
                  className="text-[#B91C1C] hover:bg-[#FEE2E2]/70"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

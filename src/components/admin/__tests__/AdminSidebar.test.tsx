import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/pesanan",
}));

vi.mock("@/actions/auth-actions", () => ({
  signOutToAdminLoginAction: vi.fn(),
}));

import { AdminSidebar } from "@/components/admin/AdminSidebar";

describe("AdminSidebar", () => {
  it("renders all 6 admin navigation links and marks active route", () => {
    render(<AdminSidebar adminName="Admin NANO" adminEmail="admin@nanostore.id" />);

    const expectedLabels = [
      "Ringkasan",
      "Pesanan",
      "Produk",
      "Kategori",
      "Banner",
      "Pengaturan",
    ];
    for (const label of expectedLabels) {
      expect(screen.getAllByRole("link", { name: label })[0]).toBeInTheDocument();
    }

    const activeLinks = screen.getAllByRole("link", { name: "Pesanan" });
    expect(activeLinks[0]).toHaveAttribute("aria-current", "page");
    expect(
      screen.getByRole("button", { name: "Buka menu navigasi admin" })
    ).toBeInTheDocument();
  });
});

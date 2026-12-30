import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const updateVariantStockAction = vi.hoisted(() => vi.fn());

vi.mock("@/actions/admin-inventory-actions", () => ({
  updateVariantStockAction,
}));

import { StockQuickEdit } from "@/components/admin/StockQuickEdit";

describe("StockQuickEdit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows Menipis badge when stock <= 3 and updates via + button", async () => {
    const user = userEvent.setup();
    updateVariantStockAction.mockResolvedValueOnce({
      ok: true,
      data: { id: "v1", stock: 4 },
    });
    const onUpdated = vi.fn();

    render(
      <StockQuickEdit
        variantId="v1"
        initialStock={3}
        variantLabel="Sky Blue M"
        onUpdated={onUpdated}
      />
    );

    expect(screen.getByText("Menipis")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tambah stok Sky Blue M" }));

    expect(updateVariantStockAction).toHaveBeenCalledWith({ variantId: "v1", stock: 4 });
    expect(await screen.findByText("Tersimpan")).toBeInTheDocument();
    expect(screen.queryByText("Menipis")).not.toBeInTheDocument();
    expect(onUpdated).toHaveBeenCalledWith("v1", 4);
  });

  it("disables decrement button and shows Habis badge when stock is 0", () => {
    render(<StockQuickEdit variantId="v2" initialStock={0} variantLabel="Pink S" />);
    expect(screen.getByText("Habis")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kurangi stok Pink S" })).toBeDisabled();
  });

  it("rolls back stock value when server action returns error", async () => {
    const user = userEvent.setup();
    updateVariantStockAction.mockResolvedValueOnce({
      ok: false,
      error: "Gagal menyimpan stok.",
    });

    render(<StockQuickEdit variantId="v3" initialStock={2} variantLabel="Lilac L" />);
    await user.click(screen.getByRole("button", { name: "Tambah stok Lilac L" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Gagal menyimpan stok.");
    expect(screen.getByRole("spinbutton", { name: "Jumlah stok Lilac L" })).toHaveValue(2);
  });
});

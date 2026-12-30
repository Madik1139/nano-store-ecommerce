import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from "@/lib/repositories/mock-data";

const SAMPLE_PRODUCT = MOCK_PRODUCTS[0]!;

vi.mock("@/actions/admin-inventory-actions", () => ({
  updateVariantStockAction: vi.fn(async () => ({
    ok: true,
    data: { ...SAMPLE_PRODUCT.variants[0]!, stock: 9 },
  })),
  toggleProductActiveAction: vi.fn(),
  deleteProductAction: vi.fn(),
  upsertSizeChartTemplateAction: vi.fn(),
  deleteSizeChartTemplateAction: vi.fn(),
}));

import { AdminProductsClient } from "@/components/admin/AdminProductsClient";

describe("AdminProductsClient", () => {
  it("expands Quick Stock panel and switches to Size Chart Templates tab", async () => {
    const user = userEvent.setup();
    render(
      <AdminProductsClient
        initialProducts={[SAMPLE_PRODUCT]}
        categories={MOCK_CATEGORIES.map((c) => ({ ...c, productCount: 1 }))}
        sizeChartTemplates={[
          {
            id: "tpl-1",
            name: "Template Dress Anak",
            audience: "KIDS_GIRL",
            headers: ["Ukuran", "LD"],
            rows: [["S", "68"]],
          },
        ]}
      />
    );

    expect(screen.getByText(SAMPLE_PRODUCT.name)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Quick Stock/i }));
    expect(screen.getByText(/NS-CLR-SKY-S/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Template Size Chart/i }));
    expect(screen.getByText("Template Dress Anak")).toBeInTheDocument();
  });
});

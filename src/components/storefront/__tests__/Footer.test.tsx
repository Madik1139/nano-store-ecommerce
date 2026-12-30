import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Footer } from "@/components/storefront/Footer";
import { MOCK_CATEGORIES, MOCK_STORE_CONFIG } from "@/lib/repositories/mock-data";

describe("Footer", () => {
  it("renders store links, WhatsApp CTA, and subtle Admin link", () => {
    render(
      <Footer storeConfig={MOCK_STORE_CONFIG} categories={MOCK_CATEGORIES} />
    );

    expect(screen.getByText(MOCK_STORE_CONFIG.storeName)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Track Order \/ Lacak Pesanan/i })
    ).toHaveAttribute("href", "/lacak");
    expect(screen.getByRole("link", { name: "Admin" })).toHaveAttribute(
      "href",
      "/admin"
    );
  });
});

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/actions/auth-actions", () => ({
  loginAdminAction: vi.fn().mockResolvedValue({}),
}));

import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

describe("AdminLoginForm", () => {
  it("renders email, password inputs, callbackUrl, and submit button", () => {
    render(<AdminLoginForm callbackUrl="/admin/produk" />);

    expect(screen.getByLabelText(/Email Admin/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Masuk ke Panel Admin/i })
    ).toBeInTheDocument();
    expect(document.querySelector('input[name="callbackUrl"]')).toHaveValue(
      "/admin/produk"
    );
  });
});

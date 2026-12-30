import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/actions/auth-actions", () => ({
  loginCustomerGoogleAction: vi.fn(),
  signOutToHomeAction: vi.fn(),
}));

import { AccountAuthCard } from "@/components/storefront/AccountAuthCard";

describe("AccountAuthCard", () => {
  it("shows Google sign-in CTA when configured and guest user visits", () => {
    render(<AccountAuthCard googleEnabled={true} user={null} />);

    expect(
      screen.getByRole("button", { name: /Masuk dengan Google/i })
    ).toBeInTheDocument();
  });

  it("shows configuration notice when Google OAuth env vars are not set", () => {
    render(<AccountAuthCard googleEnabled={false} user={null} />);

    expect(screen.queryByRole("button", { name: /Masuk dengan Google/i })).toBeNull();
    expect(screen.getByText(/AUTH_GOOGLE_ID/i)).toBeInTheDocument();
  });

  it("shows member details and admin shortcut when signed in as ADMIN", () => {
    render(
      <AccountAuthCard
        googleEnabled={true}
        user={{ name: "Admin Nano", email: "admin@nanostore.id", role: "ADMIN" }}
      />
    );

    expect(screen.getByText(/Halo, Admin Nano/i)).toBeInTheDocument();
    expect(screen.getByText("admin@nanostore.id")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Buka Panel Admin/i })).toHaveAttribute(
      "href",
      "/admin"
    );
    expect(screen.getByRole("button", { name: /Keluar/i })).toBeInTheDocument();
  });
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AUDIENCES } from "@/lib/constants";
import { AudienceSwitcher } from "@/components/storefront/AudienceSwitcher";

describe("AudienceSwitcher", () => {
  it("renders nothing when showAdultTab is false", () => {
    const { container } = render(
      <AudienceSwitcher showAdultTab={false} activeAudience={AUDIENCES.KIDS_GIRL} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders kids and adult tabs when showAdultTab is true and calls onChange", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <AudienceSwitcher
        showAdultTab={true}
        activeAudience={AUDIENCES.KIDS_GIRL}
        onChange={onChange}
      />
    );

    const adultTab = screen.getByRole("tab", { name: "Dewasa" });
    await user.click(adultTab);
    expect(onChange).toHaveBeenCalledWith(AUDIENCES.WOMEN_ADULT);
  });
});

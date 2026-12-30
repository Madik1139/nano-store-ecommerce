import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ORDER_STATUSES, ORDER_STATUS_LABELS } from "@/lib/constants";
import { OrderStatusBadge } from "@/components/ui/order-status-badge";

describe("OrderStatusBadge", () => {
  it("renders Indonesian labels for every order status", () => {
    for (const status of Object.values(ORDER_STATUSES)) {
      const { unmount } = render(<OrderStatusBadge status={status} />);
      expect(screen.getByText(ORDER_STATUS_LABELS[status])).toBeInTheDocument();
      unmount();
    }
  });
});

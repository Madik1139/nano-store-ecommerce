import { createHash } from "crypto";
import { describe, expect, it, vi } from "vitest";
import { ManualTransferAdapter } from "@/lib/adapters/payment/manual";
import {
  classifyMidtransTransactionStatus,
  MidtransAdapter,
  verifyMidtransSignature,
} from "@/lib/adapters/payment/midtrans";
import { ExternalProviderError, InvalidSignatureError } from "@/lib/errors";

describe("ManualTransferAdapter", () => {
  it("builds payment instructions with active bank accounts and pre-filled WhatsApp URL", async () => {
    const adapter = new ManualTransferAdapter();
    const result = await adapter.createPayment({
      orderId: "ord-1",
      orderNumber: "NS-20261230-001",
      customerName: "Ibu Rina",
      customerPhone: "628123456789",
      subtotal: 145000,
      shippingCost: 12000,
      uniqueCode: 234,
      totalAmount: 157234,
      items: [{ id: "var-1", name: "Dress Aira", price: 145000, quantity: 1 }],
      bankAccounts: [
        { bankName: "BCA", accountNumber: "1234567890", accountHolder: "NANO STORE" },
      ],
      storeName: "NANO STORE",
      whatsappNumber: "081299998888",
    });

    expect(result.provider).toBe("MANUAL");
    expect(result.uniqueCode).toBe(234);
    expect(result.instructions?.bankAccounts).toHaveLength(1);
    expect(result.instructions?.whatsappConfirmUrl).toContain("https://wa.me/6281299998888");
    expect(decodeURIComponent(result.instructions?.whatsappConfirmUrl ?? "")).toContain(
      "NS-20261230-001"
    );
  });
});

describe("MidtransAdapter", () => {
  const serverKey = "SB-Mid-server-TESTKEY123";

  function sign(orderId: string, statusCode: string, grossAmount: string) {
    return createHash("sha512")
      .update(`${orderId}${statusCode}${grossAmount}${serverKey}`, "utf8")
      .digest("hex");
  }

  it("verifies SHA-512 signatures using timing-safe comparison", () => {
    const sig = sign("NS-20261230-001", "200", "157000.00");

    expect(
      verifyMidtransSignature({
        orderId: "NS-20261230-001",
        statusCode: "200",
        grossAmount: "157000.00",
        signatureKey: sig,
        serverKey,
      })
    ).toBe(true);

    expect(
      verifyMidtransSignature({
        orderId: "NS-20261230-001",
        statusCode: "200",
        grossAmount: "157000.00",
        signatureKey: sig.slice(0, -1) + (sig.endsWith("a") ? "b" : "a"),
        serverKey,
      })
    ).toBe(false);

    expect(
      verifyMidtransSignature({
        orderId: "NS-20261230-001",
        statusCode: "200",
        grossAmount: "157000.00",
        signatureKey: "short",
        serverKey,
      })
    ).toBe(false);
  });

  it("classifies Midtrans transaction statuses accurately", () => {
    expect(classifyMidtransTransactionStatus("settlement")).toBe("MARK_PAID");
    expect(classifyMidtransTransactionStatus("capture", "accept")).toBe("MARK_PAID");
    expect(classifyMidtransTransactionStatus("capture", "deny")).toBe("EXPIRE_AND_RESTORE");
    expect(classifyMidtransTransactionStatus("expire")).toBe("EXPIRE_AND_RESTORE");
    expect(classifyMidtransTransactionStatus("cancel")).toBe("EXPIRE_AND_RESTORE");
    expect(classifyMidtransTransactionStatus("pending")).toBe("IGNORE");
  });

  it("creates Snap transaction with Basic Auth and parses valid webhook", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          token: "snap-token-abc",
          redirect_url: "https://app.sandbox.midtrans.com/snap/v2/vtweb/snap-token-abc",
        }),
        { status: 201 }
      )
    );

    const adapter = new MidtransAdapter({
      mode: "SANDBOX",
      serverKey,
      fetchImpl: fetchMock,
    });

    const created = await adapter.createPayment({
      orderId: "ord-1",
      orderNumber: "NS-20261230-001",
      customerName: "Ibu Rina",
      customerPhone: "628123456789",
      subtotal: 145000,
      shippingCost: 12000,
      uniqueCode: 0,
      totalAmount: 157000,
      items: [{ id: "var-1", name: "Dress Aira", price: 145000, quantity: 1 }],
    });

    expect(created.snapToken).toBe("snap-token-abc");
    expect(fetchMock).toHaveBeenCalledWith(
      "https://app.sandbox.midtrans.com/snap/v1/transactions",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: `Basic ${Buffer.from(`${serverKey}:`, "utf8").toString("base64")}`,
        }),
      })
    );

    const validWebhook = JSON.stringify({
      order_id: "NS-20261230-001",
      status_code: "200",
      gross_amount: "157000.00",
      transaction_status: "settlement",
      payment_type: "qris",
      transaction_id: "tx-123",
      signature_key: sign("NS-20261230-001", "200", "157000.00"),
    });

    const event = await adapter.parseAndVerifyWebhook(validWebhook);
    expect(event.orderNumber).toBe("NS-20261230-001");
    expect(event.action).toBe("MARK_PAID");

    const invalidWebhook = JSON.stringify({
      order_id: "NS-20261230-001",
      status_code: "200",
      gross_amount: "157000.00",
      transaction_status: "settlement",
      signature_key: "invalid-signature",
    });

    await expect(adapter.parseAndVerifyWebhook(invalidWebhook)).rejects.toThrow(
      InvalidSignatureError
    );

    const unconfigured = new MidtransAdapter({ serverKey: "" });
    await expect(unconfigured.parseAndVerifyWebhook(validWebhook)).rejects.toThrow(
      ExternalProviderError
    );
  });
});

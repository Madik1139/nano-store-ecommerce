export type AdminNotificationEvent = "ORDER_CREATED" | "PAYMENT_PROOF_UPLOADED";

export interface AdminNotificationPayload {
  event: AdminNotificationEvent;
  storeName: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  totalAmount: number;
  itemCount?: number;
  courierLabel?: string;
  proofImageUrl?: string;
  notificationEmail?: string | null;
  telegramChatId?: string | null;
}

export interface NotificationDispatchResult {
  emailSent: boolean;
  telegramSent: boolean;
}

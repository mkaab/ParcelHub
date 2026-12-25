export type OrderType = "pickup" | "buy" | "both";
export type Destination = "UK" | "US" | "CA" | "IE" | "AU";
export type Currency = "GBP" | "USD" | "CAD" | "EUR" | "AUD";
export type CarrierTier = "pakpost_ems" | "leopards_ddp" | "dhl_express";

export type OrderStatus =
  | "submitted"
  | "quoted"
  | "paid"
  | "bought_or_collected"
  | "at_hub"
  | "approved"
  | "shipped"
  | "delivered";

export const ORDER_STATUS_FLOW: { key: OrderStatus; label: string; customerDesc: string }[] = [
  { key: "submitted", label: "Story received", customerDesc: "We are reading your story and preparing your quote within 12 hours." },
  { key: "quoted", label: "Quoted", customerDesc: "Your summary and quote are ready to confirm and pay (valid for 48 hours)." },
  { key: "paid", label: "Paid", customerDesc: "Payment confirmed. Our team is getting started." },
  { key: "bought_or_collected", label: "Bought or collected", customerDesc: "Items have been purchased or picked up." },
  { key: "at_hub", label: "At hub", customerDesc: "Checked, weighed, and photographed. Waiting for your photo approval." },
  { key: "approved", label: "Approved", customerDesc: "Photos approved. Packing your shipment." },
  { key: "shipped", label: "Shipped", customerDesc: "Parcel is on its way internationally." },
  { key: "delivered", label: "Delivered", customerDesc: "Delivered to the destination address." },
];

export interface Attachment {
  url: string;
  name: string;
  kind: "voice" | "photo";
}

export interface HubPhoto {
  url: string;
  caption: string;
  uploadedAt: string;
}

export interface OrderMessage {
  id: number;
  order_id: number;
  sender: "customer" | "operator";
  body: string;
  created_at: string;
}

export interface OrderRecord {
  id: number;
  tracking_id: string;
  private_token: string;
  order_type: OrderType;
  destination: Destination;
  currency: Currency;
  story: string;
  links: string[];
  attachments: Attachment[];
  customer_name: string;
  customer_whatsapp: string;
  customer_email: string;
  pickup_address: string;
  pickup_contact_name: string;
  pickup_contact_phone: string;
  pickup_slot: string;
  needed_by: string;
  is_gift: boolean;
  gift_recipient_name: string;
  gift_note: string;
  restricted_flags: string[];
  status: OrderStatus;
  quote_summary: string;
  item_total: number;
  domestic_delivery: number;
  service_fee: number;
  shipping_fee: number;
  duties_estimate: number;
  card_fx_fee: number;
  quote_total: number;
  estimated_weight_kg: number;
  actual_weight_kg: number | null;
  volumetric_weight_kg: number | null;
  quote_valid_until: string | null;
  courier_name: string;
  courier_tracking: string;
  operator_cost_total: number;
  hub_photos: HubPhoto[];
  hub_notes: string;
  hub_sent_at: string | null;
  approved_at: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

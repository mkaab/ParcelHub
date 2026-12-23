import { NextResponse } from "next/server";
import { createOrder, listOrders } from "@/lib/db";
import { DESTINATION_CONFIG, detectRestrictedItems } from "@/lib/pricing";
import type { Attachment, Destination, OrderType } from "@/lib/types";

export async function GET() {
  try {
    const orders = listOrders();
    return NextResponse.json({ orders });
  } catch (err) {
    console.error("List orders error:", err);
    return NextResponse.json({ error: "Failed to load orders" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const story = String(body.story || "").trim();
    if (!story && (!Array.isArray(body.attachments) || body.attachments.length === 0)) {
      return NextResponse.json(
        { error: "Please write your story or record a voice note." },
        { status: 400 }
      );
    }

    const orderType: OrderType =
      body.order_type === "pickup" || body.order_type === "buy" || body.order_type === "both"
        ? body.order_type
        : "both";

    const destination: Destination =
      body.destination === "US" ||
      body.destination === "UK" ||
      body.destination === "CA" ||
      body.destination === "IE" ||
      body.destination === "AU"
        ? body.destination
        : "UK";

    const currency = DESTINATION_CONFIG[destination].currency;
    const links: string[] = Array.isArray(body.links)
      ? body.links.map((s: unknown) => String(s).trim()).filter(Boolean)
      : [];
    const attachments: Attachment[] = Array.isArray(body.attachments) ? body.attachments : [];

    const restricted_flags = detectRestrictedItems(
      `${story} ${String(body.gift_note || "")}`
    );

    const order = createOrder({
      order_type: orderType,
      destination,
      currency,
      story: story || "(Voice note / photo request)",
      links,
      attachments,
      customer_name: String(body.customer_name || "").trim(),
      customer_whatsapp: String(body.customer_whatsapp || "").trim(),
      customer_email: String(body.customer_email || "").trim(),
      pickup_address: String(body.pickup_address || "").trim(),
      pickup_contact_name: String(body.pickup_contact_name || "").trim(),
      pickup_contact_phone: String(body.pickup_contact_phone || "").trim(),
      pickup_slot: String(body.pickup_slot || "").trim(),
      needed_by: String(body.needed_by || "").trim(),
      is_gift: Boolean(body.is_gift),
      gift_recipient_name: String(body.gift_recipient_name || "").trim(),
      gift_note: String(body.gift_note || "").trim(),
      restricted_flags,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json({ error: "Failed to create request" }, { status: 500 });
  }
}

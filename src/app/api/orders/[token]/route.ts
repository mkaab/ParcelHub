import { NextResponse } from "next/server";
import {
  addOrderMessage,
  getOrderByToken,
  getOrderMessages,
  updateOrder,
} from "@/lib/db";

export async function GET(
  _req: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const order = getOrderByToken(token);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  const messages = getOrderMessages(order.id);
  return NextResponse.json({ order, messages });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const order = getOrderByToken(token);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const body = await req.json();
  const action = String(body.action || "");

  if (action === "message") {
    const text = String(body.body || "").trim();
    if (!text) {
      return NextResponse.json({ error: "Message cannot be empty" }, { status: 400 });
    }
    const message = addOrderMessage(order.id, "customer", text);
    return NextResponse.json({ message });
  }

  if (action === "pay") {
    if (order.status !== "quoted") {
      return NextResponse.json({ error: "Order is not awaiting payment" }, { status: 400 });
    }
    const updated = updateOrder(order.id, {
      status: "paid",
      paid_at: new Date().toISOString(),
    });
    addOrderMessage(
      order.id,
      "operator",
      `Payment received (${order.currency} ${order.quote_total.toFixed(2)}). Our Lahore team is now on it! Tracking ID: ${order.tracking_id}.`
    );
    return NextResponse.json({ order: updated });
  }

  if (action === "approve_photos") {
    if (order.status !== "at_hub") {
      return NextResponse.json({ error: "Order is not awaiting hub photo approval" }, { status: 400 });
    }
    const updated = updateOrder(order.id, {
      status: "approved",
      approved_at: new Date().toISOString(),
    });
    addOrderMessage(
      order.id,
      "customer",
      "Photos look great, approved to pack and ship!"
    );
    return NextResponse.json({ order: updated });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}

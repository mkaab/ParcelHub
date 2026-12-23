import { NextResponse } from "next/server";
import { getOrderByTrackingId } from "@/lib/db";

// Strict PRD privacy rule: status only (no names, addresses, or photos).
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = (searchParams.get("id") || "").trim();
  if (!id) {
    return NextResponse.json({ error: "Enter a tracking ID" }, { status: 400 });
  }

  const order = getOrderByTrackingId(id);
  if (!order) {
    return NextResponse.json(
      { error: "No parcel found with that tracking ID." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    tracking: {
      tracking_id: order.tracking_id,
      status: order.status,
      destination: order.destination,
      courier_name: order.courier_name || null,
      courier_tracking: order.courier_tracking || null,
      updated_at: order.updated_at,
    },
  });
}

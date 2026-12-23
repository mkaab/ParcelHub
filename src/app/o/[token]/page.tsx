"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Camera,
  Send,
  Copy,
  Check,
  AlertTriangle,
  Gift,
  MapPin,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { ORDER_STATUS_FLOW, type OrderMessage, type OrderRecord } from "@/lib/types";
import { formatMoney } from "@/lib/pricing";

export default function OrderPrivatePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [messages, setMessages] = useState<OrderMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reply, setReply] = useState("");
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function loadOrder() {
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(token)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order not found");
      setOrder(data.order);
      setMessages(data.messages || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load order");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!reply.trim()) return;
    setBusyAction("message");
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "message", body: reply }),
      });
      if (res.ok) {
        setReply("");
        await loadOrder();
      }
    } finally {
      setBusyAction(null);
    }
  }

  async function handlePay() {
    setBusyAction("pay");
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "pay" }),
      });
      if (res.ok) await loadOrder();
    } finally {
      setBusyAction(null);
    }
  }

  async function handleApprovePhotos() {
    setBusyAction("approve");
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "approve_photos" }),
      });
      if (res.ok) await loadOrder();
    } finally {
      setBusyAction(null);
    }
  }

  function copyTracking() {
    if (!order) return;
    navigator.clipboard.writeText(order.tracking_id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-[#526A70]">
        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#0F4C5C]" />
        Loading your story...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-[#0F4C5C]">Link not found</h1>
        <p className="text-sm text-[#526A70] mt-2">{error}</p>
        <Link
          href="/"
          className="inline-block mt-6 px-5 py-2.5 rounded-xl bg-[#FF5A36] text-white text-sm font-semibold"
        >
          Start a new story
        </Link>
      </div>
    );
  }

  const currentStep = ORDER_STATUS_FLOW.find((s) => s.key === order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header Banner */}
      <div className="bg-[#0F4C5C] text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-[#FFD8C2] font-semibold">
            Private Order Link · {order.destination} ({order.currency})
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold mt-1">
            {currentStep?.label || order.status}
          </h1>
          <p className="text-sm text-white/80 mt-1">{currentStep?.customerDesc}</p>
        </div>

        <div className="bg-white/10 rounded-2xl p-3.5 shrink-0">
          <div className="text-[11px] uppercase tracking-wider text-white/70">Public Tracking ID</div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="font-mono font-bold text-lg">{order.tracking_id}</span>
            <button
              type="button"
              onClick={copyTracking}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              title="Copy tracking ID"
            >
              {copied ? <Check className="w-4 h-4 text-[#FFD8C2]" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <Link
            href="/track"
            className="inline-flex items-center gap-1 text-xs text-[#FFD8C2] hover:underline mt-1"
          >
            Open status-only tracker <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Hub Photo Approval Card (when at_hub) */}
      {order.status === "at_hub" && (
        <div className="bg-[#FFF1E8] border-2 border-[#FF5A36] rounded-3xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-xl bg-[#FF5A36] text-white flex items-center justify-center">
                <Camera className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-[#0F4C5C]">
                  Your items are at our hub. Approve to ship
                </h2>
                <p className="text-xs text-[#526A70]">
                  If we don’t hear back within 48 hours, we will pack and ship automatically.
                </p>
              </div>
            </div>
          </div>

          {order.hub_notes && (
            <p className="text-sm bg-white rounded-2xl p-4 border border-[#0F4C5C]/10 text-[#132A30]">
              {order.hub_notes}
            </p>
          )}

          {(order.actual_weight_kg || order.volumetric_weight_kg) && (
            <div className="flex flex-wrap gap-3 text-xs font-medium text-[#0F4C5C]">
              <span className="px-3 py-1.5 rounded-xl bg-white border border-[#0F4C5C]/10">
                Quoted weight: {order.estimated_weight_kg} kg
              </span>
              {order.actual_weight_kg != null && (
                <span className="px-3 py-1.5 rounded-xl bg-white border border-[#0F4C5C]/10">
                  Actual weight: {order.actual_weight_kg} kg
                </span>
              )}
              {order.volumetric_weight_kg != null && (
                <span className="px-3 py-1.5 rounded-xl bg-white border border-[#0F4C5C]/10">
                  Volumetric weight: {order.volumetric_weight_kg} kg
                </span>
              )}
            </div>
          )}

          {order.hub_photos.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {order.hub_photos.map((p, idx) => (
                <a
                  key={idx}
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-2xl overflow-hidden bg-white border border-[#0F4C5C]/10"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt={p.caption || "Hub photo"} className="w-full h-36 object-cover" />
                  {p.caption && (
                    <div className="p-2 text-xs text-[#526A70] truncate">{p.caption}</div>
                  )}
                </a>
              ))}
            </div>
          ) : (
            <div className="text-xs text-[#526A70] italic">
              (Hub inspection summary confirmed. Operator can attach additional photos from the Admin Queue.)
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleApprovePhotos}
              disabled={busyAction === "approve"}
              className="px-6 py-3 rounded-2xl bg-[#FF5A36] hover:bg-[#E04422] text-white font-semibold text-sm inline-flex items-center gap-2 shadow-sm"
            >
              {busyAction === "approve" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              Approve &amp; ship parcel
            </button>
            <span className="text-xs text-[#526A70]">
              Spot an issue? Reply in the conversation below before approving.
            </span>
          </div>
        </div>
      )}

      {/* Quote & Checkout Card (shown once quoted) */}
      {order.quote_total > 0 && (
        <div className="bg-white rounded-3xl border border-[#0F4C5C]/12 shadow-sm p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#0F4C5C]/10">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#0F4C5C]">
                Summary &amp; itemized quote
              </h2>
              {order.status === "quoted" && order.quote_valid_until && (
                <div className="inline-flex items-center gap-1.5 text-xs text-[#526A70] mt-1">
                  <Clock className="w-3.5 h-3.5 text-[#FF5A36]" />
                  Valid for 48 hours (until {new Date(order.quote_valid_until).toLocaleString()})
                </div>
              )}
            </div>
            {order.paid_at && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" /> Paid upfront
              </span>
            )}
          </div>

          {order.quote_summary && (
            <p className="mt-4 text-sm text-[#132A30] bg-[#FFFBF8] rounded-2xl p-4 border border-[#0F4C5C]/10 leading-relaxed">
              {order.quote_summary}
            </p>
          )}

          <div className="mt-5 space-y-2 text-sm">
            {order.item_total > 0 && (
              <div className="flex justify-between">
                <span className="text-[#526A70]">Items (buying-agent pass-through at cost)</span>
                <span className="font-medium">{formatMoney(order.item_total, order.currency)}</span>
              </div>
            )}
            {order.domestic_delivery > 0 && (
              <div className="flex justify-between">
                <span className="text-[#526A70]">Domestic Pakistan delivery</span>
                <span className="font-medium">{formatMoney(order.domestic_delivery, order.currency)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#526A70]">
                {order.order_type === "pickup" ? "Doorstep pickup fee" : "ParcelHub service fee"}
              </span>
              <span className="font-medium">{formatMoney(order.service_fee, order.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#526A70]">
                International shipping (est. {order.estimated_weight_kg} kg{order.courier_name ? ` · ${order.courier_name}` : ""})
              </span>
              <span className="font-medium">{formatMoney(order.shipping_fee, order.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#526A70]">
                Estimated duties &amp; taxes {order.destination === "US" ? "(DDP included)" : ""}
              </span>
              <span className="font-medium">{formatMoney(order.duties_estimate, order.currency)}</span>
            </div>
            {order.card_fx_fee > 0 && (
              <div className="flex justify-between">
                <span className="text-[#526A70]">Card &amp; FX processing</span>
                <span className="font-medium">{formatMoney(order.card_fx_fee, order.currency)}</span>
              </div>
            )}
            <div className="border-t border-[#0F4C5C]/15 pt-3 mt-2 flex justify-between items-baseline">
              <span className="font-semibold text-[#0F4C5C]">Total upfront payment</span>
              <span className="text-2xl font-bold text-[#0F4C5C]">
                {formatMoney(order.quote_total, order.currency)}
              </span>
            </div>
          </div>

          {order.status === "quoted" && (
            <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#0F4C5C]/10">
              <p className="text-xs text-[#526A70]">
                Card checkout powered by Stripe (UK Ltd). Out-of-stock items are refunded automatically.
              </p>
              <button
                type="button"
                onClick={handlePay}
                disabled={busyAction === "pay"}
                className="px-6 py-3.5 rounded-2xl bg-[#FF5A36] hover:bg-[#E04422] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-md shrink-0"
              >
                {busyAction === "pay" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CreditCard className="w-4 h-4" />
                )}
                Confirm &amp; pay {formatMoney(order.quote_total, order.currency)}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Original Story & Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-[#0F4C5C]/12 p-6 space-y-4">
          <h3 className="font-semibold text-[#0F4C5C]">Your story</h3>
          <p className="text-sm text-[#132A30] whitespace-pre-wrap leading-relaxed">{order.story}</p>

          {order.restricted_flags.length > 0 && (
            <div className="flex items-start gap-2 text-xs bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Flagged for review: {order.restricted_flags.join(", ")}</span>
            </div>
          )}

          {order.links.length > 0 && (
            <div className="text-xs space-y-1">
              <div className="font-semibold text-[#526A70]">Links:</div>
              {order.links.map((l, i) => (
                <a
                  key={i}
                  href={l}
                  target="_blank"
                  rel="noreferrer"
                  className="block text-[#0F4C5C] underline truncate"
                >
                  {l}
                </a>
              ))}
            </div>
          )}

          {order.attachments.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#526A70]">Attachments:</div>
              {order.attachments.map((att, idx) =>
                att.kind === "voice" ? (
                  <audio key={idx} controls src={att.url} className="w-full h-9" />
                ) : (
                  <a
                    key={idx}
                    href={att.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block text-xs text-[#0F4C5C] underline"
                  >
                    {att.name}
                  </a>
                )
              )}
            </div>
          )}

          {order.pickup_address && (
            <div className="p-3.5 rounded-2xl bg-[#FFF1E8] text-xs space-y-1">
              <div className="font-semibold text-[#0F4C5C] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#FF5A36]" /> Doorstep pickup
              </div>
              <div>{order.pickup_address}</div>
              <div>
                Contact: {order.pickup_contact_name} ({order.pickup_contact_phone})
              </div>
              {order.pickup_slot && <div>Window: {order.pickup_slot}</div>}
            </div>
          )}

          {order.is_gift && (
            <div className="p-3.5 rounded-2xl bg-[#FFFBF8] border border-[#0F4C5C]/12 text-xs space-y-1">
              <div className="font-semibold text-[#0F4C5C] flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5 text-[#FF5A36]" /> Gift order (no prices inside)
              </div>
              {order.gift_recipient_name && <div>For: {order.gift_recipient_name}</div>}
              {order.gift_note && <div className="italic">“{order.gift_note}”</div>}
            </div>
          )}
        </div>

        {/* Conversation */}
        <div className="bg-white rounded-3xl border border-[#0F4C5C]/12 p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-[#0F4C5C] mb-3">Conversation</h3>
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {messages.length === 0 ? (
                <p className="text-xs text-[#526A70]">
                  We’ll reply here and on WhatsApp within 12 hours if we have any follow-up questions.
                </p>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-2xl px-3.5 py-2.5 text-sm ${
                      m.sender === "operator"
                        ? "bg-[#FFF1E8] text-[#132A30]"
                        : "bg-[#0F4C5C] text-white ml-6"
                    }`}
                  >
                    <div className="text-[10px] uppercase tracking-wider opacity-70 mb-0.5">
                      {m.sender === "operator" ? "ParcelHub Team" : "You"}
                    </div>
                    {m.body}
                  </div>
                ))
              )}
            </div>
          </div>

          <form onSubmit={sendMessage} className="mt-4 flex gap-2">
            <input
              type="text"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Reply or add a note..."
              className="flex-1 rounded-xl border border-[#0F4C5C]/20 bg-[#FFFBF8] px-3 py-2 text-sm focus:outline-none focus:border-[#0F4C5C]"
            />
            <button
              type="submit"
              disabled={busyAction === "message"}
              className="px-4 py-2 rounded-xl bg-[#0F4C5C] hover:bg-[#0A3743] text-white text-sm font-medium inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

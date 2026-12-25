"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Mic,
  Square,
  ImagePlus,
  Link2,
  Gift,
  AlertTriangle,
  ArrowRight,
  X,
  Loader2,
  MapPin,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  MessageCircle,
} from "lucide-react";
import { CARRIER_CONFIG, detectRestrictedItems } from "@/lib/pricing";
import type { CarrierTier, Destination, OrderType } from "@/lib/types";

const STARTER_PROMPTS: {
  id: OrderType;
  title: string;
  subtitle: string;
  placeholder: string;
  icon: typeof MapPin;
}[] = [
  {
    id: "pickup",
    title: "Pick it up",
    subtitle: "Someone at home has something for me.",
    placeholder:
      "Example: Ammi has my two winter shawls and a folder of documents at home. Please collect and send to London...",
    icon: MapPin,
  },
  {
    id: "buy",
    title: "Buy it for me",
    subtitle: "I saw something, or I know what I want.",
    placeholder:
      "Example: I want two stitched Khaadi kurtas (Size S) and a pair of hand-embroidered khussas (EU 38) for Eid. Links are optional...",
    icon: ShoppingBag,
  },
  {
    id: "both",
    title: "A bit of both",
    subtitle: "Buy and pick up together.",
    placeholder:
      "Example: Ammi has my winter shawls at home, and I also want two kurtas for my daughter for Eid.",
    icon: Sparkles,
  },
];

const DEST_LABELS: Record<Destination, string> = {
  UK: "United Kingdom (GBP £)",
  US: "United States (USD $)",
  CA: "Canada (CAD CA$)",
  IE: "Ireland (EUR €)",
  AU: "Australia (AUD A$)",
};

export function StoryComposer({
  defaultGift = false,
  defaultDestination = "UK",
  defaultCategory = "",
}: {
  defaultGift?: boolean;
  defaultDestination?: Destination;
  defaultCategory?: string;
}) {
  const [orderType, setOrderType] = useState<OrderType>("both");
  const [destination, setDestination] = useState<Destination>(defaultDestination);
  const [carrier, setCarrier] = useState<CarrierTier>("leopards_ddp");
  const [bundleItems, setBundleItems] = useState<boolean>(false);
  const [category] = useState<string>(defaultCategory);
  const [story, setStory] = useState("");
  const [linksText, setLinksText] = useState("");
  const [showLinks, setShowLinks] = useState(false);

  // Local files submitted directly to Netlify Forms
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [voiceFile, setVoiceFile] = useState<File | null>(null);
  const [voicePreviewUrl, setVoicePreviewUrl] = useState<string | null>(null);

  // Voice recording state
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Follow-up details
  const [customerName, setCustomerName] = useState("");
  const [customerWhatsapp, setCustomerWhatsapp] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [pickupContactName, setPickupContactName] = useState("");
  const [pickupContactPhone, setPickupContactPhone] = useState("");
  const [pickupSlot, setPickupSlot] = useState("");
  const [neededBy, setNeededBy] = useState("");
  const [isGift, setIsGift] = useState(defaultGift);
  const [giftRecipient, setGiftRecipient] = useState("");
  const [giftNote, setGiftNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const activePrompt = STARTER_PROMPTS.find((p) => p.id === orderType)!;
  const restrictedFlags = detectRestrictedItems(`${story} ${giftNote}`);
  const needsPickup = orderType === "pickup" || orderType === "both";

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
      if (voicePreviewUrl) URL.revokeObjectURL(voicePreviewUrl);
    };
  }, [photoPreviewUrl, voicePreviewUrl]);

  function handlePhotoPick(file: File) {
    if (file.size > 8 * 1024 * 1024) {
      setError("Photo must be under 8 MB.");
      return;
    }
    setError("");
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
  }

  async function startRecording() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const file = new File([blob], `voice-note-${Date.now()}.webm`, {
          type: "audio/webm",
        });
        if (voicePreviewUrl) URL.revokeObjectURL(voicePreviewUrl);
        setVoiceFile(file);
        setVoicePreviewUrl(URL.createObjectURL(blob));
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setRecordSeconds(0);
      timerRef.current = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    } catch {
      setError("Microphone access was blocked. You can still type your details in English, Urdu or Roman Urdu.");
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!story.trim() && !voiceFile && !photoFile) {
      setError("Tell us what you need or record a quick voice note first.");
      return;
    }
    if (!customerWhatsapp.trim() && !customerEmail.trim()) {
      setError("Add a WhatsApp number or email so we can send your quote within 12 hours.");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("form-name", "quote-request");
      fd.append("bot-field", "");
      fd.append("order_type", orderType);
      fd.append("destination", DEST_LABELS[destination]);
      fd.append("category", category || "Not specified");
      fd.append("preferred_carrier", CARRIER_CONFIG[carrier].name);
      fd.append("bundle_items", bundleItems ? "Yes (14-day free hub bundling)" : "No");
      fd.append("story", story.trim() || "(Voice note / photo request)");
      fd.append("links", linksText.trim());
      fd.append("customer_name", customerName.trim());
      fd.append("customer_whatsapp", customerWhatsapp.trim());
      fd.append("customer_email", customerEmail.trim());
      fd.append("needed_by", neededBy.trim());
      fd.append("pickup_address", needsPickup ? pickupAddress.trim() : "");
      fd.append("pickup_contact_name", needsPickup ? pickupContactName.trim() : "");
      fd.append("pickup_contact_phone", needsPickup ? pickupContactPhone.trim() : "");
      fd.append("pickup_slot", needsPickup ? pickupSlot.trim() : "");
      fd.append("is_gift", isGift ? "Yes" : "No");
      fd.append("gift_recipient_name", isGift ? giftRecipient.trim() : "");
      fd.append("gift_note", isGift ? giftNote.trim() : "");
      fd.append("restricted_flags", restrictedFlags.join(", "));
      if (photoFile) fd.append("photo_attachment", photoFile);
      if (voiceFile) fd.append("voice_note", voiceFile);

      const res = await fetch("/__forms.html", {
        method: "POST",
        body: fd,
      });

      // On Netlify, POST /__forms.html returns 200. On localhost dev, Next returns 405 for static HTML POST.
      const isLocal =
        typeof window !== "undefined" &&
        (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

      if (!res.ok && !isLocal) {
        throw new Error("Could not submit your request. Please try again.");
      }

      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="bg-white rounded-3xl shadow-xl border border-[#0F4C5C]/10 p-8 sm:p-10 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F4C5C]">
            We got your details!
          </h2>
          <p className="text-sm sm:text-base text-[#526A70] mt-2 max-w-md mx-auto leading-relaxed">
            A real person is reviewing your request now. We will reach out on{" "}
            <strong className="text-[#0F4C5C]">
              {customerWhatsapp || customerEmail}
            </strong>{" "}
            within <strong>12 hours</strong> with your full quote.
          </p>
        </div>

        <div className="max-w-md mx-auto bg-[#FFF1E8] rounded-2xl p-4 text-left text-xs text-[#132A30] space-y-1">
          <div>
            <strong>Destination:</strong> {DEST_LABELS[destination]}
          </div>
          {category && (
            <div>
              <strong>Category:</strong> {category}
            </div>
          )}
          <div>
            <strong>Service:</strong> {activePrompt.title}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setStory("");
              setPhotoFile(null);
              setVoiceFile(null);
            }}
            className="px-5 py-2.5 rounded-xl bg-[#0F4C5C] text-white text-sm font-semibold hover:bg-[#0A3743]"
          >
            Send another request
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl bg-[#FFFBF8] border border-[#0F4C5C]/20 text-[#0F4C5C] text-sm font-semibold hover:bg-[#FFF1E8]"
          >
            Back to home
          </Link>
        </div>

        <div className="pt-2 text-xs text-[#526A70] inline-flex items-center gap-1.5">
          <MessageCircle className="w-3.5 h-3.5 text-[#FF5A36]" />
          Keep an eye on your WhatsApp for your quote.
        </div>
      </div>
    );
  }

  return (
    <form
      name="quote-request"
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl shadow-xl border border-[#0F4C5C]/10 p-5 sm:p-8 text-[#132A30]"
    >
      <input type="hidden" name="form-name" value="quote-request" />

      {/* 3 Starter Prompts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5">
        {STARTER_PROMPTS.map((p) => {
          const Icon = p.icon;
          const active = orderType === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setOrderType(p.id)}
              className={`text-left p-3.5 rounded-2xl border transition-all ${
                active
                  ? "bg-[#FFF1E8] border-[#FF5A36] ring-1 ring-[#FF5A36]/30"
                  : "bg-[#FFFBF8] border-[#0F4C5C]/12 hover:border-[#0F4C5C]/30"
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-sm text-[#0F4C5C]">
                <Icon className={`w-4 h-4 ${active ? "text-[#FF5A36]" : "text-[#0F4C5C]/70"}`} />
                {p.title}
              </div>
              <p className="text-xs text-[#526A70] mt-1 leading-snug">{p.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Story Box */}
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <label className="block text-sm font-semibold text-[#0F4C5C]">
            Tell us your story <span className="font-normal text-[#526A70]">(English, Urdu or Roman Urdu)</span>
          </label>
          {category && (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FFF1E8] text-[#0F4C5C] border border-[#FFD8C2]">
              {category}
            </span>
          )}
        </div>
        <textarea
          rows={4}
          value={story}
          onChange={(e) => setStory(e.target.value)}
          placeholder={activePrompt.placeholder}
          className="w-full rounded-2xl border border-[#0F4C5C]/20 bg-[#FFFBF8] px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-[#0F4C5C] focus:ring-2 focus:ring-[#0F4C5C]/15 resize-y"
        />

        {/* Action bar: Voice note, Photo, Optional Links */}
        <div className="flex flex-wrap items-center gap-2 mt-2.5">
          {!recording ? (
            <button
              type="button"
              onClick={startRecording}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#FFD8C2] text-[#0F4C5C] hover:bg-[#ffc8a8] transition-colors"
            >
              <Mic className="w-4 h-4 text-[#FF5A36]" />
              {voiceFile ? "Re-record voice note" : "Record voice note"}
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#FF5A36] text-white animate-pulse"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              Stop ({recordSeconds}s)
            </button>
          )}

          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium bg-[#FFFBF8] border border-[#0F4C5C]/15 text-[#0F4C5C] hover:bg-[#FFF1E8] cursor-pointer transition-colors">
            <ImagePlus className="w-4 h-4" />
            {photoFile ? "Change photo" : "Add photo / screenshot"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handlePhotoPick(file);
                e.target.value = "";
              }}
            />
          </label>

          <button
            type="button"
            onClick={() => setShowLinks((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium bg-[#FFFBF8] border border-[#0F4C5C]/15 text-[#0F4C5C] hover:bg-[#FFF1E8] transition-colors"
          >
            <Link2 className="w-4 h-4" />
            {showLinks ? "Hide links" : "Add links (optional)"}
          </button>
        </div>
      </div>

      {/* Optional Links */}
      {showLinks && (
        <div className="mt-3">
          <input
            type="text"
            value={linksText}
            onChange={(e) => setLinksText(e.target.value)}
            placeholder="Paste optional product URLs (comma separated)"
            className="w-full rounded-xl border border-[#0F4C5C]/15 bg-[#FFFBF8] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0F4C5C]"
          />
        </div>
      )}

      {/* Attachments preview */}
      {(photoFile || voiceFile) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {voicePreviewUrl && voiceFile && (
            <div className="flex items-center gap-2 bg-[#FFF1E8] border border-[#0F4C5C]/10 rounded-xl px-3 py-1.5 text-xs">
              <audio controls src={voicePreviewUrl} className="h-7 w-44" />
              <button
                type="button"
                onClick={() => {
                  setVoiceFile(null);
                  setVoicePreviewUrl(null);
                }}
                className="text-[#526A70] hover:text-[#FF5A36]"
                aria-label="Remove voice note"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          {photoFile && (
            <div className="flex items-center gap-2 bg-[#FFF1E8] border border-[#0F4C5C]/10 rounded-xl px-3 py-1.5 text-xs">
              <span className="font-medium text-[#0F4C5C] max-w-[180px] truncate">
                {photoFile.name}
              </span>
              <button
                type="button"
                onClick={() => {
                  setPhotoFile(null);
                  setPhotoPreviewUrl(null);
                }}
                className="text-[#526A70] hover:text-[#FF5A36]"
                aria-label="Remove photo"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Restricted Item Warning */}
      {restrictedFlags.length > 0 && (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3 text-xs sm:text-sm text-amber-950">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Heads up, restricted item detected:</span>{" "}
            {restrictedFlags.join(", ")}. We cannot ship medicines, liquids, batteries, or homemade food in V1. You can still submit your request and we’ll confirm what can be sent.
          </div>
        </div>
      )}

      {/* Destination + Contact */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-[#0F4C5C]/10">
        <div>
          <label className="block text-xs font-semibold text-[#526A70] mb-1">
            Shipping to
          </label>
          <select
            value={destination}
            onChange={(e) => setDestination(e.target.value as Destination)}
            className="w-full rounded-xl border border-[#0F4C5C]/15 bg-[#FFFBF8] px-3 py-2 text-sm font-medium text-[#0F4C5C] focus:outline-none focus:border-[#0F4C5C]"
          >
            <option value="UK">United Kingdom (GBP £)</option>
            <option value="US">United States (USD $)</option>
            <option value="CA">Canada (CAD CA$)</option>
            <option value="IE">Ireland (EUR €)</option>
            <option value="AU">Australia (AUD A$)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#526A70] mb-1">
            Preferred carrier
          </label>
          <select
            value={carrier}
            onChange={(e) => setCarrier(e.target.value as CarrierTier)}
            className="w-full rounded-xl border border-[#0F4C5C]/15 bg-[#FFFBF8] px-3 py-2 text-sm font-medium text-[#0F4C5C] focus:outline-none focus:border-[#0F4C5C]"
          >
            <option value="pakpost_ems">Pakistan Post EMS Plus (Budget-Fast, 2–5d)</option>
            <option value="leopards_ddp">Leopards International (Balanced / DDP, 7–15d)</option>
            <option value="dhl_express">DHL Express (Fastest, 2–4d)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#526A70] mb-1">
            Your name
          </label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="e.g. Amina Tariq"
            className="w-full rounded-xl border border-[#0F4C5C]/15 bg-[#FFFBF8] px-3 py-2 text-sm focus:outline-none focus:border-[#0F4C5C]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#526A70] mb-1">
            When do you need it?
          </label>
          <input
            type="text"
            value={neededBy}
            onChange={(e) => setNeededBy(e.target.value)}
            placeholder="e.g. Before Eid, 15 Jan"
            className="w-full rounded-xl border border-[#0F4C5C]/15 bg-[#FFFBF8] px-3 py-2 text-sm focus:outline-none focus:border-[#0F4C5C]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
        <div>
          <label className="block text-xs font-semibold text-[#526A70] mb-1">
            WhatsApp number <span className="text-[#FF5A36]">*</span>
          </label>
          <input
            type="tel"
            value={customerWhatsapp}
            onChange={(e) => setCustomerWhatsapp(e.target.value)}
            placeholder="+44 7700 900123"
            className="w-full rounded-xl border border-[#0F4C5C]/15 bg-[#FFFBF8] px-3 py-2 text-sm focus:outline-none focus:border-[#0F4C5C]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#526A70] mb-1">
            Email (optional)
          </label>
          <input
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-[#0F4C5C]/15 bg-[#FFFBF8] px-3 py-2 text-sm focus:outline-none focus:border-[#0F4C5C]"
          />
        </div>
      </div>

      {/* Pickup Details */}
      {needsPickup && (
        <div className="mt-4 p-4 rounded-2xl bg-[#FFF1E8]/80 border border-[#FFD8C2] space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-[#0F4C5C]">
            Pickup details (we’ll WhatsApp them to agree a time slot)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={pickupAddress}
              onChange={(e) => setPickupAddress(e.target.value)}
              placeholder="City, area & address"
              className="w-full rounded-xl border border-[#0F4C5C]/15 bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#0F4C5C]"
            />
            <input
              type="text"
              value={pickupSlot}
              onChange={(e) => setPickupSlot(e.target.value)}
              placeholder="Preferred pickup window (optional)"
              className="w-full rounded-xl border border-[#0F4C5C]/15 bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#0F4C5C]"
            />
            <input
              type="text"
              value={pickupContactName}
              onChange={(e) => setPickupContactName(e.target.value)}
              placeholder="Who should we call? (e.g. Ammi / Usman)"
              className="w-full rounded-xl border border-[#0F4C5C]/15 bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#0F4C5C]"
            />
            <input
              type="tel"
              value={pickupContactPhone}
              onChange={(e) => setPickupContactPhone(e.target.value)}
              placeholder="Contact WhatsApp / phone (+92 3xx ...)"
              className="w-full rounded-xl border border-[#0F4C5C]/15 bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#0F4C5C]"
            />
          </div>
        </div>
      )}

      {/* Bundle & Gift toggles */}
      <div className="mt-4 space-y-2.5">
        <label className="flex items-center gap-2 text-sm font-medium text-[#0F4C5C] cursor-pointer">
          <input
            type="checkbox"
            checked={bundleItems}
            onChange={(e) => setBundleItems(e.target.checked)}
            className="w-4 h-4 rounded accent-[#FF5A36]"
          />
          Hold &amp; bundle items at our hub for up to 14 days free (cuts shipping &amp; customs cost)
        </label>

        <label className="inline-flex items-center gap-2 text-sm font-medium text-[#0F4C5C] cursor-pointer">
          <input
            type="checkbox"
            checked={isGift}
            onChange={(e) => setIsGift(e.target.checked)}
            className="w-4 h-4 rounded accent-[#FF5A36]"
          />
          <Gift className="w-4 h-4 text-[#FF5A36]" />
          Send as a gift (no prices in parcel + printed note)
        </label>

        {isGift && (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-[#FFFBF8] border border-[#0F4C5C]/15">
            <input
              type="text"
              value={giftRecipient}
              onChange={(e) => setGiftRecipient(e.target.value)}
              placeholder="Recipient's name"
              className="w-full rounded-xl border border-[#0F4C5C]/15 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={giftNote}
              onChange={(e) => setGiftNote(e.target.value)}
              placeholder="Message to print on the gift card"
              className="w-full rounded-xl border border-[#0F4C5C]/15 bg-white px-3 py-2 text-sm"
            />
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-[#526A70]">
          A real person reads your request and replies on WhatsApp within <strong>12 hours</strong>. No account needed.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#FF5A36] hover:bg-[#E04422] disabled:opacity-60 text-white font-semibold text-sm sm:text-base shadow-md transition-colors shrink-0"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Sending...
            </>
          ) : (
            <>
              Share details to get a quote <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}

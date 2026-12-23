import { Gift, Tag, HeartHandshake, Sparkles } from "lucide-react";
import { StoryComposer } from "@/components/StoryComposer";

export default function GiftingPage() {
  return (
    <div>
      <section className="bg-[#0F4C5C] text-white py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#FFD8C2] text-xs font-medium mb-4">
            <Gift className="w-3.5 h-3.5" /> Eid · Weddings · Birthdays · Just because
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
            Send a piece of home to family abroad.
          </h1>
          <p className="mt-3 text-white/80 max-w-2xl">
            Pick clothes, shoes, jewellery or home gifts from local stores, or send something straight from your family’s house. We remove price tags, print your note, and ship direct to their door.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8">
            <div className="rounded-2xl bg-white/10 p-4">
              <Tag className="w-5 h-5 text-[#FFD8C2] mb-2" />
              <div className="font-semibold text-sm">No prices inside</div>
              <p className="text-xs text-white/75 mt-1">
                We remove shop tags and receipts before packing (customs paperwork stays external).
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4">
              <HeartHandshake className="w-5 h-5 text-[#FFD8C2] mb-2" />
              <div className="font-semibold text-sm">Printed gift note</div>
              <p className="text-xs text-white/75 mt-1">
                Write your note in English or Urdu. We print and tuck it right on top.
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4">
              <Sparkles className="w-5 h-5 text-[#FFD8C2] mb-2" />
              <div className="font-semibold text-sm">Gift customs guidance</div>
              <p className="text-xs text-white/75 mt-1">
                UK gifts under £39 and Canada gifts under CA$60 are duty/tax-free; US gifts ship DDP.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 -mt-6">
        <StoryComposer defaultGift />
      </section>
    </div>
  );
}

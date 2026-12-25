import { ShieldAlert, Globe2, Truck, RotateCcw, Wallet } from "lucide-react";
import { PriceEstimator } from "@/components/PriceEstimator";

export default function HelpPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F4C5C]">
          Fees, duties, pickups &amp; rules
        </h1>
        <p className="text-[#526A70] mt-2">
          Plain-English rules with no hidden fees.
        </p>
      </div>

      <PriceEstimator />

      {/* Fees */}
      <section className="bg-white rounded-2xl border border-[#0F4C5C]/12 p-6 space-y-3">
        <div className="flex items-center gap-2 text-[#0F4C5C] font-semibold text-lg">
          <Wallet className="w-5 h-5 text-[#FF5A36]" />
          Pricing &amp; single upfront payment
        </div>
        <ul className="list-disc pl-5 text-sm text-[#132A30] space-y-2 leading-relaxed">
          <li><strong>Buy &amp; ship:</strong> 15% service fee on item value (minimum USD $12), plus domestic delivery, international air shipping, estimated duties, and card/FX processing (~3.5%).</li>
          <li><strong>Home pickup:</strong> Flat USD $10 pickup fee (can be booked standalone or added to a shopping order), plus air shipping, duties, and card/FX processing.</li>
          <li><strong>14-day free hub bundling:</strong> Buying from multiple shops or combining a home pickup? We hold your items free at our hub for up to 14 days and pack them together to cut shipping and fixed customs brokerage by up to 50–70%.</li>
          <li><strong>Weight limit (up to 10 kg):</strong> We ship via air express up to 10 kg per parcel (actual or volumetric weight: <code>L × W × H / 5000 cm</code>). Soft clothes are vacuum-packed to keep parcels compact. Sending more than 10 kg? Message us on WhatsApp for a custom quote.</li>
          <li><strong>Quotes stay valid for 48 hours.</strong> You pay once upfront by card.</li>
        </ul>
      </section>

      {/* Customs */}
      <section className="bg-white rounded-2xl border border-[#0F4C5C]/12 p-6 space-y-3">
        <div className="flex items-center gap-2 text-[#0F4C5C] font-semibold text-lg">
          <Globe2 className="w-5 h-5 text-[#FF5A36]" />
          Customs &amp; duties (UK, US, Canada, Ireland &amp; Australia)
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div className="p-4 rounded-xl bg-[#FFF1E8]">
            <div className="font-bold text-[#0F4C5C]">United States (DDP)</div>
            <p className="text-[#132A30] mt-1.5 leading-relaxed">
              The US $800 duty-free allowance was suspended in Aug 2025. Every parcel requires customs entry, duties, and brokerage. We quote and ship <strong>Delivered Duty Paid (DDP)</strong> so parcels clear smoothly. Bundling multiple items saves on fixed brokerage.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FFF1E8]">
            <div className="font-bold text-[#0F4C5C]">United Kingdom</div>
            <p className="text-[#132A30] mt-1.5 leading-relaxed">
              Duty-free up to £135 (VAT rules apply). Personal gifts under £39 are duty- and VAT-free. We operate strictly as your buying agent and pass through original shop receipts at cost.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FFF1E8]">
            <div className="font-bold text-[#0F4C5C]">Canada</div>
            <p className="text-[#132A30] mt-1.5 leading-relaxed">
              CAD $20 de minimis for parcels from Pakistan (apparel typically carries 16–18% duty + GST/HST). Personal gifts under CAD $60 are exempt.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FFF1E8]">
            <div className="font-bold text-[#0F4C5C]">Ireland</div>
            <p className="text-[#132A30] mt-1.5 leading-relaxed">
              Duty-free up to €150, but <strong>23% Irish VAT</strong> applies on all non-EU imports (gifts under €45 exempt). Without IOSS/DDP, An Post charges VAT plus a clearance fee on delivery.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FFF1E8]">
            <div className="font-bold text-[#0F4C5C]">Australia</div>
            <p className="text-[#132A30] mt-1.5 leading-relaxed">
              Duty-free up to <strong>A$1,000</strong> for most personal parcels. <strong>Strict DAFF biosecurity applies:</strong> no wooden handicrafts, spices, seeds, or plant/animal items.
            </p>
          </div>
        </div>
      </section>

      {/* Pickups */}
      <section className="bg-white rounded-2xl border border-[#0F4C5C]/12 p-6 space-y-3">
        <div className="flex items-center gap-2 text-[#0F4C5C] font-semibold text-lg">
          <Truck className="w-5 h-5 text-[#FF5A36]" />
          Doorstep pickups &amp; hub photo approval
        </div>
        <ul className="list-disc pl-5 text-sm text-[#132A30] space-y-2 leading-relaxed">
          <li>We WhatsApp your relative directly to agree a convenient pickup slot. One free reschedule is included; repeated no-shows incur a re-pickup fee.</li>
          <li>Every parcel is opened, listed, checked, and photographed at our hub. We send you a private approval link. If we don’t hear back in <strong>48 hours</strong>, we pack and ship so your parcel isn’t delayed.</li>
        </ul>
      </section>

      {/* Restricted & Returns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="bg-amber-50/70 rounded-2xl border border-amber-200 p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-amber-950 font-semibold text-lg">
            <ShieldAlert className="w-5 h-5 text-amber-600" />
            Restricted items (not shipped in V1)
          </div>
          <p className="text-sm text-amber-950/90 leading-relaxed">
            Medicines, liquids, perfumes/oils, batteries or power banks, homemade food/mithai/achaar/ghee, cash, bullion, and counterfeit goods. Restricted items found at the hub are returned to the sender (at sender/customer cost) or removed.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-[#0F4C5C]/12 p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-[#0F4C5C] font-semibold text-lg">
            <RotateCcw className="w-5 h-5 text-[#FF5A36]" />
            Out-of-stock &amp; returns
          </div>
          <p className="text-sm text-[#132A30] leading-relaxed">
            If an item goes out of stock before we buy it, we automatically refund the item + its service fee (or offer a substitute). Once checked at the hub, seller return policies apply and the service fee is kept unless the error is ours. V1 covers online &amp; fixed-price stores only (no custom tailoring).
          </p>
        </section>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, MapPin, Package, PlaneTakeoff } from "lucide-react";
import type { Destination } from "@/lib/types";

export const ITEM_CATEGORIES = [
  "Clothes & Eid / Wedding wear",
  "Shoes & Accessories",
  "Jewellery & Gifts",
  "Home & Decor",
  "Documents & Personal items",
  "Mixed / Other",
] as const;

export const DESTINATIONS: { id: Destination; label: string; currency: string }[] = [
  { id: "UK", label: "United Kingdom", currency: "GBP £" },
  { id: "US", label: "United States", currency: "USD $" },
  { id: "CA", label: "Canada", currency: "CAD CA$" },
  { id: "IE", label: "Ireland", currency: "EUR €" },
  { id: "AU", label: "Australia", currency: "AUD A$" },
];

export function LandingStartCard() {
  const router = useRouter();
  const [origin, setOrigin] = useState<string>("PK");
  const [category, setCategory] = useState<string>(ITEM_CATEGORIES[0]);
  const [selected, setSelected] = useState<Destination>("UK");

  function handleContinue(e: React.FormEvent) {
    e.preventDefault();
    router.push(`/quote?to=${selected}&category=${encodeURIComponent(category)}`);
  }

  return (
    <form
      onSubmit={handleContinue}
      className="bg-white rounded-2xl sm:rounded-3xl shadow-[0_24px_60px_-15px_rgba(7,34,42,0.5)] border border-white/80 p-3 sm:p-4 text-[#132A30]"
    >
      <div className="flex flex-col lg:flex-row items-stretch gap-3">
        {/* Ship from */}
        <label className="lg:w-44 flex flex-col justify-center bg-[#FFFBF8] rounded-xl sm:rounded-2xl border border-[#0F4C5C]/12 hover:border-[#0F4C5C]/30 px-4 py-3.5 cursor-pointer transition-colors">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#526A70] mb-1.5">
            <PlaneTakeoff className="w-3.5 h-3.5 text-[#FF5A36]" />
            Ship from
          </span>
          <select
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            className="w-full bg-transparent text-sm sm:text-[15px] font-semibold text-[#0F4C5C] leading-snug tracking-normal focus:outline-none cursor-pointer py-1"
          >
            <option value="PK">Pakistan</option>
            <option value="soon" disabled>
              More countries soon
            </option>
          </select>
        </label>

        {/* Ship to */}
        <label className="flex-1 flex flex-col justify-center bg-[#FFFBF8] rounded-xl sm:rounded-2xl border border-[#0F4C5C]/12 hover:border-[#0F4C5C]/30 px-4 py-3.5 cursor-pointer transition-colors">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#526A70] mb-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#FF5A36]" />
            Ship to
          </span>
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value as Destination)}
            className="w-full bg-transparent text-sm sm:text-[15px] font-semibold text-[#0F4C5C] leading-snug tracking-normal focus:outline-none cursor-pointer py-1"
          >
            {DESTINATIONS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label} ({d.currency})
              </option>
            ))}
          </select>
        </label>

        {/* Category */}
        <label className="flex-1 flex flex-col justify-center bg-[#FFFBF8] rounded-xl sm:rounded-2xl border border-[#0F4C5C]/12 hover:border-[#0F4C5C]/30 px-4 py-3.5 cursor-pointer transition-colors">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#526A70] mb-1.5">
            <Package className="w-3.5 h-3.5 text-[#FF5A36]" />
            Category
          </span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-transparent text-sm sm:text-[15px] font-semibold text-[#0F4C5C] leading-snug tracking-normal focus:outline-none cursor-pointer py-1"
          >
            {ITEM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        {/* Bold inline CTA */}
        <button
          type="submit"
          className="lg:w-48 py-4 px-6 rounded-xl sm:rounded-2xl bg-[#FF5A36] hover:bg-[#E04422] active:scale-[0.99] text-white font-semibold text-base tracking-normal shadow-lg shadow-[#FF5A36]/25 inline-flex items-center justify-center gap-2.5 transition-all cursor-pointer shrink-0"
        >
          Get a Quote <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}

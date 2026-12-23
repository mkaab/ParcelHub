import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StoryComposer } from "@/components/StoryComposer";
import type { Destination } from "@/lib/types";

export default async function QuotePage({
  searchParams,
}: {
  searchParams: Promise<{ to?: string; gift?: string; category?: string }>;
}) {
  const params = await searchParams;
  const rawTo = (params.to || "UK").toUpperCase();
  const destination: Destination =
    rawTo === "US" || rawTo === "UK" || rawTo === "CA" || rawTo === "IE" || rawTo === "AU"
      ? rawTo
      : "UK";
  const defaultGift = params.gift === "1";
  const defaultCategory = params.category || "";

  return (
    <div>
      <section className="bg-[#0F4C5C] text-white pt-8 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FFD8C2] hover:underline mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Change destination
          </Link>
          <h1 className="font-display text-2xl sm:text-4xl font-semibold leading-tight">
            Tell us what you need from Pakistan
          </h1>
          <p className="mt-2 text-sm sm:text-base text-white/80 max-w-2xl">
            Write a quick note or record a voice note in English, Urdu, or Roman Urdu. We’ll reply within 12 hours with one upfront landed quote.
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 -mt-10 pb-10">
        <StoryComposer
          defaultDestination={destination}
          defaultGift={defaultGift}
          defaultCategory={defaultCategory}
        />
      </section>
    </div>
  );
}

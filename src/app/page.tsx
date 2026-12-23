import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { LandingStartCard } from "@/components/LandingStartCard";
import { WhatWeDoShowcase } from "@/components/WhatWeDoShowcase";

const STEPS = [
  { num: "01", title: "Pick destination & share details", desc: "Send text, a voice note, or photos. Links are optional." },
  { num: "02", title: "Get an upfront quote in 12h", desc: "Items, pickup, shipping, and duties listed clearly." },
  { num: "03", title: "Approve hub photos", desc: "See everything checked and packed before it ships." },
  { num: "04", title: "Track to your door", desc: "Door-to-door international delivery. No logins." },
];

export default function HomePage() {
  return (
    <div>
      {/* High-impact Shiply-style Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#09323D] via-[#0F4C5C] to-[#155E70] text-white pt-16 pb-20 sm:pt-24 sm:pb-28">
        {/* Subtle depth glow & dot pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#FF5A36]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-[#FFD8C2]/15 blur-3xl"
        />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight leading-[1.08]">
            Get anything from Pakistan,{" "}
            <span className="text-[#FFD8C2]">delivered to your door.</span>
          </h1>
          <p className="mt-5 text-base sm:text-xl text-white/85 max-w-2xl mx-auto leading-relaxed">
            We buy from Pakistani stores or pick up from family at home, check it with photos, pack it, and ship it straight to you.
          </p>

          <div className="mt-9 max-w-4xl mx-auto text-left">
            <LandingStartCard />
          </div>

          {/* Crisp trust strip */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-white/85 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#FFD8C2]" /> Human quote within 12 hours
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#FFD8C2]" /> Hub photo check before shipping
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#FFD8C2]" /> No accounts or logins
            </span>
          </div>
        </div>
      </section>

      {/* Scroll-reveal Buy / Pick up / Check showcase */}
      <WhatWeDoShowcase />

      {/* Simple 4-step strip */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-14">
        <div className="bg-[#FFF1E8] rounded-3xl border border-[#FFD8C2] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0F4C5C]">
              How ParcelHub works
            </h2>
            <Link
              href="/help"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F4C5C] hover:text-[#FF5A36]"
            >
              See fees, duties &amp; price estimator <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map((s) => (
              <div key={s.num}>
                <div className="font-mono text-xs font-bold text-[#FF5A36]">{s.num}</div>
                <div className="font-semibold text-[#0F4C5C] text-sm mt-1">{s.title}</div>
                <p className="text-xs text-[#526A70] mt-1 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

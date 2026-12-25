"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ShoppingBag, MapPin, PackageCheck, ArrowRight } from "lucide-react";

const FEATURES = [
  {
    id: "buy",
    icon: ShoppingBag,
    badge: "Personal Shopping",
    title: "Buy from local stores",
    desc: "We buy clothes, shoes, jewellery or gifts from online and fixed-price shops back home that don’t ship abroad.",
    cta: "Start a buy request",
    href: "/quote",
  },
  {
    id: "pickup",
    icon: MapPin,
    badge: "Home Pickup",
    title: "Pick up from family at home",
    desc: "Already have items at a relative’s house? We agree a time slot on WhatsApp and collect from their door.",
    cta: "Book a pickup",
    href: "/quote",
  },
  {
    id: "check",
    icon: PackageCheck,
    badge: "Hub Check & Bundling",
    title: "Check, bundle & ship",
    desc: "We inspect items at our hub, hold & bundle multiple orders free for 14 days, send photos to approve, and ship via your chosen carrier.",
    cta: "See fees & hub rules",
    href: "/help",
  },
];

export function WhatWeDoShowcase() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
      <div className="text-center max-w-xl mx-auto mb-12">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F4C5C]">
          What we do
        </h2>
        <p className="text-sm sm:text-base text-[#526A70] mt-2">
          Whether you are shopping online, collecting from home, or both.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {FEATURES.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              style={{ transitionDelay: `${idx * 120}ms` }}
              className={`group relative rounded-3xl bg-white border border-[#0F4C5C]/10 p-7 text-center flex flex-col items-center justify-between shadow-sm hover:shadow-xl hover:-translate-y-1.5 hover:border-[#FF5A36]/40 transition-all duration-500 ease-out ${
                visible
                  ? "opacity-100 translate-y-0 scale-100"
                  : "opacity-0 translate-y-8 scale-95"
              }`}
            >
              <div className="flex flex-col items-center">
                {/* Centered icon medallion */}
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FFF1E8] to-[#FFD8C2] text-[#FF5A36] flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-300">
                  <Icon className="w-7 h-7" />
                </div>

                <span className="mt-4 inline-block text-[11px] font-bold uppercase tracking-wider text-[#FF5A36] bg-[#FFF1E8] px-3 py-1 rounded-full">
                  {item.badge}
                </span>

                <h3 className="mt-3 font-display text-xl font-semibold text-[#0F4C5C]">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm text-[#526A70] leading-relaxed">
                  {item.desc}
                </p>
              </div>

              <Link
                href={item.href}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F4C5C] group-hover:text-[#FF5A36] transition-colors"
              >
                {item.cta}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}

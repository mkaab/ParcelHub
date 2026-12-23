import Link from "next/link";
import { Package, MessageCircle } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0F4C5C] text-white/80 mt-16 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 text-white font-bold text-lg mb-2">
            <span className="w-7 h-7 rounded-lg bg-[#FF5A36] flex items-center justify-center">
              <Package className="w-4 h-4 text-white" />
            </span>
            Parcel<span className="text-[#FFD8C2]">Hub</span>
          </div>
          <p className="text-sm leading-relaxed text-white/75">
            Personal shopping, doorstep family pickups, hub photo checks, and
            international shipping to the UK, US, Canada, Ireland &amp; Australia.
          </p>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <div className="text-white font-semibold mb-1">Explore</div>
          <Link href="/quote" className="hover:text-[#FFD8C2]">Get a quote</Link>
          <Link href="/gifting" className="hover:text-[#FFD8C2]">Send a gift</Link>
          <Link href="/help" className="hover:text-[#FFD8C2]">Fees, duties &amp; restricted items</Link>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <div className="text-white font-semibold mb-1">Need a human?</div>
          <p className="text-white/75">
            English, Urdu or Roman Urdu. We reply to every request within 12 hours.
          </p>
          <a
            href="https://wa.me/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-[#FFD8C2] hover:underline font-medium mt-1"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Support
          </a>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/60">
        ParcelHub · Currently shipping from Pakistan to the UK, US, Canada, Ireland &amp; Australia · No logins required
      </div>
    </footer>
  );
}

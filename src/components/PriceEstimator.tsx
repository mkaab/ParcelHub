"use client";

import { useState } from "react";
import { Calculator, AlertTriangle } from "lucide-react";
import { estimateLandedPrice, formatMoney } from "@/lib/pricing";
import type { Destination, OrderType } from "@/lib/types";

export function PriceEstimator() {
  const [destination, setDestination] = useState<Destination>("UK");
  const [orderType, setOrderType] = useState<OrderType>("both");
  const [itemValue, setItemValue] = useState<number>(80);
  const [weightKg, setWeightKg] = useState<number>(2);
  const [isGift, setIsGift] = useState<boolean>(false);

  const est = estimateLandedPrice({
    destination,
    orderType,
    itemValueLocal: itemValue,
    weightKg,
    isGift,
  });

  return (
    <div className="bg-white rounded-2xl border border-[#0F4C5C]/12 shadow-sm p-6 sm:p-8">
      <div className="flex items-center gap-2.5 mb-2">
        <span className="w-9 h-9 rounded-xl bg-[#FFD8C2] text-[#0F4C5C] flex items-center justify-center">
          <Calculator className="w-5 h-5" />
        </span>
        <div>
          <h3 className="font-display text-xl font-semibold text-[#0F4C5C]">
            Quick landed-cost estimator
          </h3>
          <p className="text-xs text-[#526A70]">
            Rough guide before we confirm exact shop prices &amp; consolidator rates.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#526A70] mb-1.5">
              Destination
            </label>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value as Destination)}
              className="w-full py-2.5 px-3 rounded-xl text-sm font-semibold border border-[#0F4C5C]/20 bg-[#FFFBF8] text-[#0F4C5C] focus:outline-none focus:border-[#0F4C5C]"
            >
              <option value="UK">United Kingdom (GBP £)</option>
              <option value="US">United States (USD $)</option>
              <option value="CA">Canada (CAD CA$)</option>
              <option value="IE">Ireland (EUR €)</option>
              <option value="AU">Australia (AUD A$)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#526A70] mb-1.5">
              Service type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "pickup", label: "Pick it up" },
                  { id: "buy", label: "Buy for me" },
                  { id: "both", label: "Both" },
                ] as { id: OrderType; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setOrderType(t.id)}
                  className={`py-2 px-2.5 rounded-xl text-sm font-medium border transition-colors ${
                    orderType === t.id
                      ? "bg-[#FFD8C2] text-[#0F4C5C] border-[#0F4C5C]/30 font-semibold"
                      : "bg-[#FFFBF8] text-[#132A30] border-[#0F4C5C]/15"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-[#526A70] mb-1">
              <span>
                {orderType === "pickup" ? "Declared contents value" : "Estimated item value"} ({est.currency})
              </span>
              <span className="text-[#0F4C5C]">{formatMoney(itemValue, est.currency)}</span>
            </div>
            <input
              type="range"
              min={15}
              max={400}
              step={5}
              value={itemValue}
              onChange={(e) => setItemValue(Number(e.target.value))}
              className="w-full accent-[#FF5A36]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-[#526A70] mb-1">
              <span>Estimated weight (vacuum-packed)</span>
              <span className="text-[#0F4C5C]">{weightKg.toFixed(1)} kg</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={10}
              step={0.5}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full accent-[#FF5A36]"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-[#132A30] cursor-pointer">
            <input
              type="checkbox"
              checked={isGift}
              onChange={(e) => setIsGift(e.target.checked)}
              className="rounded accent-[#FF5A36] w-4 h-4"
            />
            Personal gift (affects UK £39 / Canada CA$60 gift allowance)
          </label>
        </div>

        <div className="bg-[#FFF1E8] rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-2.5 text-sm">
            {orderType !== "pickup" && (
              <div className="flex justify-between">
                <span className="text-[#526A70]">Items (at shop cost)</span>
                <span className="font-medium">{formatMoney(est.itemValue, est.currency)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#526A70]">
                {orderType === "pickup" ? "Doorstep pickup fee (flat)" : "Service fee (12%, min $8)"}
              </span>
              <span className="font-medium">{formatMoney(est.serviceFee, est.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#526A70]">International shipping ({weightKg} kg)</span>
              <span className="font-medium">{formatMoney(est.shippingFee, est.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#526A70]">
                Est. duties &amp; taxes {destination === "US" ? "(DDP)" : ""}
              </span>
              <span className="font-medium">{formatMoney(est.dutiesEstimate, est.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#526A70]">Card &amp; FX processing (~3.5%)</span>
              <span className="font-medium">{formatMoney(est.cardFxFee, est.currency)}</span>
            </div>
            <div className="border-t border-[#0F4C5C]/15 pt-3 mt-2 flex justify-between items-baseline">
              <span className="font-semibold text-[#0F4C5C]">Estimated upfront total</span>
              <span className="text-2xl font-bold text-[#0F4C5C]">
                {formatMoney(est.total, est.currency)}
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {est.smallUsWarning && (
              <div className="flex items-start gap-2 text-xs bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Fixed US customs brokerage makes single low-value items pricey. Bundling 2–3 items together saves a lot.
                </span>
              </div>
            )}
            <p className="text-xs text-[#526A70] leading-relaxed">{est.customsNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

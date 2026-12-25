"use client";

import { useState } from "react";
import { Calculator, AlertTriangle } from "lucide-react";
import { CARRIER_CONFIG, estimateLandedPrice, formatMoney } from "@/lib/pricing";
import type { CarrierTier, Destination, OrderType } from "@/lib/types";

export function PriceEstimator() {
  const [destination, setDestination] = useState<Destination>("UK");
  const [carrier, setCarrier] = useState<CarrierTier>("leopards_ddp");
  const [mode, setMode] = useState<"pickup" | "buy">("buy");
  const [addPickup, setAddPickup] = useState<boolean>(false);
  const [itemValue, setItemValue] = useState<number>(50);
  const [weightKg, setWeightKg] = useState<number>(2);
  const [isGift, setIsGift] = useState<boolean>(false);

  const orderType: OrderType = mode === "pickup" ? "pickup" : addPickup ? "both" : "buy";

  const est = estimateLandedPrice({
    destination,
    orderType,
    itemValueLocal: itemValue,
    weightKg,
    isGift,
    carrier,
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
            Rough guide before we confirm exact shop prices and carrier rates.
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
              Preferred carrier
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(CARRIER_CONFIG) as CarrierTier[]).map((key) => {
                const c = CARRIER_CONFIG[key];
                const active = carrier === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCarrier(key)}
                    className={`text-left p-2.5 rounded-xl border transition-colors ${
                      active
                        ? "bg-[#0F4C5C] text-white border-[#0F4C5C]"
                        : "bg-[#FFFBF8] text-[#132A30] border-[#0F4C5C]/15 hover:border-[#0F4C5C]/35"
                    }`}
                  >
                    <div className="text-xs font-bold leading-tight">{c.name.replace("Pakistan Post ", "Pak Post ")}</div>
                    <div className={`text-[10px] mt-0.5 ${active ? "text-[#FFD8C2]" : "text-[#526A70]"}`}>
                      {c.speed}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[#526A70] mt-1">{CARRIER_CONFIG[carrier].note}</p>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#526A70] mb-1.5">
              What do you need?
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode("pickup")}
                className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-colors ${
                  mode === "pickup"
                    ? "bg-[#FFD8C2] text-[#0F4C5C] border-[#0F4C5C]/30 font-semibold"
                    : "bg-[#FFFBF8] text-[#132A30] border-[#0F4C5C]/15"
                }`}
              >
                Pick up from home
              </button>
              <button
                type="button"
                onClick={() => setMode("buy")}
                className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-colors ${
                  mode === "buy"
                    ? "bg-[#FFD8C2] text-[#0F4C5C] border-[#0F4C5C]/30 font-semibold"
                    : "bg-[#FFFBF8] text-[#132A30] border-[#0F4C5C]/15"
                }`}
              >
                Buy &amp; ship for me
              </button>
            </div>

            {mode === "buy" && (
              <label className="mt-2.5 flex items-center gap-2 text-xs font-medium text-[#0F4C5C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={addPickup}
                  onChange={(e) => setAddPickup(e.target.checked)}
                  className="rounded accent-[#FF5A36] w-4 h-4"
                />
                Also add a home pickup (+{formatMoney(10 * (est.currency === "GBP" ? 0.79 : est.currency === "CAD" ? 1.38 : est.currency === "EUR" ? 0.92 : est.currency === "AUD" ? 1.54 : 1), est.currency)})
              </label>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-[#526A70] mb-1.5">
              <span>
                {mode === "pickup" ? "Declared value for customs" : "Items at shop cost"} ({est.currency})
              </span>
              <div className="flex items-center gap-1">
                <span className="text-[#0F4C5C] font-semibold">{est.symbol}</span>
                <input
                  type="number"
                  min={0}
                  max={2000}
                  step={5}
                  value={itemValue}
                  onChange={(e) => setItemValue(Math.max(0, Number(e.target.value) || 0))}
                  className="w-20 rounded-lg border border-[#0F4C5C]/20 bg-[#FFFBF8] px-2 py-1 text-right text-sm font-bold text-[#0F4C5C] focus:outline-none focus:border-[#0F4C5C]"
                />
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={500}
              step={5}
              value={Math.min(500, itemValue)}
              onChange={(e) => setItemValue(Number(e.target.value))}
              className="w-full h-2 bg-[#FFD8C2] rounded-lg cursor-pointer accent-[#FF5A36]"
            />
            <div className="flex justify-between text-[11px] text-[#526A70] mt-1">
              <span>{est.symbol}0</span>
              <span>{est.symbol}250</span>
              <span>{est.symbol}500+</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-[#526A70] mb-1.5">
              <span>Estimated weight (up to 10 kg air courier)</span>
              <span className="text-[#0F4C5C] font-bold">{weightKg.toFixed(1)} kg</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={10}
              step={0.5}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full h-2 bg-[#FFD8C2] rounded-lg cursor-pointer accent-[#FF5A36]"
            />
            <div className="flex justify-between text-[11px] text-[#526A70] mt-1">
              <span>0.5 kg</span>
              <span>5 kg</span>
              <span>10 kg</span>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-[#132A30] cursor-pointer">
            <input
              type="checkbox"
              checked={isGift}
              onChange={(e) => setIsGift(e.target.checked)}
              className="rounded accent-[#FF5A36] w-4 h-4"
            />
            Personal gift (applies gift duty allowance where available)
          </label>
        </div>

        <div className="bg-[#FFF1E8] rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-2.5 text-sm">
            {mode === "buy" && (
              <div className="flex justify-between">
                <span className="text-[#526A70]">Items (at shop cost)</span>
                <span className="font-medium">{formatMoney(est.itemValue, est.currency)}</span>
              </div>
            )}
            {est.serviceFee > 0 && (
              <div className="flex justify-between">
                <span className="text-[#526A70]">Shopping service fee (15%, min $12)</span>
                <span className="font-medium">{formatMoney(est.serviceFee, est.currency)}</span>
              </div>
            )}
            {est.pickupFee > 0 && (
              <div className="flex justify-between">
                <span className="text-[#526A70]">Home pickup fee (flat)</span>
                <span className="font-medium">{formatMoney(est.pickupFee, est.currency)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#526A70]">
                {CARRIER_CONFIG[carrier].name} ({weightKg} kg)
              </span>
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

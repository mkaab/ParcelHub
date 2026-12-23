"use client";

import { useState } from "react";
import { Search, CheckCircle2, Circle, ShieldCheck, Loader2 } from "lucide-react";
import { ORDER_STATUS_FLOW, type OrderStatus } from "@/lib/types";

interface TrackingResult {
  tracking_id: string;
  status: OrderStatus;
  destination: string;
  courier_name: string | null;
  courier_tracking: string | null;
  updated_at: string;
}

export default function TrackPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TrackingResult | null>(null);

  async function lookup(idToSearch: string) {
    const clean = idToSearch.trim();
    if (!clean) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch(`/api/track?id=${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Not found");
      setResult(data.tracking);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not find parcel");
    } finally {
      setLoading(false);
    }
  }

  const currentIdx = result
    ? ORDER_STATUS_FLOW.findIndex((s) => s.key === result.status)
    : -1;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F4C5C]">
          Track your parcel
        </h1>
        <p className="text-sm sm:text-base text-[#526A70] mt-2">
          No accounts or passwords. Enter your tracking ID to see live status only.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup(query);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. PHB-DEMO-US02"
          className="flex-1 rounded-2xl border border-[#0F4C5C]/20 bg-white px-4 py-3.5 text-base font-mono uppercase focus:outline-none focus:border-[#0F4C5C]"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3.5 rounded-2xl bg-[#FF5A36] hover:bg-[#E04422] text-white font-semibold inline-flex items-center gap-2 transition-colors"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          Track
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-xs text-[#526A70]">
        <span>Demo IDs:</span>
        {["PHB-DEMO-UK01", "PHB-DEMO-US02", "PHB-DEMO-CA03"].map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setQuery(id);
              lookup(id);
            }}
            className="font-mono px-2.5 py-1 rounded-lg bg-[#FFF1E8] text-[#0F4C5C] hover:bg-[#FFD8C2]"
          >
            {id}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-6 rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 text-center">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-8 bg-white rounded-3xl border border-[#0F4C5C]/12 shadow-sm p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-[#0F4C5C]/10">
            <div>
              <div className="text-xs uppercase tracking-wide text-[#526A70]">Tracking ID</div>
              <div className="font-mono text-xl font-bold text-[#0F4C5C]">{result.tracking_id}</div>
            </div>
            <div className="text-right">
              <div className="text-xs uppercase tracking-wide text-[#526A70]">Destination</div>
              <div className="font-semibold text-[#0F4C5C]">{result.destination}</div>
            </div>
          </div>

          <ol className="mt-6 space-y-4">
            {ORDER_STATUS_FLOW.map((step, idx) => {
              const done = idx <= currentIdx;
              const isCurrent = idx === currentIdx;
              return (
                <li key={step.key} className="flex items-start gap-3">
                  {done ? (
                    <CheckCircle2
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        isCurrent ? "text-[#FF5A36]" : "text-[#0F4C5C]"
                      }`}
                    />
                  ) : (
                    <Circle className="w-5 h-5 shrink-0 mt-0.5 text-[#0F4C5C]/20" />
                  )}
                  <div>
                    <div
                      className={`text-sm font-semibold ${
                        isCurrent
                          ? "text-[#FF5A36]"
                          : done
                          ? "text-[#0F4C5C]"
                          : "text-[#526A70]/60"
                      }`}
                    >
                      {step.label}
                    </div>
                    {isCurrent && (
                      <p className="text-xs text-[#526A70] mt-0.5">{step.customerDesc}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          {result.courier_tracking && (
            <div className="mt-6 p-3.5 rounded-xl bg-[#FFF1E8] text-xs text-[#0F4C5C]">
              <strong>Courier:</strong> {result.courier_name} ·{" "}
              <span className="font-mono">{result.courier_tracking}</span>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-[#0F4C5C]/10 flex items-center gap-2 text-xs text-[#526A70]">
            <ShieldCheck className="w-4 h-4 text-[#0F4C5C] shrink-0" />
            For privacy, public tracking shows status only. Photo approval opens from the private link sent on WhatsApp and email.
          </div>
        </div>
      )}
    </div>
  );
}

import type { CarrierTier, Currency, Destination, OrderType } from "./types";

export const CARRIER_CONFIG: Record<
  CarrierTier,
  {
    name: string;
    badge: string;
    speed: string;
    multiplier: number;
    note: string;
  }
> = {
  pakpost_ems: {
    name: "Pakistan Post EMS Plus",
    badge: "Budget-Fast",
    speed: "2–5 working days",
    multiplier: 0.85,
    note: "Most affordable fast option (uses FedEx/UPS international network).",
  },
  leopards_ddp: {
    name: "Leopards International",
    badge: "Balanced · DDP",
    speed: "7–15 working days",
    multiplier: 1.0,
    note: "Duty-paid (DDP) lanes available for smoother customs clearance.",
  },
  dhl_express: {
    name: "DHL Express",
    badge: "Fastest",
    speed: "2–4 working days",
    multiplier: 1.45,
    note: "Fastest door-to-door express with full real-time tracking & in-house brokerage.",
  },
};

export const DESTINATION_CONFIG: Record<
  Destination,
  {
    name: string;
    currency: Currency;
    symbol: string;
    fxFromUsd: number;
    firstKgUsd: number;
    addlKgUsd: number;
    customsNote: string;
  }
> = {
  US: {
    name: "United States",
    currency: "USD",
    symbol: "$",
    fxFromUsd: 1,
    firstKgUsd: 26,
    addlKgUsd: 9.5,
    customsNote:
      "US $800 de minimis is suspended. Every parcel ships DDP with duties and brokerage included upfront. Bundling multiple items saves significantly.",
  },
  UK: {
    name: "United Kingdom",
    currency: "GBP",
    symbol: "£",
    fxFromUsd: 0.79,
    firstKgUsd: 22,
    addlKgUsd: 7.5,
    customsNote:
      "Duty-free up to £135 (VAT rules apply); personal gifts under £39 are duty- and VAT-free.",
  },
  CA: {
    name: "Canada",
    currency: "CAD",
    symbol: "CA$",
    fxFromUsd: 1.38,
    firstKgUsd: 27,
    addlKgUsd: 10,
    customsNote:
      "CAD $20 de minimis for parcels from Pakistan (apparel carries ~16–18% duty + GST/HST); personal gifts under CAD $60 are exempt.",
  },
  IE: {
    name: "Ireland",
    currency: "EUR",
    symbol: "€",
    fxFromUsd: 0.92,
    firstKgUsd: 24,
    addlKgUsd: 8.5,
    customsNote:
      "Duty-free up to €150, but 23% Irish VAT applies on all non-EU imports (gifts under €45 exempt). Without IOSS/DDP, An Post collects VAT + a clearance fee on delivery.",
  },
  AU: {
    name: "Australia",
    currency: "AUD",
    symbol: "A$",
    fxFromUsd: 1.54,
    firstKgUsd: 28,
    addlKgUsd: 10.5,
    customsNote:
      "Duty-free up to A$1,000 for most personal parcels. Strict DAFF biosecurity applies: no wooden handicrafts, spices, seeds, or plant/animal materials.",
  },
};

const RESTRICTED_KEYWORDS: { pattern: RegExp; label: string }[] = [
  { pattern: /\b(medicine|medicines|tablet|tablets|pill|pills|panadol|antibiotic|insulin|syrup|dawai|dawa)\b/i, label: "Medicines" },
  { pattern: /\b(liquid|liquids|perfume|attar|oil|oils|shampoo|lotion|serum|honey|ghee|desi ghee)\b/i, label: "Liquids / Oils / Perfumes" },
  { pattern: /\b(battery|batteries|power ?bank|lithium|vape)\b/i, label: "Batteries / Electronics" },
  { pattern: /\b(mithai|sweets|achaar|achar|pickle|homemade food|biryani|meat|nihari|halwa|food)\b/i, label: "Food / Perishables" },
  { pattern: /\b(cash|currency|gold bar|bullion|passport|cnic)\b/i, label: "Cash / Restricted valuables" },
  { pattern: /\b(spice|spices|masala|seed|seeds|wood|wooden|herbs|dried plant)\b/i, label: "Biosecurity items (strictly screened in Australia)" },
];

export function detectRestrictedItems(text: string): string[] {
  if (!text) return [];
  const found = new Set<string>();
  for (const rule of RESTRICTED_KEYWORDS) {
    if (rule.pattern.test(text)) {
      found.add(rule.label);
    }
  }
  return Array.from(found);
}

export interface PriceEstimate {
  currency: Currency;
  symbol: string;
  itemValue: number;
  serviceFee: number;
  pickupFee: number;
  shippingFee: number;
  dutiesEstimate: number;
  cardFxFee: number;
  total: number;
  customsNote: string;
  smallUsWarning: boolean;
}

export function estimateLandedPrice(params: {
  destination: Destination;
  orderType: OrderType;
  itemValueLocal: number;
  weightKg: number;
  isGift?: boolean;
  carrier?: CarrierTier;
}): PriceEstimate {
  const cfg = DESTINATION_CONFIG[params.destination];
  const carrierCfg = CARRIER_CONFIG[params.carrier || "leopards_ddp"];
  const round2 = (n: number) => Math.round(n * 100) / 100;

  const itemValue = params.orderType === "pickup" ? 0 : Math.max(0, params.itemValueLocal);
  const declaredValue = Math.max(0, params.itemValueLocal);
  const billableKg = Math.max(0.5, Math.ceil(params.weightKg * 2) / 2);

  // Service fee: 15% min $12 USD (buy/both); pickup fee: flat $10 USD (pickup/both)
  const minBuyFee = round2(12 * cfg.fxFromUsd);
  const flatPickup = round2(10 * cfg.fxFromUsd);
  const serviceFee =
    params.orderType === "pickup"
      ? 0
      : round2(Math.max(itemValue * 0.15, minBuyFee));
  const pickupFee =
    params.orderType === "buy" ? 0 : flatPickup;

  // Shipping via selected carrier tier + handling margin
  const extraKgs = Math.max(0, billableKg - 1);
  const shippingUsd = (cfg.firstKgUsd + extraKgs * cfg.addlKgUsd) * carrierCfg.multiplier;
  const shippingFee = round2(shippingUsd * cfg.fxFromUsd);

  // Duties & taxes estimate
  let dutiesEstimate = 0;
  if (params.destination === "US") {
    // Post-Aug 2025 US DDP: ~15% duty + $16 brokerage/entry
    dutiesEstimate = round2(declaredValue * 0.15 + 16);
  } else if (params.destination === "UK") {
    if (params.isGift && declaredValue <= 39) {
      dutiesEstimate = 0;
    } else if (declaredValue <= 135) {
      dutiesEstimate = round2(declaredValue * 0.2);
    } else {
      dutiesEstimate = round2(declaredValue * 0.32);
    }
  } else if (params.destination === "CA") {
    const threshold = params.isGift ? 60 : 20;
    if (declaredValue > threshold) {
      dutiesEstimate = round2((declaredValue - (params.isGift ? 60 : 0)) * 0.28 + 12);
    }
  } else if (params.destination === "IE") {
    if (params.isGift && declaredValue <= 45) {
      dutiesEstimate = 0;
    } else if (declaredValue <= 150) {
      dutiesEstimate = round2(declaredValue * 0.23);
    } else {
      dutiesEstimate = round2(declaredValue * 0.35);
    }
  } else if (params.destination === "AU") {
    if (declaredValue > 1000) {
      dutiesEstimate = round2(declaredValue * 0.15);
    } else {
      dutiesEstimate = 0;
    }
  }

  const subtotal = itemValue + serviceFee + pickupFee + shippingFee + dutiesEstimate;
  const cardFxFee = round2(subtotal * 0.035 + 0.35 * cfg.fxFromUsd);
  const total = round2(subtotal + cardFxFee);

  return {
    currency: cfg.currency,
    symbol: cfg.symbol,
    itemValue,
    serviceFee,
    pickupFee,
    shippingFee,
    dutiesEstimate,
    cardFxFee,
    total,
    customsNote: cfg.customsNote,
    smallUsWarning: params.destination === "US" && declaredValue > 0 && declaredValue < 45,
  };
}

export function formatMoney(amount: number, currency: Currency): string {
  const symbol =
    currency === "GBP"
      ? "£"
      : currency === "CAD"
      ? "CA$"
      : currency === "EUR"
      ? "€"
      : currency === "AUD"
      ? "A$"
      : "$";
  return `${symbol}${amount.toFixed(2)}`;
}

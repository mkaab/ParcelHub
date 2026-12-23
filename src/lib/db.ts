import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import type {
  Attachment,
  Currency,
  Destination,
  HubPhoto,
  OrderMessage,
  OrderRecord,
  OrderStatus,
  OrderType,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "parcelhub.db");

let dbInstance: DatabaseSync | null = null;

function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tracking_id TEXT NOT NULL UNIQUE,
      private_token TEXT NOT NULL UNIQUE,
      order_type TEXT NOT NULL,
      destination TEXT NOT NULL,
      currency TEXT NOT NULL,
      story TEXT NOT NULL,
      links_json TEXT NOT NULL DEFAULT '[]',
      attachments_json TEXT NOT NULL DEFAULT '[]',
      customer_name TEXT NOT NULL DEFAULT '',
      customer_whatsapp TEXT NOT NULL DEFAULT '',
      customer_email TEXT NOT NULL DEFAULT '',
      pickup_address TEXT NOT NULL DEFAULT '',
      pickup_contact_name TEXT NOT NULL DEFAULT '',
      pickup_contact_phone TEXT NOT NULL DEFAULT '',
      pickup_slot TEXT NOT NULL DEFAULT '',
      needed_by TEXT NOT NULL DEFAULT '',
      is_gift INTEGER NOT NULL DEFAULT 0,
      gift_recipient_name TEXT NOT NULL DEFAULT '',
      gift_note TEXT NOT NULL DEFAULT '',
      restricted_flags_json TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'submitted',
      quote_summary TEXT NOT NULL DEFAULT '',
      item_total REAL NOT NULL DEFAULT 0,
      domestic_delivery REAL NOT NULL DEFAULT 0,
      service_fee REAL NOT NULL DEFAULT 0,
      shipping_fee REAL NOT NULL DEFAULT 0,
      duties_estimate REAL NOT NULL DEFAULT 0,
      card_fx_fee REAL NOT NULL DEFAULT 0,
      quote_total REAL NOT NULL DEFAULT 0,
      estimated_weight_kg REAL NOT NULL DEFAULT 1,
      actual_weight_kg REAL,
      volumetric_weight_kg REAL,
      quote_valid_until TEXT,
      courier_name TEXT NOT NULL DEFAULT '',
      courier_tracking TEXT NOT NULL DEFAULT '',
      operator_cost_total REAL NOT NULL DEFAULT 0,
      hub_photos_json TEXT NOT NULL DEFAULT '[]',
      hub_notes TEXT NOT NULL DEFAULT '',
      hub_sent_at TEXT,
      approved_at TEXT,
      paid_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      sender TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  dbInstance = db;
  seedIfEmpty(db);
  return db;
}

function generateTrackingId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const part = (len: number) =>
    Array.from(crypto.randomBytes(len))
      .map((b) => chars[b % chars.length])
      .join("");
  return `PHB-${part(4)}-${part(4)}`;
}

function generatePrivateToken(): string {
  return crypto.randomBytes(12).toString("hex");
}

function mapOrderRow(row: Record<string, unknown>): OrderRecord {
  return {
    id: Number(row.id),
    tracking_id: String(row.tracking_id),
    private_token: String(row.private_token),
    order_type: row.order_type as OrderType,
    destination: row.destination as Destination,
    currency: row.currency as Currency,
    story: String(row.story),
    links: JSON.parse(String(row.links_json || "[]")),
    attachments: JSON.parse(String(row.attachments_json || "[]")),
    customer_name: String(row.customer_name || ""),
    customer_whatsapp: String(row.customer_whatsapp || ""),
    customer_email: String(row.customer_email || ""),
    pickup_address: String(row.pickup_address || ""),
    pickup_contact_name: String(row.pickup_contact_name || ""),
    pickup_contact_phone: String(row.pickup_contact_phone || ""),
    pickup_slot: String(row.pickup_slot || ""),
    needed_by: String(row.needed_by || ""),
    is_gift: Boolean(row.is_gift),
    gift_recipient_name: String(row.gift_recipient_name || ""),
    gift_note: String(row.gift_note || ""),
    restricted_flags: JSON.parse(String(row.restricted_flags_json || "[]")),
    status: row.status as OrderStatus,
    quote_summary: String(row.quote_summary || ""),
    item_total: Number(row.item_total || 0),
    domestic_delivery: Number(row.domestic_delivery || 0),
    service_fee: Number(row.service_fee || 0),
    shipping_fee: Number(row.shipping_fee || 0),
    duties_estimate: Number(row.duties_estimate || 0),
    card_fx_fee: Number(row.card_fx_fee || 0),
    quote_total: Number(row.quote_total || 0),
    estimated_weight_kg: Number(row.estimated_weight_kg || 1),
    actual_weight_kg: row.actual_weight_kg == null ? null : Number(row.actual_weight_kg),
    volumetric_weight_kg: row.volumetric_weight_kg == null ? null : Number(row.volumetric_weight_kg),
    quote_valid_until: row.quote_valid_until ? String(row.quote_valid_until) : null,
    courier_name: String(row.courier_name || ""),
    courier_tracking: String(row.courier_tracking || ""),
    operator_cost_total: Number(row.operator_cost_total || 0),
    hub_photos: JSON.parse(String(row.hub_photos_json || "[]")),
    hub_notes: String(row.hub_notes || ""),
    hub_sent_at: row.hub_sent_at ? String(row.hub_sent_at) : null,
    approved_at: row.approved_at ? String(row.approved_at) : null,
    paid_at: row.paid_at ? String(row.paid_at) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function seedIfEmpty(db: DatabaseSync) {
  const countRow = db.prepare("SELECT COUNT(*) as c FROM orders").get() as { c: number };
  if (countRow.c > 0) return;

  const now = new Date();
  const iso = (offsetHours: number) =>
    new Date(now.getTime() + offsetHours * 3600 * 1000).toISOString();

  const insert = db.prepare(`
    INSERT INTO orders (
      tracking_id, private_token, order_type, destination, currency, story,
      links_json, attachments_json, customer_name, customer_whatsapp, customer_email,
      pickup_address, pickup_contact_name, pickup_contact_phone, pickup_slot,
      needed_by, is_gift, gift_recipient_name, gift_note, restricted_flags_json,
      status, quote_summary, item_total, domestic_delivery, service_fee, shipping_fee,
      duties_estimate, card_fx_fee, quote_total, estimated_weight_kg, actual_weight_kg,
      volumetric_weight_kg, quote_valid_until, courier_name, courier_tracking,
      operator_cost_total, hub_photos_json, hub_notes, hub_sent_at, approved_at, paid_at,
      created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?
    )
  `);

  // Demo 1: Quoted order (ready to confirm & pay)
  insert.run(
    "PHB-DEMO-UK01",
    "demo-uk-quote-token-01",
    "both",
    "UK",
    "GBP",
    "Ammi has my two winter Pashmina shawls in Johar Town, and I also want two stitched Khaadi kurtas (size S) for my daughter for Eid.",
    JSON.stringify(["https://pk.khaadi.com/"]),
    JSON.stringify([]),
    "Amina Tariq",
    "+44 7700 900123",
    "amina@example.com",
    "House 42, Block G4, Johar Town, Lahore",
    "Ammi (Mrs. Tariq)",
    "+92 300 4123456",
    "Tomorrow 2–5 PM",
    "Before Eid",
    0,
    "",
    "",
    JSON.stringify([]),
    "quoted",
    "1) Lahore pickup of 2 winter shawls from Johar Town. 2) Buy 2 stitched Khaadi kurtas (Size S) online. Consolidate, vacuum-pack, and ship to London via SkyNet.",
    68.0,
    2.5,
    8.16,
    24.0,
    13.6,
    4.35,
    120.61,
    1.8,
    null,
    null,
    iso(44),
    "SkyNet Consolidator",
    "",
    102.5,
    JSON.stringify([]),
    "",
    null,
    null,
    null,
    iso(-4),
    iso(-2)
  );

  // Demo 2: At Lahore Hub (waiting for photo approval)
  insert.run(
    "PHB-DEMO-US02",
    "demo-us-hub-token-02",
    "buy",
    "US",
    "USD",
    "Looking for 1 pair of hand-embroidered khussas from Soma (EU 38) and 2 Sapphires pret shirts for my sister's wedding gift in Chicago. Please remove price tags!",
    JSON.stringify([]),
    JSON.stringify([]),
    "Bilal Ahmed",
    "+1 312 555 0194",
    "bilal@example.com",
    "",
    "",
    "",
    "",
    "Next Friday",
    1,
    "Zara Ahmed",
    "Eid & Shaadi Mubarak Zara! Sending love from Lahore.",
    JSON.stringify([]),
    "at_hub",
    "Purchased 1 pair Soma khussas (EU 38) + 2 Sapphire pret kurtas. Tags removed, gift note printed, vacuum-packed and ready for US DDP express.",
    112.0,
    4.0,
    13.44,
    35.5,
    32.8,
    7.26,
    205.0,
    2.0,
    1.85,
    1.9,
    iso(-48),
    "DHL Consolidator (DDP)",
    "",
    176.0,
    JSON.stringify([]),
    "All items inspected at Lahore hub. Price tags removed, gift card tucked inside, soft items vacuum-packed to 1.85 kg (within quote).",
    iso(-3),
    null,
    iso(-72),
    iso(-96),
    iso(-3)
  );

  // Demo 3: Freshly submitted story (for Admin queue)
  insert.run(
    "PHB-DEMO-CA03",
    "demo-ca-new-token-03",
    "pickup",
    "CA",
    "CAD",
    "My brother in DHA Phase 5 has my university transcript folder and a pair of leather juttis I left behind last summer. Can you pick up and ship to Mississauga?",
    JSON.stringify([]),
    JSON.stringify([]),
    "Hamza Raza",
    "+1 905 555 0147",
    "hamza@example.com",
    "Street 14, Sector K, DHA Phase 5, Lahore",
    "Usman Raza",
    "+92 321 9876543",
    "Any evening after 5 PM",
    "Within 2 weeks",
    0,
    "",
    "",
    JSON.stringify([]),
    "submitted",
    "",
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    1.0,
    null,
    null,
    null,
    "",
    "",
    0,
    JSON.stringify([]),
    "",
    null,
    null,
    null,
    iso(-1),
    iso(-1)
  );

  const msgInsert = db.prepare(
    "INSERT INTO order_messages (order_id, sender, body, created_at) VALUES (?, ?, ?, ?)"
  );
  msgInsert.run(
    1,
    "operator",
    "Salaam Amina! We confirmed both Khaadi kurtas are in stock in Size S, and we can pick up the shawls from Ammi in Johar Town tomorrow between 2–5 PM. Your itemized quote is ready below.",
    iso(-2)
  );
  msgInsert.run(
    2,
    "operator",
    "Everything arrived at our Lahore hub! Price tags are removed, your gift card is inside, and actual weight is 1.85 kg. Please review and approve to ship.",
    iso(-3)
  );
}

export function listOrders(): OrderRecord[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM orders ORDER BY datetime(created_at) DESC")
    .all() as Record<string, unknown>[];
  return rows.map(mapOrderRow);
}

export function getOrderByToken(token: string): OrderRecord | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM orders WHERE private_token = ?")
    .get(token) as Record<string, unknown> | undefined;
  return row ? mapOrderRow(row) : null;
}

export function getOrderByTrackingId(trackingId: string): OrderRecord | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM orders WHERE UPPER(tracking_id) = UPPER(?)")
    .get(trackingId.trim()) as Record<string, unknown> | undefined;
  return row ? mapOrderRow(row) : null;
}

export function getOrderById(id: number): OrderRecord | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM orders WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  return row ? mapOrderRow(row) : null;
}

export function getOrderMessages(orderId: number): OrderMessage[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM order_messages WHERE order_id = ? ORDER BY id ASC")
    .all(orderId) as Record<string, unknown>[];
  return rows.map((r) => ({
    id: Number(r.id),
    order_id: Number(r.order_id),
    sender: r.sender as "customer" | "operator",
    body: String(r.body),
    created_at: String(r.created_at),
  }));
}

export function addOrderMessage(orderId: number, sender: "customer" | "operator", body: string): OrderMessage {
  const db = getDb();
  const now = new Date().toISOString();
  const res = db
    .prepare("INSERT INTO order_messages (order_id, sender, body, created_at) VALUES (?, ?, ?, ?)")
    .run(orderId, sender, body.trim(), now);
  return {
    id: Number(res.lastInsertRowid),
    order_id: orderId,
    sender,
    body: body.trim(),
    created_at: now,
  };
}

export interface CreateOrderInput {
  order_type: OrderType;
  destination: Destination;
  currency: Currency;
  story: string;
  links: string[];
  attachments: Attachment[];
  customer_name: string;
  customer_whatsapp: string;
  customer_email: string;
  pickup_address: string;
  pickup_contact_name: string;
  pickup_contact_phone: string;
  pickup_slot: string;
  needed_by: string;
  is_gift: boolean;
  gift_recipient_name: string;
  gift_note: string;
  restricted_flags: string[];
}

export function createOrder(input: CreateOrderInput): OrderRecord {
  const db = getDb();
  const trackingId = generateTrackingId();
  const privateToken = generatePrivateToken();
  const now = new Date().toISOString();

  const res = db
    .prepare(`
      INSERT INTO orders (
        tracking_id, private_token, order_type, destination, currency, story,
        links_json, attachments_json, customer_name, customer_whatsapp, customer_email,
        pickup_address, pickup_contact_name, pickup_contact_phone, pickup_slot,
        needed_by, is_gift, gift_recipient_name, gift_note, restricted_flags_json,
        status, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        'submitted', ?, ?
      )
    `)
    .run(
      trackingId,
      privateToken,
      input.order_type,
      input.destination,
      input.currency,
      input.story,
      JSON.stringify(input.links),
      JSON.stringify(input.attachments),
      input.customer_name,
      input.customer_whatsapp,
      input.customer_email,
      input.pickup_address,
      input.pickup_contact_name,
      input.pickup_contact_phone,
      input.pickup_slot,
      input.needed_by,
      input.is_gift ? 1 : 0,
      input.gift_recipient_name,
      input.gift_note,
      JSON.stringify(input.restricted_flags),
      now,
      now
    );

  return getOrderById(Number(res.lastInsertRowid))!;
}

export function updateOrder(
  id: number,
  patch: Partial<{
    status: OrderStatus;
    quote_summary: string;
    item_total: number;
    domestic_delivery: number;
    service_fee: number;
    shipping_fee: number;
    duties_estimate: number;
    card_fx_fee: number;
    quote_total: number;
    estimated_weight_kg: number;
    actual_weight_kg: number | null;
    volumetric_weight_kg: number | null;
    quote_valid_until: string | null;
    courier_name: string;
    courier_tracking: string;
    operator_cost_total: number;
    hub_photos: HubPhoto[];
    hub_notes: string;
    hub_sent_at: string | null;
    approved_at: string | null;
    paid_at: string | null;
  }>
): OrderRecord | null {
  const db = getDb();
  const sets: string[] = [];
  const values: (string | number | null)[] = [];

  for (const [key, val] of Object.entries(patch)) {
    if (val === undefined) continue;
    if (key === "hub_photos") {
      sets.push("hub_photos_json = ?");
      values.push(JSON.stringify(val));
    } else {
      sets.push(`${key} = ?`);
      values.push(val as string | number | null);
    }
  }

  if (sets.length === 0) return getOrderById(id);

  sets.push("updated_at = ?");
  values.push(new Date().toISOString());
  values.push(id);

  db.prepare(`UPDATE orders SET ${sets.join(", ")} WHERE id = ?`).run(...values);
  return getOrderById(id);
}

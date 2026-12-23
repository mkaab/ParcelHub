import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const MAX_BYTES = 15 * 1024 * 1024;

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const kindParam = String(formData.get("kind") || "photo");
    const kind = kindParam === "voice" ? "voice" : "photo";

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "File exceeds 15 MB limit" }, { status: 400 });
    }

    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }

    const origName = file.name || (kind === "voice" ? "voice-note.webm" : "photo.jpg");
    const ext = path.extname(origName).replace(/[^a-zA-Z0-9.]/g, "") || (kind === "voice" ? ".webm" : ".jpg");
    const safeFileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const destPath = path.join(UPLOAD_DIR, safeFileName);

    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(destPath, buffer);

    return NextResponse.json({
      url: `/uploads/${safeFileName}`,
      name: origName,
      kind,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Failed to save upload" }, { status: 500 });
  }
}

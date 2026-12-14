import { bkt } from "@/lib/db-tables";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getSupabaseAdmin, hasServiceRole } from "@/lib/supabase/admin";

export const maxDuration = 30;

const BUCKET = bkt("studio-previews");
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

async function ensureBucket() {
  const db = getSupabaseAdmin();
  const { data } = await db.storage.getBucket(BUCKET);
  if (!data) {
    await db.storage.createBucket(BUCKET, { public: true, fileSizeLimit: "2MB" });
  }
}

export async function POST(req: Request) {
  if (!hasServiceRole()) {
    return NextResponse.json({ error: "Supabase no está configurado" }, { status: 503 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Falta el archivo" }, { status: 400 });
  }
  const ext = EXT[file.type];
  if (!ext) return NextResponse.json({ error: "Formato de imagen no soportado" }, { status: 400 });
  if (file.size > 2 * 1024 * 1024) return NextResponse.json({ error: "La imagen pesa demasiado" }, { status: 400 });

  try {
    await ensureBucket();
    const db = getSupabaseAdmin();
    const day = new Date().toISOString().slice(0, 10);
    const path = `${day}/${randomUUID()}.${ext}`;
    const buf = Buffer.from(await file.arrayBuffer());
    const up = await db.storage.from(BUCKET).upload(path, buf, { contentType: file.type, upsert: false });
    if (up.error) throw new Error(up.error.message);
    const { data } = db.storage.from(BUCKET).getPublicUrl(path);
    return NextResponse.json({ publicUrl: data.publicUrl });
  } catch (e) {
    console.error("[studio] upload-preview", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "No pudimos subir la vista previa" }, { status: 502 });
  }
}


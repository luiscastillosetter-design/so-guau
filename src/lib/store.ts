import { cachedRead } from "@/lib/read-cache";
import { tbl } from "@/lib/db-tables";
import { createClient } from "@supabase/supabase-js";
import { hasSupabaseCredentials } from "@/lib/catalog";
import type { StockEntry } from "@/lib/shop";

export interface StoreSettings {
  whatsapp: string;
  pagoMovil: { banco: string; telefono: string; documento: string };
  binance: { id: string; correo: string };
  transferencia: { banco: string; cuenta: string; titular: string; rif: string };
  themeKey: string;
  brandName: string;
  logoUrl: string | null;
  eslogan: string;
  email: string;
  telefono: string;
  direccion: string;
  horario: string;
  instagramUrl: string;
  tiktokUrl: string;
  facebookUrl: string;
  footerDescripcion: string;
  promptBot: string;
  source: "supabase" | "demo";
}

// Datos placeholder claros: reemplazar editando store_settings en Supabase.
export const DEMO_SETTINGS: StoreSettings = {
  whatsapp: "584120000000",
  pagoMovil: { banco: "Banco de ejemplo (0000)", telefono: "0412-0000000", documento: "V-00000000" },
  binance: { id: "000000000", correo: "pagos@soguau.com" },
  transferencia: {
    banco: "Banco de ejemplo",
    cuenta: "0000-0000-00-0000000000",
    titular: "So Guau C.A. (ejemplo)",
    rif: "J-00000000-0",
  },
  themeKey: "so-guau",
  brandName: "So Guau",
  logoUrl: null,
  eslogan: "Moda que deja huellas",
  email: "",
  telefono: "",
  direccion: "",
  horario: "",
  instagramUrl: "",
  tiktokUrl: "",
  facebookUrl: "",
  footerDescripcion: "Moda para ti y tu mejor amigo. Prendas y objetos personalizados con diseños que dejan huellas.",
  promptBot: "",
  source: "demo",
};

type Row = Record<string, unknown>;
const s = (v: unknown, d: string) => (typeof v === "string" && v.trim() ? v.trim() : d);
const obj = (v: unknown): Row => (v && typeof v === "object" ? (v as Row) : {});

async function fetchSettings(): Promise<StoreSettings | null> {
  try {
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: false },
    });
    const { data, error } = await client.from(tbl("store_settings")).select("*").limit(1).abortSignal(AbortSignal.timeout(5000)).maybeSingle();
    if (error || !data) return null;
    const pm = obj(data.pago_movil);
    const bn = obj(data.binance);
    const tr = obj(data.transferencia);
    const d = DEMO_SETTINGS;
    return {
      whatsapp: s(data.whatsapp, d.whatsapp).replace(/\D/g, "") || d.whatsapp,
      pagoMovil: {
        banco: s(pm.banco, d.pagoMovil.banco),
        telefono: s(pm.telefono, d.pagoMovil.telefono),
        documento: s(pm.cedula ?? pm.ci_rif ?? pm.rif ?? pm.documento, d.pagoMovil.documento),
      },
      binance: { id: s(bn.id ?? bn.binance_id ?? bn.pay_id, d.binance.id), correo: s(bn.correo ?? bn.email, d.binance.correo) },
      transferencia: {
        banco: s(tr.banco, d.transferencia.banco),
        cuenta: s(tr.cuenta, d.transferencia.cuenta),
        titular: s(tr.titular, d.transferencia.titular),
        rif: s(tr.rif, d.transferencia.rif),
      },
      themeKey: s(data.theme_key, d.themeKey),
      brandName: s(data.nombre ?? data.brand_name ?? data.nombre_marca ?? data.name, d.brandName),
      logoUrl: s(data.logo_url, "") || null,
      eslogan: s(data.eslogan, d.eslogan),
      email: s(data.email, ""),
      telefono: s(data.telefono, ""),
      direccion: s(data.direccion, ""),
      horario: s(data.horario, ""),
      instagramUrl: s(data.instagram_url, ""),
      tiktokUrl: s(data.tiktok_url, ""),
      facebookUrl: s(data.facebook_url, ""),
      footerDescripcion: s(data.footer_descripcion, d.footerDescripcion),
      promptBot: s(data.prompt_bot, ""),
      source: "supabase",
    };
  } catch {
    return null;
  }
}

const cachedSettings = cachedRead(["soguau-settings"], fetchSettings);

export async function getStoreSettings(): Promise<StoreSettings> {
  if (!hasSupabaseCredentials()) return DEMO_SETTINGS;
  return (await cachedSettings()) ?? DEMO_SETTINGS;
}

const DEMO_STOCK: Record<string, StockEntry[]> = {
  franelas: [
    { color: "Carbón", size: "XXL", inStock: false },
    { color: "Verde bosque", size: "S", inStock: false },
  ],
  hoodies: [{ color: "Crema", size: "S", inStock: false }],
};

async function fetchBlankStock(formatSlug: string): Promise<StockEntry[] | null> {
  try {
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: false },
    });
    const { data, error } = await client
      .from(tbl("blank_stock"))
      
      .select(`color, talla, in_stock, ${tbl("product_formats")}!inner(slug)`)
      .eq(`${tbl("product_formats")}.slug`, formatSlug)
      .abortSignal(AbortSignal.timeout(5000));
    if (error || !data) return null;
    return (data as unknown as Row[]).map((r) => ({
      color: String(r.color ?? ""),
      size: typeof r.talla === "string" ? r.talla : null,
      inStock: Boolean(r.in_stock),
    }));
  } catch {
    return null;
  }
}

const cachedBlankStock = cachedRead(["soguau-blank-stock"], fetchBlankStock);

export async function getBlankStock(formatSlug: string): Promise<StockEntry[]> {
  if (!hasSupabaseCredentials()) return DEMO_STOCK[formatSlug] ?? [];
  return (await cachedBlankStock(formatSlug)) ?? [];
}




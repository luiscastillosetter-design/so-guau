/**
 * Mapa lógico -> físico de tablas y buckets de Supabase.
 * Soguau vive dentro del proyecto compartido (stockeo-db) con prefijo `soguau_`.
 * Para reutilizar este código en otro cliente, cambia solo DB_PREFIX / STORAGE_PREFIX
 * (o léelos de una variable de entorno) y aplica la migración correspondiente.
 */
export const DB_PREFIX = process.env.SUPABASE_TABLE_PREFIX ?? "soguau_";
export const STORAGE_PREFIX = process.env.SUPABASE_BUCKET_PREFIX ?? "soguau-";

export const TABLE_NAMES = [
  "store_settings",
  "departments",
  "product_formats",
  "blank_stock",
  "products",
  "hero_slides",
  "custom_templates",
  "orders",
  "ai_leads",
] as const;
export type LogicalTable = (typeof TABLE_NAMES)[number];

/** Nombre físico de una tabla (p. ej. "orders" -> "soguau_orders"). */
export const tbl = (name: LogicalTable): string => `${DB_PREFIX}${name}`;

export const BUCKET_NAMES = ["comprobantes", "artes-personalizados", "media", "studio-previews"] as const;
export type LogicalBucket = (typeof BUCKET_NAMES)[number];

/** Nombre físico de un bucket (p. ej. "media" -> "soguau-media"). */
export const bkt = (name: LogicalBucket): string => `${STORAGE_PREFIX}${name}`;

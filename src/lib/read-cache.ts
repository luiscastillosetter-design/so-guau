import { unstable_cache } from "next/cache";

/** Etiqueta única para invalidar todas las lecturas públicas cacheadas (admin la usa al guardar). */
export const READ_CACHE_TAG = "soguau-public";
/** Segundos antes de reconsultar Supabase aunque nadie haya editado nada. */
export const READ_CACHE_SECONDS = 300;

/**
 * Cachea una lectura pública de Supabase (Next data cache).
 * `fn` debe devolver null si falla: los fallos no se cachean y el llamador usa su fallback demo.
 */
export function cachedRead<A extends unknown[], R>(keyParts: string[], fn: (...args: A) => Promise<R | null>) {
  const cached = unstable_cache(
    async (...args: A) => {
      const r = await fn(...args);
      if (r === null) throw new Error("read-miss");
      return r;
    },
    keyParts,
    { revalidate: READ_CACHE_SECONDS, tags: [READ_CACHE_TAG] },
  );
  return async (...args: A): Promise<R | null> => {
    try {
      return await cached(...args);
    } catch {
      return null;
    }
  };
}

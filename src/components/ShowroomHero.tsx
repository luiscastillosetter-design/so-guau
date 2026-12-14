"use client";

import { useState } from "react";
import Link from "next/link";
import ClothingRailHero, { type RailGarment } from "@/components/ClothingRailHero";
import { HERO_GARMENTS, type HeroGarment } from "@/lib/hero-garments";

type GarmentItem = {
  id: string;
  label: string;
  frente: string;
  perfil?: string;
  dark: boolean;
};

type Category = {
  key: string;
  label: string;
  hasHanger: boolean;
  items: GarmentItem[];
};

const ARTES = [
  "/mockups/artes/Arte-1.png",
  "/mockups/artes/Arte-2.png",
  "/mockups/artes/Arte-3.png",
  "/mockups/artes/Arte-4.png",
  "/mockups/artes/Arte-5.png",
  "/mockups/artes/Arte-6.png",
];

const SIZES = ["S", "M", "L", "XL"];

const CATEGORIES: Category[] = [
  {
    key: "vasos",
    label: "Vasos & Coolers",
    hasHanger: false,
    items: [
      { id: "cooler", label: "Cooler", frente: "/mockups/COOLER.png", dark: false },
      { id: "vasotermico", label: "Vaso Térmico", frente: "/mockups/VASOTERMICO.png", dark: false },
    ],
  },
  {
    key: "gorras",
    label: "Gorras",
    hasHanger: false,
    items: [
      { id: "gblanca", label: "Gorra Blanca", frente: "/mockups/GBLANCA.png", dark: false },
      { id: "gnegra", label: "Gorra Negra", frente: "/mockups/GNEGRA.png", dark: true },
    ],
  },
];

const FLAT_CATEGORIES = CATEGORIES.filter((c) => !c.hasHanger);

const FILTERS = [
  { key: "todos", label: "Todos" },
  { key: "franelas", label: "Franelas" },
  { key: "hoodies", label: "Hoodies y suéteres" },
  { key: "vasos", label: "Vasos & Coolers" },
  { key: "gorras", label: "Gorras" },
];

function artFor(globalIndex: number) {
  return ARTES[globalIndex % ARTES.length];
}

function stickerFor(index: number) {
  return index % 2 === 0 ? "NUEVO DTF" : "EDICIÓN LIMITADA";
}

function railItems(garments: HeroGarment[]): RailGarment[] {
  return garments.map((g) => ({
    id: g.id,
    name: g.name,
    image: g.front,
    backImage: g.back ?? g.front,
    sideImage: g.side,
    href: g.href,
    studioHref: g.studioHref ?? "/estudio",
  }));
}

function DtfOverlay({ src, dark, kind }: { src: string; dark: boolean; kind: "franela" | "hoodie" }) {
  const top = kind === "hoodie" ? "39%" : "31%";
  const width = kind === "hoodie" ? "24%" : "28%";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      aria-hidden
      draggable={false}
      style={{ top, width, left: "50%", transform: "translateX(-50%)" }}
      className={`pointer-events-none absolute select-none object-contain ${
        dark
          ? "opacity-[0.94] contrast-[1.06] brightness-[0.96] drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]"
          : "opacity-90 mix-blend-multiply contrast-[1.05]"
      }`}
    />
  );
}

function Sticker({ text }: { text: string }) {
  return (
    <span
      className="pointer-events-none absolute right-2 top-2 rotate-6 rounded-full border-2 border-[color-mix(in_oklab,var(--brand-bg)_70%,#f4ecd8)] px-2.5 py-1 font-ui text-[9px] font-bold uppercase tracking-[0.18em] shadow-sm"
      style={{ background: "var(--brand-accent)", color: "var(--brand-bg)" }}
    >
      {text}
    </span>
  );
}

function itemKind(id: string): "franela" | "hoodie" {
  return id.startsWith("hoodie") ? "hoodie" : "franela";
}

function FlatCardPC({ item, art, sticker }: { item: GarmentItem; art: string; sticker: string }) {
  return (
    <div className="group relative flex flex-col items-center">
      <div className="relative aspect-[3/4] w-full transition-all duration-300 group-hover:-translate-y-1.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.frente}
          alt={item.label}
          draggable={false}
          className="absolute inset-0 h-full w-full object-contain"
          style={{ filter: "drop-shadow(0 14px 18px rgba(0,0,0,0.14))" }}
        />
        <DtfOverlay src={art} dark={item.dark} kind={itemKind(item.id)} />
        <Sticker text={sticker} />
      </div>
      <p className="mt-2 font-display text-sm text-[var(--brand-primary)]">{item.label}</p>
    </div>
  );
}

function SizeSwatch() {
  const [size, setSize] = useState("M");
  return (
    <div className="mt-2 flex gap-1.5">
      {SIZES.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => setSize(s)}
          className="rounded-full border px-2.5 py-1 font-ui text-[10px] font-semibold uppercase tracking-wide transition"
          style={{
            borderColor: "var(--brand-primary)",
            background: size === s ? "var(--brand-primary)" : "transparent",
            color: size === s ? "var(--brand-bg)" : "var(--brand-primary)",
          }}
        >
          {s}
        </button>
      ))}
    </div>
  );
}

function MobileCarousel({ categories, globalIndexOffset }: { categories: Category[]; globalIndexOffset: number }) {
  const items = categories.flatMap((c) => c.items);
  const hasHanger = categories.some((c) => c.hasHanger);
  const [idx, setIdx] = useState(0);
  const active = items[idx] ?? items[0];
  if (!active) return null;

  return (
    <div className="mt-6 md:hidden">
      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto scrollbar-hide" style={{ scrollbarWidth: "none" }}>
        {items.map((item, i) => (
          <button key={item.id} type="button" onClick={() => setIdx(i)} className="relative aspect-[3/4] w-[72vw] shrink-0 snap-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.frente}
              alt={item.label}
              draggable={false}
              className="absolute inset-0 h-full w-full object-contain"
              style={{ filter: "drop-shadow(0 14px 18px rgba(0,0,0,0.14))" }}
            />
            <DtfOverlay src={artFor(globalIndexOffset + i)} dark={item.dark} kind={itemKind(item.id)} />
            <Sticker text={stickerFor(globalIndexOffset + i)} />
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-col items-center gap-2 text-center">
        <p className="font-display text-lg text-[var(--brand-primary)]">{active.label}</p>
        <div className="flex gap-2">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.label}
              onClick={() => setIdx(i)}
              className="h-7 w-7 rounded-full border-2"
              style={{ borderColor: idx === i ? "var(--brand-accent)" : "var(--brand-primary)", background: item.dark ? "#1f2320" : "#f6f3ea" }}
            />
          ))}
        </div>
        {hasHanger && <SizeSwatch />}
      </div>

      <div className="mt-4 flex flex-col gap-2 px-1 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button type="button" className="h-12 w-full rounded-full font-ui text-xs font-semibold uppercase tracking-widest" style={{ background: "var(--brand-primary)", color: "var(--brand-bg)" }}>
          Agregar al carrito
        </button>
        <Link href="/estudio" className="flex h-12 w-full items-center justify-center rounded-full font-ui text-xs font-bold uppercase tracking-widest" style={{ background: "var(--brand-accent)", color: "var(--brand-bg)" }}>
          Personalizar con IA
        </Link>
      </div>
    </div>
  );
}

export function ShowroomHero() {
  const [filter, setFilter] = useState("todos");

  const isFlat = filter === "vasos" || filter === "gorras";
  const flatCategories = FLAT_CATEGORIES.filter((c) => c.key === filter);
  const hangingGarments = HERO_GARMENTS.filter((g) => filter === "todos" || g.category === filter);
  const globalIndexOffset = 0;

  return (
    <section className="w-full bg-[var(--brand-bg)] py-8" aria-label="Showroom So Guau">
      <div className="mx-auto w-full max-w-[1600px] px-4">
        <div className="flex flex-wrap justify-center gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className="rounded-full border px-5 py-2 font-ui text-xs font-semibold uppercase tracking-[0.2em] transition"
              style={{
                borderColor: "var(--brand-primary)",
                background: filter === f.key ? "var(--brand-primary)" : "transparent",
                color: filter === f.key ? "var(--brand-bg)" : "var(--brand-primary)",
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {!isFlat && (
          <div className="mt-4">
            <ClothingRailHero
              items={railItems(hangingGarments)}
              hanger="none"
              caption="Toca o pasa el cursor sobre una prenda para verla de frente"
              mobileCaption="Toca una prenda para girarla · toca de nuevo para ver de cerca"
              labels={{ front: "Frente", back: "Espalda", close: "Cerrar", show: "Ver" }}
            />
          </div>
        )}

        {isFlat && (
          <div className="mt-6 hidden w-full grid-cols-2 gap-8 md:grid lg:grid-cols-2">
            {flatCategories
              .flatMap((c) => c.items)
              .map((item, i) => (
                <FlatCardPC key={item.id} item={item} art={artFor(i)} sticker={stickerFor(i)} />
              ))}
          </div>
        )}

        {isFlat && <MobileCarousel categories={flatCategories} globalIndexOffset={globalIndexOffset} />}
      </div>
    </section>
  );
}

export default ShowroomHero;

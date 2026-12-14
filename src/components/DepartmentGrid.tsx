"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { Department } from "@/lib/catalog";
import Price from "@/components/Price";

const SIZES = ["S", "M", "L", "XL"] as const;

const COMPOSITIONS = [
  {
    art: "/mockups/artes/Arte-1.png",
    blend: "dtf-blend-light" as const,
    priceUsd: 18,
    colors: [
      { name: "Blanca", hex: "#F5F2E8", garment: "/mockups/FBF.png" },
      { name: "Negra", hex: "#1C1C1C", garment: "/mockups/FNF.png" },
      { name: "Vinotinto", hex: "#461D26", garment: "/mockups/FVF.png" },
    ],
  },
  {
    art: "/mockups/artes/Arte-2.png",
    blend: "dtf-blend-dark" as const,
    priceUsd: 28,
    colors: [
      { name: "Negro", hex: "#1C1C1C", garment: "/mockups/HNF.png" },
      { name: "Blanco", hex: "#F5F2E8", garment: "/mockups/HBF.png" },
      { name: "Gris", hex: "#ACACAC", garment: "/mockups/HMF.png" },
    ],
  },
  {
    art: "/mockups/artes/Arte-3.png",
    blend: "dtf-blend-light" as const,
    priceUsd: 12,
    colors: [{ name: "Blanca", hex: "#F5F2E8", garment: "/mockups/VASOTERMICO.png" }],
  },
  {
    art: "/mockups/artes/Arte-4.png",
    blend: "dtf-blend-light" as const,
    priceUsd: 10,
    colors: [
      { name: "Blanca", hex: "#F5F2E8", garment: "/mockups/GBLANCA.png" },
      { name: "Negra", hex: "#1C1C1C", garment: "/mockups/GNEGRA.png" },
    ],
  },
  {
    art: "/mockups/artes/Arte-5.png",
    blend: "dtf-blend-light" as const,
    priceUsd: 9,
    colors: [{ name: "Blanca", hex: "#F5F2E8", garment: "/mockups/COOLER.png" }],
  },
];

function CollectionCard({ d, comp }: { d: Department; comp: (typeof COMPOSITIONS)[number] }) {
  const [colorIdx, setColorIdx] = useState(0);
  const [size, setSize] = useState<string>("");
  const color = comp.colors[colorIdx] ?? comp.colors[0];

  return (
    <Link
      href={`/tienda?dept=${d.slug}`}
      className="group relative flex aspect-[4/5] snap-center flex-col justify-end overflow-hidden rounded-[1.75rem] border border-brand-primary/10 bg-[#F8F5EA] p-5 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl cursor-pointer md:rounded-[2rem] md:p-7"
    >
      <span className="sticker-badge absolute left-4 top-4 z-10 -rotate-3 rounded-full bg-[var(--brand-accent)] px-3 py-1.5 font-ui text-[9px] font-bold uppercase tracking-widest text-brand-text shadow-md">
        Colección
      </span>

      <div className="absolute inset-0 flex items-center justify-center p-8 transition-transform duration-500 group-hover:scale-105">
        <div className="relative h-full w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={color.garment} alt="" aria-hidden className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.18)]" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={comp.art} alt="" aria-hidden className={`absolute left-1/2 top-[30%] w-[32%] -translate-x-1/2 ${comp.blend}`} />
        </div>
      </div>

      <div className="relative z-10 bg-gradient-to-t from-black/60 via-black/15 to-transparent px-1 pb-1 pt-10 -mx-5 -mb-5 md:-mx-7 md:-mb-7 md:px-7 md:pb-6">
        <h3 className="font-display text-2xl leading-tight text-white md:text-3xl">{d.name}</h3>
        <p className="mt-1 font-ui text-xs leading-relaxed text-white/80">{d.subtitle}</p>

        {comp.colors.length > 1 && (
          <div
            className="mt-3 flex items-center gap-1.5"
            role="radiogroup"
            aria-label="Color"
            onClick={(e) => e.preventDefault()}
          >
            {comp.colors.map((c, i) => (
              <button
                key={c.name}
                type="button"
                role="radio"
                aria-checked={i === colorIdx}
                title={c.name}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setColorIdx(i);
                }}
                className={`h-5 w-5 rounded-full border transition-transform hover:scale-110 ${i === colorIdx ? "border-white ring-2 ring-white/70" : "border-white/50"}`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        )}

        <div
          className="mt-2 flex items-center gap-1.5"
          role="radiogroup"
          aria-label="Talla"
          onClick={(e) => e.preventDefault()}
        >
          {SIZES.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={size === s}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setSize(s);
              }}
              className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 font-ui text-[9px] font-bold uppercase transition-colors ${size === s ? "bg-white text-brand-primary" : "bg-white/15 text-white"}`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <Price usdValue={comp.priceUsd} className="[&_span:first-child]:text-white [&_span:last-child]:text-white/70" />
          <span className="inline-flex items-center gap-1 font-ui text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--brand-accent)]">
            Entrar
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function DepartmentGrid({ departments }: { departments: Department[] }) {
  const rooms = departments.filter((d) => d.slug !== "destacados");
  return (
    <section className="bg-brand-bg py-14 md:py-24" aria-label="Colecciones">
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="mb-8 md:mb-12">
          <p className="font-ui text-[10px] font-semibold uppercase tracking-[0.35em] text-brand-primary/70">Colecciones</p>
          <h2 className="mt-3 font-display text-4xl text-brand-primary md:text-6xl">Entra a tu mundo</h2>
        </div>

        <div className="grid grid-cols-2 gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide md:grid md:grid-cols-3 md:gap-6 md:overflow-visible xl:grid-cols-5">
          {rooms.map((d, i) => {
            const comp = COMPOSITIONS[i % COMPOSITIONS.length];
            return <CollectionCard key={d.slug} d={d} comp={comp} />;
          })}
        </div>

        <Link
          href="/estudio"
          className="group relative mt-6 flex flex-col gap-6 overflow-hidden rounded-[2rem] bg-brand-primary p-8 text-brand-on-primary transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_28px_40px_-22px_rgba(20,38,22,0.6)] md:mt-8 md:flex-row md:items-center md:justify-between md:p-14"
        >
          <span aria-hidden className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-brand-accent/30 blur-2xl transition-transform duration-700 group-hover:scale-125" />
          <div className="relative max-w-2xl">
            <p className="flex items-center gap-2 font-ui text-[10px] font-semibold uppercase tracking-[0.35em] text-brand-accent">
              <Sparkles className="h-4 w-4" /> Estudio Personalizador IA
            </p>
            <h3 className="mt-4 font-display text-3xl leading-tight md:text-5xl">Sube la foto de tu mascota y mírala en tu prenda en segundos</h3>
          </div>
          <span className="relative inline-flex w-fit items-center gap-3 rounded-full bg-brand-accent px-8 py-4 font-ui text-xs font-bold uppercase tracking-widest text-brand-text">
            Probar el estudio
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </Link>
      </div>
    </section>
  );
}

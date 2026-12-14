"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { LOOKBOOK, type LookbookConfig } from "@/lib/lookbook-config";

function LookCard({ cfg, modelo, label }: { cfg: LookbookConfig; modelo: string; label: string }) {
  const [prenda, setPrenda] = useState(cfg.garments[0].id);
  const [angulo, setAngulo] = useState(cfg.angles[0].id);
  const [colorId, setColorId] = useState(cfg.garments[0].colors[0].id);
  const [arteId, setArteId] = useState(cfg.arts[0].id);

  const garment = cfg.garments.find((g) => g.id === prenda) ?? cfg.garments[0];
  const color = garment.colors.find((c) => c.id === colorId) ?? garment.colors[0];
  const arte = cfg.arts.find((a) => a.id === arteId) ?? cfg.arts[0];
  const arteSrc = color.dark && arte.light ? arte.light : arte.src;
  const foto = cfg.photo(modelo, garment.id, angulo, color.id);
  const box = cfg.boxes[`${modelo}/${garment.id}/${angulo}`];

  const pickGarment = (id: string) => {
    setPrenda(id);
    const g = cfg.garments.find((x) => x.id === id);
    if (g && !g.colors.some((c) => c.id === colorId)) setColorId(g.colors[0].id);
  };

  return (
    <div className="shrink-0 w-[85vw] max-w-[360px] md:w-full md:max-w-none snap-center md:snap-align-none rounded-2xl overflow-hidden border border-black/5 bg-[var(--brand-bg)] hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300 ease-out">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-black/5">
        <AnimatePresence mode="wait">
          <motion.div
            key={foto}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <Image src={foto} alt={`${label} ${garment.label} ${color.name} ${angulo}`} fill sizes="(max-width: 768px) 85vw, 50vw" className="object-cover object-top" />
            {box && (
              <div
                className={`pointer-events-none absolute ${cfg.multiplyOn.includes(color.id) ? "dtf-blend-light" : ""}`}
                style={{ left: `${box.cx - box.w / 2}%`, top: `${box.cy - box.h / 2}%`, width: `${box.w}%`, height: `${box.h}%` }}
              >
                <Image src={arteSrc} alt="Estampado DTF" fill sizes="(max-width: 768px) 30vw, 220px" className="object-contain" />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="p-4 space-y-3">
        <p className="font-display text-sm text-[var(--brand-primary)]">{label}</p>

        <div className="flex gap-2">
          {cfg.garments.map((p) => (
            <button
              key={p.id}
              onClick={() => pickGarment(p.id)}
              className={`flex-1 rounded-full py-2 text-xs font-medium transition-colors ${
                prenda === p.id ? "bg-[var(--brand-primary)] text-white" : "bg-black/5 text-[var(--brand-primary)]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {cfg.angles.map((a) => (
            <button
              key={a.id}
              onClick={() => setAngulo(a.id)}
              className={`flex-1 rounded-full py-2 text-xs font-medium transition-colors ${
                angulo === a.id ? "bg-[var(--brand-accent)] text-white" : "bg-black/5 text-[var(--brand-primary)]"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>

        <div>
          <p className="mb-1.5 text-xs text-[var(--brand-primary)]/70">
            Color: <span className="font-medium text-[var(--brand-primary)]">{color.name}</span>
          </p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Color">
            {garment.colors.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={c.id === color.id}
                aria-label={c.name}
                title={c.name}
                onClick={() => setColorId(c.id)}
                className={`grid h-9 w-9 place-items-center rounded-full ${
                  c.id === color.id ? "ring-2 ring-[var(--brand-primary)] ring-offset-2 ring-offset-[var(--brand-bg)]" : ""
                }`}
              >
                <span className="h-7 w-7 rounded-full border border-black/15" style={{ backgroundColor: c.hex }} />
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {cfg.arts.map((a) => (
            <button
              key={a.id}
              onClick={() => setArteId(a.id)}
              className={`shrink-0 w-10 h-10 rounded-lg overflow-hidden border-2 bg-white ${
                arteId === a.id ? "border-[var(--brand-accent)]" : "border-transparent"
              }`}
            >
              <Image src={a.src} alt="Arte DTF" width={40} height={40} className="w-full h-full object-contain" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LookbookSection({ cfg = LOOKBOOK }: { cfg?: LookbookConfig }) {
  return (
    <section className="w-full max-w-[1600px] mx-auto px-6 md:px-12 lg:px-16 py-16">
      <div className="flex items-center justify-between mb-8">
        <h2 className="font-display text-2xl md:text-3xl text-[var(--brand-primary)]">Lookbook</h2>
        <Link
          href="/estudio"
          className="hidden md:inline-flex items-center rounded-full bg-[var(--brand-accent)] text-white px-5 py-2.5 text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Probar mi diseño en Estudio IA ✨
        </Link>
      </div>

      <div className="flex gap-5 overflow-x-auto snap-x snap-mandatory scrollbar-hide md:grid md:grid-cols-2 md:overflow-visible md:gap-8">
        {cfg.models.map((m) => (
          <LookCard key={m.id} cfg={cfg} modelo={m.id} label={m.label} />
        ))}
      </div>

      <Link
        href="/estudio"
        className="mt-8 flex md:hidden items-center justify-center rounded-full bg-[var(--brand-accent)] text-white px-5 py-3 text-sm font-medium"
      >
        Probar mi diseño en Estudio IA ✨
      </Link>
    </section>
  );
}

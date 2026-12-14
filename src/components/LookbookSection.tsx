"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";

type Modelo = "hombre" | "mujer";
type Prenda = "franela" | "hoodie";
type Angulo = "frente" | "perfil" | "espalda";

const MODELOS: { id: Modelo; label: string }[] = [
  { id: "hombre", label: "Modelo Hombre" },
  { id: "mujer", label: "Modelo Mujer" },
];

const PRENDAS: { id: Prenda; label: string }[] = [
  { id: "franela", label: "Franela" },
  { id: "hoodie", label: "Hoodie" },
];

const ANGULOS: { id: Angulo; label: string }[] = [
  { id: "frente", label: "Frente" },
  { id: "perfil", label: "Perfil" },
  { id: "espalda", label: "Espalda" },
];

const ARTES = [
  "/mockups/artes/Arte-1.png",
  "/mockups/artes/Arte-2.png",
  "/mockups/artes/Arte-3.png",
  "/mockups/artes/Arte-4.png",
  "/mockups/artes/Arte-5.png",
  "/mockups/artes/Arte-6.png",
];

function LookCard({ modelo, label }: { modelo: Modelo; label: string }) {
  const [prenda, setPrenda] = useState<Prenda>("franela");
  const [angulo, setAngulo] = useState<Angulo>("frente");
  const [arte, setArte] = useState(ARTES[0]);

  const foto = `/modelos/${modelo}/${prenda}-${angulo}.jpeg`;
  const mostrarEstampado = angulo === "frente" || angulo === "espalda";

  return (
    <div className="shrink-0 w-[85vw] max-w-[360px] md:w-full md:max-w-none snap-center md:snap-align-none rounded-2xl overflow-hidden border border-black/5 bg-[var(--brand-bg)] hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300 ease-out">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-black/5">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${prenda}-${angulo}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <Image src={foto} alt={`${label} ${prenda} ${angulo}`} fill className="object-cover object-top" />
            {mostrarEstampado && (
              <div
                className={
                  angulo === "frente"
                    ? "absolute left-1/2 top-[30%] w-[26%] -translate-x-1/2 mix-blend-multiply opacity-90"
                    : "absolute left-1/2 top-[22%] w-[30%] -translate-x-1/2 mix-blend-multiply opacity-90"
                }
              >
                <Image src={arte} alt="Estampado DTF" width={300} height={300} className="w-full h-auto" />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="p-4 space-y-3">
        <p className="font-display text-sm text-[var(--brand-primary)]">{label}</p>

        <div className="flex gap-2">
          {PRENDAS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPrenda(p.id)}
              className={`flex-1 rounded-full py-2 text-xs font-medium transition-colors ${
                prenda === p.id
                  ? "bg-[var(--brand-primary)] text-white"
                  : "bg-black/5 text-[var(--brand-primary)]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {ANGULOS.map((a) => (
            <button
              key={a.id}
              onClick={() => setAngulo(a.id)}
              className={`flex-1 rounded-full py-2 text-xs font-medium transition-colors ${
                angulo === a.id
                  ? "bg-[var(--brand-accent)] text-white"
                  : "bg-black/5 text-[var(--brand-primary)]"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {ARTES.map((src) => (
            <button
              key={src}
              onClick={() => setArte(src)}
              className={`shrink-0 w-10 h-10 rounded-lg overflow-hidden border-2 ${
                arte === src ? "border-[var(--brand-accent)]" : "border-transparent"
              }`}
            >
              <Image src={src} alt="Arte DTF" width={40} height={40} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LookbookSection() {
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
        {MODELOS.map((m) => (
          <LookCard key={m.id} modelo={m.id} label={m.label} />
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

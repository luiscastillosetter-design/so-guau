// Lookbook config (generic, per store). Static only: no DB reads.
// Photos: /modelos/<modelo>/colores/<prenda>-<angulo>-<color>.webp, generated offline by
// scripts/tint-garments.py from the white photos. Arts: trimmed by scripts/trim-arts.py.
// Chest boxes are % of the photo (cx, cy = center; w, h = size), measured on the real photos;
// the art is fitted inside with object-contain, so tall and wide arts both stay on the chest.

export type LookbookBox = { cx: number; cy: number; w: number; h: number };
export type LookbookColor = { id: string; name: string; hex: string; dark: boolean };
export type LookbookGarment = { id: string; label: string; colors: LookbookColor[] };
export type LookbookAngle = { id: string; label: string };
/** light: optional variant for DARK garments (white ink / white outline), made by scripts/trim-arts.py */
export type LookbookArt = { id: string; src: string; light?: string };

export type LookbookConfig = {
  models: { id: string; label: string }[];
  garments: LookbookGarment[];
  angles: LookbookAngle[];
  arts: LookbookArt[];
  /** Garment colors where the print is multiplied (subtle fabric realism). Everywhere else: normal blend, full opacity. */
  multiplyOn: string[];
  /** key: `${model}/${garment}/${angle}`; angles without a box show no print */
  boxes: Record<string, LookbookBox>;
  photo: (model: string, garment: string, angle: string, color: string) => string;
};

const C = (id: string, name: string, hex: string, dark = false): LookbookColor => ({ id, name, hex, dark });
const BLANCO = C("blanco", "Blanco", "#F4F4F2");
const NEGRO = C("negro", "Negro", "#252525", true);

export const LOOKBOOK: LookbookConfig = {
  models: [
    { id: "hombre", label: "Modelo Hombre" },
    { id: "mujer", label: "Modelo Mujer" },
  ],
  garments: [
    {
      id: "franela",
      label: "Franela",
      colors: [
        BLANCO,
        NEGRO,
        C("gris", "Gris", "#ADACA9"),
        C("beige", "Beige", "#BEAC93"),
        C("azul-marino", "Azul marino", "#1D2639", true),
        C("petroleo", "Petróleo", "#2B4752", true),
        C("vinotinto", "Vinotinto", "#461D26", true),
        C("oliva", "Oliva", "#525440"),
      ],
    },
    { id: "hoodie", label: "Hoodie", colors: [BLANCO, C("negro", "Negro", "#282828", true), C("gris", "Gris", "#ACACAC")] },
  ],
  angles: [
    { id: "frente", label: "Frente" },
    { id: "perfil", label: "Perfil" },
    { id: "espalda", label: "Espalda" },
  ],
  // Arte-1: black text only -> inverted to white on dark garments. Arte-2: text + photos -> white sticker border.
  arts: [1, 2, 3, 4, 5, 6].map((n) => ({
    id: `Arte-${n}`,
    src: `/mockups/artes/trim/Arte-${n}.webp`,
    ...(n === 1 || n === 2 ? { light: `/mockups/artes/trim/Arte-${n}-claro.webp` } : {}),
  })),
  multiplyOn: ["blanco"],
  boxes: {
    "mujer/franela/frente": { cx: 50, cy: 43, w: 20, h: 16 },
    "mujer/franela/espalda": { cx: 51, cy: 44, w: 22, h: 18 },
    "mujer/hoodie/frente": { cx: 50, cy: 47, w: 24, h: 15 },
    "mujer/hoodie/espalda": { cx: 50, cy: 48, w: 30, h: 22 },
    "hombre/franela/frente": { cx: 51, cy: 42, w: 22, h: 17 },
    "hombre/franela/espalda": { cx: 50.5, cy: 42, w: 24, h: 19 },
    "hombre/hoodie/frente": { cx: 51, cy: 45, w: 24, h: 15 },
    "hombre/hoodie/espalda": { cx: 50, cy: 46, w: 32, h: 24 },
  },
  photo: (model, garment, angle, color) => `/modelos/${model}/colores/${garment}-${angle}-${color}.webp`,
};

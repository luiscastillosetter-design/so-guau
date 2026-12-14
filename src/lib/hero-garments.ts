/**
 * Prendas del hero (showroom). Config genérica y reutilizable: para otra tienda
 * basta con cambiar este arreglo (y las imágenes), no el componente.
 *
 * - side:  vista de lado, la prenda colgada en reposo en el riel.
 * - front: vista de frente (hover / selección).
 * - back:  espalda opcional. Si existe, cada toque/clic en la prenda ya de frente la gira
 *          a la espalda antes de abrir el detalle (lado -> frente -> espalda -> detalle).
 *          Si falta, se usa el frente en el detalle y el ciclo es lado -> frente -> detalle.
 * - href:  ficha de producto. Solo ponerlo si el slug existe en el catálogo.
 */
export type HeroGarment = {
  id: string;
  name: string;
  /** Clave del filtro del showroom ("franelas" | "hoodies" ...). */
  category: string;
  side: string;
  front: string;
  back?: string;
  href?: string;
  studioHref?: string;
};

const DIR = "/mockups/hero";

export const HERO_GARMENTS: HeroGarment[] = [
  { id: "franela-pug", name: "Franela Pug", category: "franelas", side: `${DIR}/franela-pug-lado.webp`, front: `${DIR}/franela-pug-frente.webp` },
  { id: "franela-gala", name: "Franela Gala", category: "franelas", side: `${DIR}/franela-gala-lado.webp`, front: `${DIR}/franela-gala-frente.webp` },
  { id: "franela-less-people", name: "Franela Less People More Dogs", category: "franelas", side: `${DIR}/franela-less-people-lado.webp`, front: `${DIR}/franela-less-people-frente.webp` },
  { id: "franela-joropo", name: "Franela Joropo Alpargato", category: "franelas", side: `${DIR}/franela-joropo-lado.webp`, front: `${DIR}/franela-joropo-frente.webp` },
  { id: "hoodie-verde", name: "Hoodie Mamá Perruna", category: "hoodies", side: `${DIR}/hoodie-verde-lado.webp`, front: `${DIR}/hoodie-verde-frente.webp`, back: `${DIR}/hoodie-verde-espalda.webp` },
  { id: "sueter-gema", name: "Suéter Gema", category: "hoodies", side: `${DIR}/sueter-gema-lado.webp`, front: `${DIR}/sueter-gema-frente.webp` },
];

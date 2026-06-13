// Definir les silhouettes de plateaux par niveau via grilles ASCII (# = tuile, . = vide).
// Chaque groupe de niveaux partage une intention de difficulte et de forme visuelle.
const BOARD_LAYOUTS = {
  1: {
    // Mobile_MMW01 / Tablette_MMW06: Grands carreaux
    base: [
      ".##########.",
      ".##########.",
      "..########..",
      "...######...",
      "..########..",
      "..########..",
      "...######...",
      ".##########.",
      ".##########."
    ],
    upper: [
      "...######...",
      "..########..",
      "...######..."
    ],
    top: []
  },
  2: {
    // Mobile_MMW02 / Tablette_MMW07: Exerce ton cerveau
    base: [
      "....####....",
      "...######...",
      "..########..",
      ".##########.",
      "..########..",
      "...######...",
      "....####...."
    ],
    upper: [
      "...######...",
      "....####...."
    ],
    top: []
  },
  3: {
    // Mobile_MMW03 / Tablette_MMW08: structure croix/anneau
    base: [
      "....##..##..",
      "..###..###..",
      "..##....##..",
      "############",
      "..##....##..",
      "..##....##..",
      "############",
      "..##....##.."
    ],
    upper: [
      "....####....",
      "...######..."
    ],
    top: []
  },
  4: {
    // Mobile_MMW04 / Tablette_MMW09: noyau compact "seniors"
    base: [
      "...######...",
      "..########..",
      ".##########.",
      ".##########.",
      ".##########.",
      "..########..",
      "...######...",
      "....####...."
    ],
    upper: [
      "...######...",
      "..########..",
      "...######..."
    ],
    top: []
  },
  5: {
    // Mobile_MMW05 / Tablette_MMW10: U + base descendante
    base: [
      "##........##",
      "##........##",
      "##..####..##",
      "############",
      ".##########.",
      "..########..",
      "...######...",
      "...######...",
      "....####...."
    ],
    upper: [
      "##........##",
      "##..####..##",
      "############"
    ],
    top: []
  },
  6: {
    // Variante "grands carreaux" plus aeree
    base: [
      ".##########.",
      "...######...",
      "..########..",
      "..########..",
      "...######...",
      "...######...",
      "..########..",
      ".##########.",
      ".##########."
    ],
    upper: [
      "...######...",
      "....####....",
      "...######..."
    ],
    top: []
  },
  7: {
    // Variante "exerce ton cerveau" plus pointue
    base: [
      ".....##.....",
      "....####....",
      "...######...",
      "..########..",
      ".##########.",
      "..########..",
      "...######...",
      "....####....",
      ".....##....."
    ],
    upper: [
      "...######...",
      "....####...."
    ],
    top: []
  },
  8: {
    // Variante croix avec bras plus longs
    base: [
      "....##..##..",
      "....##..##..",
      "############",
      "############",
      "..##....##..",
      "..##....##..",
      "############",
      "....##..##..",
      "....##..##.."
    ],
    upper: [
      "....####....",
      "...######..."
    ],
    top: []
  },
  9: {
    // Variante compacte ronde
    base: [
      "....####....",
      "...######...",
      "..########..",
      "..########..",
      "..########..",
      "..########..",
      "...######...",
      "..########..",
      "....####...."
    ],
    upper: [
      "...######...",
      "...######..."
    ],
    top: []
  },
  10: {
    // Variante U quotidienne asymetrique
    base: [
      "##........##",
      "##........##",
      "##..####..##",
      "############",
      "##########..",
      "..########..",
      "..######....",
      "...####.....",
      "....##......"
    ],
    upper: [
      "##........##",
      "############"
    ],
    top: []
  }
};

// Correspondance utilitaire entre assets de preview et niveaux logiques.
const SCREEN_TO_LEVEL = {
  1: "Mobile_MMW01.webp",
  2: "Mobile_MMW02.webp",
  3: "Mobile_MMW03.webp",
  4: "Mobile_MMW04.webp",
  5: "Mobile_MMW05.webp",
  6: "Tablette_MMW06.webp",
  7: "Tablette_MMW07.webp",
  8: "Tablette_MMW08.webp",
  9: "Tablette_MMW09.webp",
  10: "Tablette_MMW10.webp"
};

/**
 * Retourne le layout correspondant au niveau en appliquant une rotation circulaire.
 * @param {number} level
 * @returns {{base:string[], upper:string[], top:string[]}}
 */
export function getBoardLayout(level) {
  // Rotation circulaire des layouts pour supporter des niveaux superieurs au nombre de patrons.
  const size = Object.keys(BOARD_LAYOUTS).length;
  const safeLevel = Math.max(1, level);
  const normalized = ((safeLevel - 1) % size) + 1;
  return BOARD_LAYOUTS[normalized] || BOARD_LAYOUTS[1];
}

/**
 * Retourne la map brute des layouts pour inspection/debug.
 * @returns {Record<number, {base:string[], upper:string[], top:string[]}>}
 */
export function getBoardLayoutsSnapshot() {
  return BOARD_LAYOUTS;
}

/**
 * Retourne le mapping capture ecran -> niveau logique.
 * @returns {Record<number, string>}
 */
export function getBoardScreenMapping() {
  return SCREEN_TO_LEVEL;
}

/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/components/MahjongBoard.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Moteur principal du jeu Mahjong revisite: generation plateau, regles, quiz, aides et progression.
import { useEffect, useMemo, useRef, useState } from "react";
import { getBoardLayout } from "../data/boardLayouts.js";
import { getTuningProfile, PROFILE_OPTIONS } from "../data/gameTuning.js";
import {
  FEEL_MODE_BALANCE_TABLE,
  FEEL_MODE_OPTIONS,
  getStoredCalibrationOverrides
} from "../data/gameplayCalibration.js";
import { quizQuestions } from "../data/quizQuestions.js";
import CountryFlag from "./CountryFlag.jsx";
import { apiFetch } from "../services/api.js";

const devTiles = ["JS", "RE", "ND", "TS", "DB", "API", "CSS", "GIT"];

// Shuffle simple pour randomiser placements et valeurs.
/**
 * Melange un tableau en retournant une nouvelle copie.
 * @template T
 * @param {T[]} array
 * @returns {T[]}
 */
function shuffle(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

// Convertit un layout ASCII en coordonnees de slots jouables.
/**
 * Transforme des lignes ASCII en coordonnees x/y/z.
 * @param {string[]} lines
 * @param {number} [z=0]
 * @param {number} [offsetX=0]
 * @param {number} [offsetY=0]
 * @returns {{x:number,y:number,z:number}[]}
 */
function shapeToSlots(lines, z = 0, offsetX = 0, offsetY = 0) {
  const slots = [];
  for (let y = 0; y < lines.length; y += 1) {
    const row = lines[y];
    for (let x = 0; x < row.length; x += 1) {
      if (row[x] === "#") {
        slots.push({ x: x + offsetX, y: y + offsetY, z });
      }
    }
  }
  return slots;
}

/**
 * Calcule les bornes d'un nuage de slots.
 * @param {{x:number,y:number,z:number}[]} slots
 * @returns {{minX:number,maxX:number,minY:number,maxY:number}}
 */
function getSlotBounds(slots) {
  const xs = slots.map((slot) => slot.x);
  const ys = slots.map((slot) => slot.y);

  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys)
  };
}

/**
 * Indique si un slot est place en bord de silhouette.
 * @param {{x:number,y:number,z:number}} slot
 * @param {{minX:number,maxX:number,minY:number,maxY:number}} bounds
 * @returns {boolean}
 */
function isEdgeSlot(slot, bounds) {
  return slot.x === bounds.minX || slot.x === bounds.maxX || slot.y === bounds.minY || slot.y === bounds.maxY;
}

/**
 * Fait evoluer progressivement une couche en creusant des vides internes a haut niveau.
 * @param {{x:number,y:number,z:number}[]} slots
 * @param {number} level
 * @param {number} layerZ
 * @returns {{x:number,y:number,z:number}[]}
 */
function evolveLayerSlots(slots, level, layerZ) {
  if (level < 10 || slots.length < 10) {
    return slots;
  }

  const bounds = getSlotBounds(slots);
  const phase = level - 10;
  const divisor = Math.max(3, 5 - Math.floor(phase / 7));

  const evolved = slots.filter((slot) => {
    if (isEdgeSlot(slot, bounds)) {
      return true;
    }

    const carve = (slot.x * 3 + slot.y * 2 + layerZ * 5 + phase) % divisor === 0;
    return !carve;
  });

  // Garde-fou: ne pas trop vider la couche pour conserver la jouabilite.
  return evolved.length >= Math.ceil(slots.length * 0.72) ? evolved : slots;
}

/**
 * Construit une couche supplementaire partielle (non couvrante) au-dessus de la couche support.
 * @param {number} level
 * @param {{x:number,y:number,z:number}[]} supportSlots
 * @param {number} supportZ
 * @returns {{x:number,y:number,z:number}[]}
 */
function buildProgressiveCapLayer(level, supportSlots, supportZ) {
  if (level < 10 || supportSlots.length < 8) {
    return [];
  }

  const phase = level - 10;
  const bounds = getSlotBounds(supportSlots);
  const interiorSlots = supportSlots.filter((slot) => !isEdgeSlot(slot, bounds));
  const source = interiorSlots.length >= 6 ? interiorSlots : supportSlots;

  // Niveaux 11-15: motif plus dense pour renforcer la pression de jeu.
  const stride = phase <= 5 ? 2 + (phase % 2) : 2 + (phase % 3);
  const wave = phase % 5;

  let cap = source.filter(
    (slot) => (slot.x + slot.y + wave) % stride === 0 || (slot.x * 2 + slot.y + wave) % (stride + 1) === 1
  );

  // Couverture progressive: plus marquee entre 11 et 15, puis stabilisee.
  const targetCoverage =
    phase <= 5
      ? 0.46 + phase * 0.014
      : 0.5;
  const minCapTiles = level >= 11 ? 8 : 6;
  const maxCoverage = Math.max(minCapTiles, Math.floor(source.length * Math.min(targetCoverage, 0.52)));
  if (cap.length > maxCoverage) {
    cap = shuffle(cap).slice(0, maxCoverage);
  }

  if (cap.length < 4) {
    cap = source
      .filter((slot, index) => index % 2 === wave % 2)
      .slice(0, Math.max(4, Math.floor(source.length * Math.max(targetCoverage - 0.08, 0.35))));
  }

  if (cap.length < minCapTiles) {
    const missing = minCapTiles - cap.length;
    const usedKeys = new Set(cap.map((slot) => `${slot.x}-${slot.y}`));
    const fillers = shuffle(source).filter((slot) => !usedKeys.has(`${slot.x}-${slot.y}`)).slice(0, missing);
    cap = [...cap, ...fillers];
  }

  return cap.map((slot) => ({ x: slot.x, y: slot.y, z: supportZ + 1 }));
}

/**
 * Selectionne la meilleure couche support pour creer une surcouche partielle.
 * @param {{x:number,y:number,z:number}[]} baseSlots
 * @param {{x:number,y:number,z:number}[]} upperSlots
 * @param {{x:number,y:number,z:number}[]} topSlots
 * @returns {{supportSlots:{x:number,y:number,z:number}[], supportZ:number}}
 */
function pickSupportLayerForCap(baseSlots, upperSlots, topSlots) {
  if (topSlots.length >= 8) {
    return { supportSlots: topSlots, supportZ: 2 };
  }

  if (upperSlots.length >= 8) {
    return { supportSlots: upperSlots, supportZ: 1 };
  }

  return { supportSlots: baseSlots, supportZ: 0 };
}

/**
 * Genere la liste des slots d'un niveau a partir du layout.
 * @param {number} level
 * @returns {{x:number,y:number,z:number}[]}
 */
function createSlotsForLevel(level) {
  // Compose les couches base/upper/top pour produire un plateau 3D logique.
  // A partir du niveau 10, on ajoute une evolution procedurale:
  // - deformations progressives des formes
  // - surcouche partielle supplementaire pour hausser la difficulte
  const shape = getBoardLayout(level);
  const phase = Math.max(0, level - 10);
  const upperOffsetX = level >= 10 ? (phase % 3) - 1 : 0;
  const upperOffsetY = 1 + (level >= 12 ? phase % 2 : 0);
  const topOffsetX = level >= 10 ? ((phase + 1) % 5) - 2 : 0;
  const topOffsetY = 2 + (level >= 10 ? (phase + 1) % 2 : 0);

  let baseSlots = shapeToSlots(shape.base, 0);
  let upperSlots = shapeToSlots(shape.upper || [], 1, upperOffsetX, upperOffsetY);
  let topSlots = shapeToSlots(shape.top || [], 2, topOffsetX, topOffsetY);

  baseSlots = evolveLayerSlots(baseSlots, level, 0);
  upperSlots = evolveLayerSlots(upperSlots, level, 1);
  topSlots = evolveLayerSlots(topSlots, level, 2);

  const { supportSlots, supportZ } = pickSupportLayerForCap(baseSlots, upperSlots, topSlots);
  const capSlots = buildProgressiveCapLayer(level, supportSlots, supportZ);

  const slots = [...baseSlots, ...upperSlots, ...topSlots, ...capSlots];

  return slots;
}

/**
 * Compte le nombre de paires disponibles parmi les tuiles libres.
 * @param {Array<any>} allTiles
 * @returns {number}
 */
function countFreePairs(allTiles) {
  // Compte les paires actuellement jouables (tuiles normales et libres).
  const freeNormals = allTiles.filter(
    (tile) => tile.type === "normal" && !tile.removed && isTileFree(tile, allTiles)
  );
  const byValue = new Map();

  for (const tile of freeNormals) {
    byValue.set(tile.value, (byValue.get(tile.value) || 0) + 1);
  }

  let pairs = 0;
  for (const count of byValue.values()) {
    pairs += Math.floor(count / 2);
  }

  return pairs;
}

/**
 * Construit les valeurs des tuiles normales avec priorite aux doubles paires (x4).
 * @param {number} normalTileCount
 * @returns {string[]}
 */
function buildNormalValues(normalTileCount) {
  const values = [];
  let idx = 0;

  // Construction par groupes de 4 pour garantir l'effet "double paire identique".
  while (values.length + 4 <= normalTileCount) {
    const value = devTiles[idx % devTiles.length];
    values.push(value, value, value, value);
    idx += 1;
  }

  if (normalTileCount - values.length >= 2) {
    const value = devTiles[idx % devTiles.length];
    values.push(value, value);
  }

  return shuffle(values);
}

/**
 * Cree l'ensemble des tuiles (normales + quiz) pour un niveau donne.
 * @param {number} level
 * @param {import("../data/gameTuning.js").TUNING_PROFILES[keyof import("../data/gameTuning.js").TUNING_PROFILES]} tuning
 * @returns {Array<any>}
 */
function createLevelTiles(level, tuning) {
  // Genere un set de tuiles valide en imposant un minimum de paires libres initiales.
  const slots = createSlotsForLevel(level);
  const quizCount = tuning.quizCountByLevel(level);
  let normalTileCount = Math.max(slots.length - quizCount, 8);
  if (normalTileCount % 2 !== 0) {
    normalTileCount -= 1;
  }

  const minFreePairs = tuning.minFreePairsByLevel(level);
  const minFreeQuiz = Math.min(2, quizCount);

  let lastCandidate = [];

  for (let attempt = 0; attempt < 140; attempt += 1) {
    const normalValues = buildNormalValues(normalTileCount);
    const quizTiles = Array.from({ length: quizCount }).map(() => ({ value: "?", type: "quiz" }));

    // Les quizzes sont places sur zones plus accessibles (bords / couches superieures).
    const rankedSlots = [...slots].sort((a, b) => {
      const scoreA = a.z * 100 + Math.abs(a.x - 3.5);
      const scoreB = b.z * 100 + Math.abs(b.x - 3.5);
      return scoreB - scoreA;
    });

    const strongSlots = findStrongAccessibleSlots(slots).sort((a, b) => {
      const scoreA = a.z * 100 + Math.abs(a.x - 3.5);
      const scoreB = b.z * 100 + Math.abs(b.x - 3.5);
      return scoreB - scoreA;
    });

    const selectedQuizSlots = [...strongSlots];
    if (selectedQuizSlots.length < quizCount) {
      for (const slot of rankedSlots) {
        if (selectedQuizSlots.length >= quizCount) break;
        const alreadyIncluded = selectedQuizSlots.some(
          (picked) => picked.x === slot.x && picked.y === slot.y && picked.z === slot.z
        );
        if (!alreadyIncluded) {
          selectedQuizSlots.push(slot);
        }
      }
    }

    const quizSlots = selectedQuizSlots.slice(0, quizCount);
    const quizSlotKeys = new Set(quizSlots.map((slot) => `${slot.x}-${slot.y}-${slot.z}`));
    const remainingSlots = shuffle(slots).filter((slot) => !quizSlotKeys.has(`${slot.x}-${slot.y}-${slot.z}`));

    const normalTiles = normalValues.map((value) => ({ value, type: "normal" }));
    const placedNormals = normalTiles.map((tile, index) => ({
      id: crypto.randomUUID(),
      ...tile,
      ...remainingSlots[index],
      removed: false
    }));

    const placedQuizzes = quizTiles.map((tile, index) => ({
      id: crypto.randomUUID(),
      ...tile,
      ...quizSlots[index],
      removed: false
    }));

    const candidate = [...placedNormals, ...placedQuizzes];
    lastCandidate = candidate;

    const freePairs = countFreePairs(candidate);
    const freeQuizzes = candidate.filter((tile) => tile.type === "quiz" && isTileFree(tile, candidate)).length;

    if (freePairs >= minFreePairs && freeQuizzes >= minFreeQuiz) {
      return candidate;
    }
  }

  return lastCandidate;
}

/**
 * Verifie si un slot est couvert par un slot superieur.
 * @param {{x:number,y:number,z:number}} slot
 * @param {Set<string>} occupied
 * @returns {boolean}
 */
function hasSlotAbove(slot, occupied) {
  return occupied.has(`${slot.x}-${slot.y}-${slot.z + 1}`);
}

/**
 * Verifie si un slot possede un couloir lateral ouvert vers l'exterieur.
 * @param {{x:number,y:number,z:number}} slot
 * @param {Set<string>} occupied
 * @param {-1|1} direction
 * @param {number} minX
 * @param {number} maxX
 * @returns {boolean}
 */
function hasOpenSideToEdgeForSlot(slot, occupied, direction, minX, maxX) {
  let cursor = slot.x + direction;
  while (cursor >= minX && cursor <= maxX) {
    if (occupied.has(`${cursor}-${slot.y}-${slot.z}`)) {
      return false;
    }
    cursor += direction;
  }
  return true;
}

/**
 * Determine les slots fortement accessibles pour y placer des quiz.
 * @param {{x:number,y:number,z:number}[]} slots
 * @returns {{x:number,y:number,z:number}[]}
 */
function findStrongAccessibleSlots(slots) {
  const occupied = new Set(slots.map((slot) => `${slot.x}-${slot.y}-${slot.z}`));
  const xs = slots.map((slot) => slot.x);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);

  return slots.filter((slot) => {
    if (hasSlotAbove(slot, occupied)) {
      return false;
    }

    return (
      hasOpenSideToEdgeForSlot(slot, occupied, -1, minX, maxX) ||
      hasOpenSideToEdgeForSlot(slot, occupied, 1, minX, maxX)
    );
  });
}

/**
 * Determine si une tuile est libre selon la regle Mahjong simplifiee.
 * @param {any} tile
 * @param {Array<any>} allTiles
 * @returns {boolean}
 */
function isTileFree(tile, allTiles) {
  // Regle Mahjong Solitaire: une tuile est libre si :
  // 1) Aucune tuile ne la couvre (meme x,y, z superieur).
  // 2) Au moins un cote immediat (gauche ou droite) est libre.
  //
  // IMPORTANT: on cherche les voisins gauche/droite a TOUTES les couches z,
  // pas seulement la meme. En effet, le rendu visuel affiche la tuile la plus
  // haute par cellule (x,y). Une tuile a z=1 adjacente en x est donc un vrai
  // voisin visuel pour une tuile a z=0. Ignorer les autres z causait des tuiles
  // "libres" au sens algorithmique mais encerclees visuellement par des tuiles
  // de couches superieures.
  if (tile.removed) return false;

  // Etape 1: tuile couverte si quelque chose est directement au-dessus (meme x,y).
  const hasAbove = allTiles.some(
    (other) =>
      !other.removed &&
      other.z > tile.z &&
      other.x === tile.x &&
      other.y === tile.y
  );

  if (hasAbove) return false;

  // Etape 2: voisin immediat gauche (x-1, meme y, z quelconque).
  const hasLeft = allTiles.some(
    (other) =>
      !other.removed &&
      other.y === tile.y &&
      other.x === tile.x - 1
  );

  // Etape 3: voisin immediat droit (x+1, meme y, z quelconque).
  const hasRight = allTiles.some(
    (other) =>
      !other.removed &&
      other.y === tile.y &&
      other.x === tile.x + 1
  );

  // Libre si au moins un cote est degage.
  return !hasLeft || !hasRight;
}

/**
 * Tire une question adaptee au niveau courant.
 * @param {number} level
 * @returns {{question:string, options:string[], answerIndex:number, explanation:string}}
 */
function pickQuestion(level) {
  // Echantillonne une question dans la difficulte disponible pour le niveau courant.
  const pool = quizQuestions.filter((q) => q.level <= level);
  const source = pool.length ? pool : quizQuestions;
  return source[Math.floor(Math.random() * source.length)];
}

function getQuestionTheme(questionEntry) {
  const text = `${questionEntry.question} ${questionEntry.explanation}`.toLowerCase();

  if (/react|hook|component|rerender|context|usememo|useref|usestate|useeffect/.test(text)) return "react";
  if (/sql|postgres|table|index|join|transaction|query|database|base de donnees/.test(text)) return "sql";
  if (/http|api|rest|endpoint|jwt|token|cors|header|status|requete/.test(text)) return "api";
  if (/html|css|balise|selecteur|dom|accessibilite|frontend/.test(text)) return "web";
  if (/git|branch|commit|merge|pull|push|repository|depot/.test(text)) return "git";
  if (/securite|xss|injection|mfa|privilege|authent|secret|zero trust/.test(text)) return "security";
  if (/docker|ci|cd|deploiement|canary|blue-green|autoscaling|infra|orchestrateur/.test(text)) return "devops";
  if (/latence|p95|cache|performance|bundle|lazy|slo|sli|error budget/.test(text)) return "performance";
  if (/test|e2e|unitaire|integration|post-mortem|incident|observabilite|trace|logs/.test(text)) return "quality";

  return "general";
}

function getThemeTargetsForLevel(level) {
  if (level <= 2) return ["web", "react", "git", "general"];
  if (level <= 4) return ["api", "sql", "react", "web"];
  if (level <= 6) return ["sql", "api", "security", "quality"];
  if (level <= 8) return ["devops", "performance", "quality", "security"];
  return ["security", "performance", "devops", "quality"];
}

function buildQuestionPoolForLevel(level) {
  if (level <= 2) {
    return quizQuestions.filter((q) => q.level >= 1 && q.level <= 3);
  }

  if (level <= 4) {
    return quizQuestions.filter((q) => q.level >= 2 && q.level <= 5);
  }

  if (level <= 6) {
    return quizQuestions.filter((q) => q.level >= 4 && q.level <= 7);
  }

  if (level <= 8) {
    return quizQuestions.filter((q) => q.level >= 6 && q.level <= 9);
  }

  return quizQuestions.filter((q) => q.level >= 8 && q.level <= 10);
}

function pushLimitedSet(setRef, value, maxSize) {
  setRef.add(value);
  if (setRef.size <= maxSize) {
    return;
  }

  const items = Array.from(setRef);
  items.shift();
  setRef.clear();
  items.forEach((item) => setRef.add(item));
}

function pickQuestionWithoutRepeat(level, usedIds, usedThemes) {
  const scopedPool = buildQuestionPoolForLevel(level);
  const source = scopedPool.length ? scopedPool : quizQuestions;
  const freshPool = source.filter((q) => !usedIds.has(q.id));
  const targets = getThemeTargetsForLevel(level);
  const lastThemes = usedThemes.slice(-2);

  const thematicFresh = freshPool.filter((entry) => targets.includes(getQuestionTheme(entry)));
  const thematicNoRepeat = thematicFresh.filter((entry) => !lastThemes.includes(getQuestionTheme(entry)));
  const genericNoRepeat = freshPool.filter((entry) => !lastThemes.includes(getQuestionTheme(entry)));

  const candidatePool =
    thematicNoRepeat.length
      ? thematicNoRepeat
      : thematicFresh.length
        ? thematicFresh
        : genericNoRepeat.length
          ? genericNoRepeat
          : freshPool.length
            ? freshPool
            : source;

  const selected = candidatePool[Math.floor(Math.random() * candidatePool.length)] || source[0];
  const theme = getQuestionTheme(selected);

  pushLimitedSet(usedIds, selected.id, 12);
  usedThemes.push(theme);
  if (usedThemes.length > 6) {
    usedThemes.shift();
  }

  return selected;
}

/**
 * Copie superficielle des tuiles pour stocker un snapshot d'undo.
 * @param {Array<any>} allTiles
 * @returns {Array<any>}
 */
function cloneTiles(allTiles) {
  return allTiles.map((tile) => ({ ...tile }));
}

/**
 * Supprime automatiquement la tuile normale restante si elle est seule.
 * @param {Array<any>} allTiles
 * @returns {Array<any>}
 */
function removeFinalNormalOrphan(allTiles) {
  const remainingNormals = allTiles.filter((tile) => tile.type === "normal" && !tile.removed);

  if (remainingNormals.length !== 1) {
    return allTiles;
  }

  const orphanId = remainingNormals[0].id;
  return allTiles.map((tile) => (tile.id === orphanId ? { ...tile, removed: true } : tile));
}

/**
 * Selectionne la recompense de quiz selon la phase de progression.
 * @param {number} level
 * @param {number} quizRewardIndex
 * @returns {"joker"|"shuffle"|"intuition"|"undo"}
 */
function pickQuizReward(level, quizRewardIndex) {
  // Cycle de recompenses adapte a la phase de progression (debut/milieu/avance).
  const early = ["shuffle", "joker", "intuition", "shuffle", "undo"];
  const mid = ["joker", "shuffle", "intuition", "undo", "shuffle"];
  const late = ["shuffle", "intuition", "undo", "joker", "undo"];

  const table = level <= 2 ? early : level <= 4 ? mid : late;
  return table[quizRewardIndex % table.length];
}

/**
 * Definit les gains de ressources attribues au passage de niveau.
 * @param {number} nextLevel
 * @returns {{joker:number, shuffle:number, intuition:number, undo:number}}
 */
function getLevelRewardBundle(nextLevel, tuning) {
  return tuning.levelRewardBundle(nextLevel);
}

/**
 * Lit le niveau sauvegarde dans la session locale utilisateur.
 * @returns {number}
 */
function getSavedProgressLevel() {
  try {
    const rawUser = localStorage.getItem("mmw_user");
    if (!rawUser) return 1;

    const parsed = JSON.parse(rawUser);
    const progressLevel = Number(parsed?.progress?.current_level || 1);

    if (!Number.isFinite(progressLevel) || progressLevel < 1) {
      return 1;
    }

    return Math.floor(progressLevel);
  } catch {
    return 1;
  }
}

/**
 * Lit l'identifiant utilisateur courant depuis la session locale.
 * @returns {number|null}
 */
function getCurrentUserId() {
  try {
    const rawUser = localStorage.getItem("mmw_user");
    if (!rawUser) return null;

    const parsed = JSON.parse(rawUser);
    const userId = Number(parsed?.id);
    return Number.isFinite(userId) ? userId : null;
  } catch {
    return null;
  }
}

/**
 * Restaure un etat de partie en cours depuis localStorage (par utilisateur).
 * @returns {{ level:number, score:number, jokerPairs:number, shuffleTokens:number, intuitionTokens:number, undoTokens:number }|null}
 */
function getSavedPlayState() {
  try {
    const rawState = localStorage.getItem("mmw_play_state");
    if (!rawState) return null;

    const saved = JSON.parse(rawState);
    const userId = getCurrentUserId();
    if (!userId || Number(saved?.userId) !== userId) {
      return null;
    }

    return {
      level: Math.max(1, Number(saved.level) || 1),
      score: Math.max(0, Number(saved.score) || 0),
      jokerPairs: Math.max(0, Number(saved.jokerPairs) || 0),
      shuffleTokens: Math.max(0, Number(saved.shuffleTokens) || 0),
      intuitionTokens: Math.max(0, Number(saved.intuitionTokens) || 0),
      undoTokens: Math.max(0, Number(saved.undoTokens) || 0)
    };
  } catch {
    return null;
  }
}

/**
 * Construit l'etat de demarrage du plateau (resume local + fallback progression).
 * @returns {{ level:number, score:number, jokerPairs:number, shuffleTokens:number, intuitionTokens:number, undoTokens:number }}
 */
function getInitialPlayState() {
  const savedPlayState = getSavedPlayState();
  if (savedPlayState) {
    return savedPlayState;
  }

  return {
    level: getSavedProgressLevel(),
    score: 0,
    jokerPairs: 1,
    shuffleTokens: 2,
    intuitionTokens: 1,
    undoTokens: 1
  };
}

/**
 * Cree les stats runtime d'un niveau pour combos, erreurs et bonus.
 * @returns {{ matches:number, mismatches:number, blockedClicks:number, quizWrong:number, aidsUsed:number }}
 */
function createLevelRuntimeStats() {
  return {
    matches: 0,
    mismatches: 0,
    blockedClicks: 0,
    quizWrong: 0,
    aidsUsed: 0
  };
}

function getGamePhase(level) {
  if (level <= 4) return "early";
  if (level <= 9) return "mid";
  return "late";
}

function getDifficultyIndicator(level, profileId, feelMode) {
  const safeLevel = Math.max(1, Math.floor(level));
  const baseStars = safeLevel <= 2 ? 1 : safeLevel <= 4 ? 2 : safeLevel <= 6 ? 3 : safeLevel <= 8 ? 4 : 5;

  const profileOffset = profileId === "casual" ? -1 : profileId === "hardcore" ? 1 : 0;
  const feelOffset = feelMode === "pro" ? 1 : feelMode === "zen" ? -1 : 0;
  const stars = Math.max(1, Math.min(5, baseStars + profileOffset + feelOffset));

  const labels = {
    1: "Tres doux",
    2: "Accessible",
    3: "Intermediaire",
    4: "Soutenu",
    5: "Expert"
  };

  return {
    stars,
    label: labels[stars] || "Intermediaire",
    starsText: `${"★".repeat(stars)}${"☆".repeat(5 - stars)}`,
    levelProgress: Math.min(100, Math.max(10, Math.round((safeLevel / 10) * 100)))
  };
}

function getProfileCalibrationScale(profileId) {
  if (profileId === "casual") {
    return {
      comboThresholdOffset: -1,
      comboBoostScale: 1.06,
      errorPenaltyScale: 0.86,
      aidLockOffset: -1,
      perfTimeScale: 1.12,
      perfErrorsOffset: 1,
      perfAidsOffset: 1,
      bonusScale: 1.08,
      bonusCapScale: 1.1
    };
  }

  if (profileId === "hardcore") {
    return {
      comboThresholdOffset: 1,
      comboBoostScale: 0.9,
      errorPenaltyScale: 1.18,
      aidLockOffset: 0,
      perfTimeScale: 0.9,
      perfErrorsOffset: -1,
      perfAidsOffset: -1,
      bonusScale: 0.94,
      bonusCapScale: 0.95
    };
  }

  return {
    comboThresholdOffset: 0,
    comboBoostScale: 1,
    errorPenaltyScale: 1,
    aidLockOffset: 0,
    perfTimeScale: 1,
    perfErrorsOffset: 0,
    perfAidsOffset: 0,
    bonusScale: 1,
    bonusCapScale: 1
  };
}

function buildBalanceForPhase(base, profileId) {
  const scale = getProfileCalibrationScale(profileId);

  return {
    comboThreshold: Math.max(2, Math.min(7, base.comboThreshold + scale.comboThresholdOffset)),
    comboBoostStep: Math.max(6, Math.round(base.comboBoostStep * scale.comboBoostScale)),
    comboBoostCap: Math.max(42, Math.round(base.comboBoostCap * scale.comboBoostScale)),
    errorPenaltySeconds: Math.max(5, Math.round(base.errorPenaltySeconds * scale.errorPenaltyScale)),
    aidLockTurns: Math.max(1, Math.min(3, base.aidLockTurns + scale.aidLockOffset)),
    performanceMaxSeconds: Math.max(110, Math.round(base.performanceMaxSeconds * scale.perfTimeScale)),
    performanceMaxErrors: Math.max(1, Math.min(4, base.performanceMaxErrors + scale.perfErrorsOffset)),
    performanceMaxAids: Math.max(0, Math.min(4, base.performanceMaxAids + scale.perfAidsOffset)),
    bonusBase: Math.max(90, Math.round(base.bonusBase * scale.bonusScale)),
    bonusPerCombo: Math.max(8, Math.round(base.bonusPerCombo * scale.bonusScale)),
    bonusCap: Math.max(160, Math.round(base.bonusCap * scale.bonusCapScale))
  };
}

/**
 * Composant principal du plateau Mahjong interactif.
 * @returns {JSX.Element}
 */
export default function MahjongBoard({
  gameMode = "online",
  theme = "classic",
  country = null,
  themeVars = undefined,
  onTournamentProgress = undefined
}) {
  // Etats de partie: progression, score, aides, historique et UI contextuelle.
  const initialPlayState = getInitialPlayState();
  const isWorldCupMode = theme === "worldcup" || String(gameMode).startsWith("wc_");
  const bestLocalStorageKey = isWorldCupMode ? "mmw_best_local_worldcup" : "mmw_best_local";
  const [profileId, setProfileId] = useState(() => localStorage.getItem("mmw_tuning_profile") || "standard");
  const [feelMode, setFeelMode] = useState(() => localStorage.getItem("mmw_feel_mode") || "balanced");
  const [calibrationOverrides, setCalibrationOverrides] = useState(() => getStoredCalibrationOverrides());
  const activeTuning = useMemo(() => getTuningProfile(profileId), [profileId]);
  const [level, setLevel] = useState(() => initialPlayState.level);
  const [tiles, setTiles] = useState(() => {
    const initialProfile = localStorage.getItem("mmw_tuning_profile") || "standard";
    const initialLevel = initialPlayState.level;
    return createLevelTiles(initialLevel, getTuningProfile(initialProfile));
  });
  const [selected, setSelected] = useState([]);
  const [score, setScore] = useState(() => initialPlayState.score);
  const [jokerPairs, setJokerPairs] = useState(() => initialPlayState.jokerPairs);
  const [shuffleTokens, setShuffleTokens] = useState(() => initialPlayState.shuffleTokens);
  const [intuitionTokens, setIntuitionTokens] = useState(() => initialPlayState.intuitionTokens);
  const [undoTokens, setUndoTokens] = useState(() => initialPlayState.undoTokens);
  const [history, setHistory] = useState([]);
  const [hintedIds, setHintedIds] = useState([]);
  const [quizRewardIndex, setQuizRewardIndex] = useState(0);
  const [message, setMessage] = useState(
    isWorldCupMode
      ? `Mode Mondial actif: joue pour ${country?.name || "ton pays"} et grimpe au podium des nations.`
      : "Trouve les paires pour vider la map."
  );
  const [quiz, setQuiz] = useState(null);
  const [syncMessage, setSyncMessage] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSubmittedLevel, setLastSubmittedLevel] = useState(0);
  const [levelPulse, setLevelPulse] = useState(false);
  const [comboCount, setComboCount] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [errorStreak, setErrorStreak] = useState(0);
  const [lockedAidTurns, setLockedAidTurns] = useState(0);
  const [levelPenaltySeconds, setLevelPenaltySeconds] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [dangerFlash, setDangerFlash] = useState(false);
  const [lastLevelAward, setLastLevelAward] = useState(null);
  const [levelTransitionLabel, setLevelTransitionLabel] = useState("");
  const [focusMapMode, setFocusMapMode] = useState(true);
  const autoShuffleRef = useRef(false);
  const orphanResolvedRef = useRef(false);
  const endgameRescueRef = useRef(false);
  const askedQuestionIdsRef = useRef(new Set());
  const askedQuestionThemesRef = useRef([]);
  const levelStatsRef = useRef(createLevelRuntimeStats());
  const audioContextRef = useRef(null);
  const victoryCelebratedLevelRef = useRef(0);
  const levelStartRef = useRef(null);
  const timerStartedRef = useRef(false);
  const levelSyncPromiseRef = useRef(null);
  const boardScrollRef = useRef(null);
  const [tileSizePx, setTileSizePx] = useState(36);
  const phaseName = getGamePhase(level);
  const difficultyIndicator = useMemo(
    () => getDifficultyIndicator(level, profileId, feelMode),
    [level, profileId, feelMode]
  );
  const calibrationByPhase = useMemo(() => {
    const modeTable = FEEL_MODE_BALANCE_TABLE[feelMode] || FEEL_MODE_BALANCE_TABLE.balanced;
    const modeOverrides = feelMode === "pro" ? null : calibrationOverrides?.[feelMode];

    function mergePhase(phaseNameKey) {
      const base = modeTable[phaseNameKey];
      const phaseOverride = modeOverrides?.[phaseNameKey];
      if (!phaseOverride) return base;
      return { ...base, ...phaseOverride };
    }

    return {
      early: buildBalanceForPhase(mergePhase("early"), profileId),
      mid: buildBalanceForPhase(mergePhase("mid"), profileId),
      late: buildBalanceForPhase(mergePhase("late"), profileId)
    };
  }, [calibrationOverrides, feelMode, profileId]);
  const gameplayBalance = calibrationByPhase[phaseName] || calibrationByPhase.mid;
  const feelLabel = FEEL_MODE_OPTIONS.find((item) => item.id === feelMode)?.label || "Equilibre";
  const comboMeterCap = 10;
  const comboMeterPercent = Math.min((comboCount / comboMeterCap) * 100, 100);
  const streakToPenaltyPercent = Math.min((errorStreak / 3) * 100, 100);
  const penaltyClockText = levelPenaltySeconds > 0 ? `+${levelPenaltySeconds}s` : "Aucune";
  const isMilestoneLevel = level > 0 && level % 5 === 0;
  const isBossClearLevel = level === 10;

  const remainingNormal = useMemo(
    () => tiles.filter((tile) => tile.type === "normal" && !tile.removed).length,
    [tiles]
  );

  const hasFreePair = useMemo(() => countFreePairs(tiles) > 0, [tiles]);

  const isDeadlocked = remainingNormal > 0 && !hasFreePair;

  const activeTiles = useMemo(() => tiles.filter((tile) => !tile.removed), [tiles]);

  const visibleByCell = useMemo(() => {
    const topTiles = new Map();
    for (const tile of activeTiles) {
      const key = `${tile.x}-${tile.y}`;
      const current = topTiles.get(key);
      if (!current || tile.z > current.z) {
        topTiles.set(key, tile);
      }
    }
    return topTiles;
  }, [activeTiles]);

  const stackCountByCell = useMemo(() => {
    const stacks = new Map();
    for (const tile of activeTiles) {
      const key = `${tile.x}-${tile.y}`;
      stacks.set(key, (stacks.get(key) || 0) + 1);
    }
    return stacks;
  }, [activeTiles]);

  const boardBounds = useMemo(() => {
    const xs = tiles.map((tile) => tile.x);
    const ys = tiles.map((tile) => tile.y);

    return {
      minX: Math.min(...xs),
      maxX: Math.max(...xs),
      minY: Math.min(...ys),
      maxY: Math.max(...ys)
    };
  }, [tiles]);

  const columnCount = boardBounds.maxX - boardBounds.minX + 1;

  useEffect(() => {
    const boardHost = boardScrollRef.current;
    if (!boardHost || columnCount <= 0) {
      return undefined;
    }

    function updateTileSize() {
      const availableWidth = Math.max(0, boardHost.clientWidth - 16);
      const gap = window.matchMedia("(min-width: 640px)").matches ? 6 : 3;
      const raw = Math.floor((availableWidth - gap * (columnCount - 1)) / columnCount);
      const next = Math.max(24, Math.min(64, raw));
      setTileSizePx(next);
    }

    updateTileSize();

    let observer;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateTileSize);
      observer.observe(boardHost);
    }

    window.addEventListener("resize", updateTileSize);

    return () => {
      window.removeEventListener("resize", updateTileSize);
      if (observer) {
        observer.disconnect();
      }
    };
  }, [columnCount, level]);

  const bestLocalScore = Number(localStorage.getItem(bestLocalStorageKey) || 0);
  const profileLabel =
    PROFILE_OPTIONS.find((profile) => profile.id === profileId)?.label || "Standard";
  const profileThemeClass = `profile-pill profile-pill-${profileId}`;

  useEffect(() => {
    localStorage.setItem("mmw_tuning_profile", profileId);
  }, [profileId]);

  useEffect(() => {
    localStorage.setItem("mmw_feel_mode", feelMode);
  }, [feelMode]);

  useEffect(() => {
    if (typeof onTournamentProgress !== "function") {
      return;
    }

    onTournamentProgress({ score, level });
  }, [level, onTournamentProgress, score]);

  useEffect(() => {
    function refreshCalibrationOverrides() {
      setCalibrationOverrides(getStoredCalibrationOverrides());
    }

    window.addEventListener("mmw-calibration-updated", refreshCalibrationOverrides);
    window.addEventListener("storage", refreshCalibrationOverrides);
    return () => {
      window.removeEventListener("mmw-calibration-updated", refreshCalibrationOverrides);
      window.removeEventListener("storage", refreshCalibrationOverrides);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!timerStartedRef.current || !levelStartRef.current) {
        setElapsedSeconds(levelPenaltySeconds);
        return;
      }

      const baseElapsed = Math.max(1, Math.floor((Date.now() - levelStartRef.current) / 1000));
      setElapsedSeconds(baseElapsed + levelPenaltySeconds);
    }, 1000);

    return () => clearInterval(timer);
  }, [levelPenaltySeconds]);

  useEffect(() => {
    const userId = getCurrentUserId();
    if (!userId) return;

    localStorage.setItem(
      "mmw_play_state",
      JSON.stringify({
        userId,
        level,
        score,
        jokerPairs,
        shuffleTokens,
        intuitionTokens,
        undoTokens,
        updatedAt: Date.now()
      })
    );
  }, [level, score, jokerPairs, shuffleTokens, intuitionTokens, undoTokens]);

  useEffect(() => {
    // Effet visuel temporaire des tuiles suggerees par l'intuition.
    if (!hintedIds.length) return undefined;

    const timer = setTimeout(() => setHintedIds([]), 3500);
    return () => clearTimeout(timer);
  }, [hintedIds]);

  useEffect(() => {
    // Reset des marqueurs a chaque niveau.
    levelStartRef.current = null;
    timerStartedRef.current = false;
    autoShuffleRef.current = false;
    orphanResolvedRef.current = false;
    endgameRescueRef.current = false;
    askedQuestionIdsRef.current.clear();
    askedQuestionThemesRef.current = [];
    levelStatsRef.current = createLevelRuntimeStats();
    setComboCount(0);
    setBestCombo(0);
    setErrorStreak(0);
    setLockedAidTurns(0);
    setLevelPenaltySeconds(0);
    setElapsedSeconds(0);
    setDangerFlash(false);
    setLastLevelAward(null);
    setLevelPulse(true);

    const timer = setTimeout(() => setLevelPulse(false), 1200);
    return () => clearTimeout(timer);
  }, [level]);

  useEffect(() => {
    // Filet de securite: si une seule tuile normale reste, on la retire pour eviter un soft-lock.
    // Important: ignorer le statut quiz ici, car on doit toujours pouvoir nettoyer une orpheline finale.
    if (remainingNormal !== 1 || orphanResolvedRef.current) return;

    const orphan = tiles.find((tile) => tile.type === "normal" && !tile.removed);
    if (!orphan) return;

    orphanResolvedRef.current = true;
    setTiles((prev) => prev.map((tile) => (tile.id === orphan.id ? { ...tile, removed: true } : tile)));
    setScore((prev) => {
      const next = prev + 80;
      persistBest(next);
      return next;
    });
    setMessage("Tuile orpheline retiree automatiquement: niveau valide.");
  }, [remainingNormal, tiles]);

  useEffect(() => {
    // Auto-melange de securite pour eviter un soft-lock sur plateau bloque.
    // Important: ne pas bloquer si un quiz est actif (il se fermera et revelera l'etat reel).
    if (!isDeadlocked) {
      autoShuffleRef.current = false;
      return;
    }

    if (autoShuffleRef.current) return;
    autoShuffleRef.current = true;

    // Attendre 500ms pour laisser fermer le quiz s'il est en cours.
    const timer = setTimeout(() => {
      // Verifier a nouveau que le plateau est toujours bloque (au cas ou le quiz s'est ferme).
      reshuffleBoard(true);
    }, quiz ? 500 : 0);

    return () => clearTimeout(timer);
  }, [isDeadlocked, quiz]);

  useEffect(() => {
    // Filet de securite final: si le plateau est encore bloque en fin de niveau,
    // on retire les dernieres tuiles normales pour eviter tout blocage definitif.
    if (!isDeadlocked || remainingNormal > 2 || endgameRescueRef.current) return;

    const stuckNormals = tiles.filter((tile) => tile.type === "normal" && !tile.removed);
    if (!stuckNormals.length) return;

    endgameRescueRef.current = true;
    const stuckIds = new Set(stuckNormals.map((tile) => tile.id));

    setTiles((prev) =>
      prev.map((tile) => (stuckIds.has(tile.id) ? { ...tile, removed: true } : tile))
    );
    setScore((prev) => {
      const next = prev + stuckNormals.length * 60;
      persistBest(next);
      return next;
    });
    setMessage("Blocage de fin de niveau detecte: tuiles restantes retirees automatiquement.");
  }, [isDeadlocked, remainingNormal, tiles]);

  useEffect(() => {
    if (remainingNormal !== 0) {
      return;
    }

    if (victoryCelebratedLevelRef.current === level) {
      return;
    }

    victoryCelebratedLevelRef.current = level;
    playLevelUpFanfare({ milestone: level % 5 === 0, boss: level === 10 });
  }, [remainingNormal, level]);

  useEffect(() => {
    if (remainingNormal !== 0 || lastSubmittedLevel === level) {
      return undefined;
    }

    let cancelled = false;

    async function submitLevelScore() {
      const synced = await syncProgress({ reason: "level-complete" });
      if (!cancelled && synced) {
        setLastSubmittedLevel(level);
      }
    }

    submitLevelScore();

    return () => {
      cancelled = true;
    };
  }, [
    lastSubmittedLevel,
    level,
    remainingNormal,
    score,
    levelPenaltySeconds,
    jokerPairs,
    shuffleTokens,
    intuitionTokens,
    undoTokens
  ]);

  async function syncProgress({ reason = "manual" } = {}) {
    if (reason === "level-complete" && levelSyncPromiseRef.current) {
      return levelSyncPromiseRef.current;
    }

    const performSync = async () => {
    const token = localStorage.getItem("mmw_token");
    if (!token) {
      setSyncMessage("Connecte-toi pour sauvegarder score et profil.");
      return false;
    }

    setIsSyncing(true);

    try {
      const baseElapsed =
        timerStartedRef.current && levelStartRef.current
          ? Math.max(1, Math.floor((Date.now() - levelStartRef.current) / 1000))
          : 0;
      const elapsedSeconds = Math.max(
        1,
        baseElapsed + levelPenaltySeconds
      );

      await apiFetch("/games", {
        method: "POST",
        body: JSON.stringify({
          mode: gameMode,
          levelReached: level,
          score,
          durationSeconds: elapsedSeconds,
          rewardInventory: {
            joker: jokerPairs,
            shuffle: shuffleTokens,
            intuition: intuitionTokens,
            undo: undoTokens
          }
        })
      });

      // Rehydrate le profil local pour afficher la progression a jour partout.
      const me = await apiFetch("/auth/me");
      if (me?.user) {
        localStorage.setItem("mmw_user", JSON.stringify(me.user));
        window.dispatchEvent(new Event("mmw-auth-changed"));
      }

      window.dispatchEvent(new Event("mmw-leaderboard-updated"));

      setSyncMessage(
        reason === "manual"
          ? "Progression sauvegardee avec succes."
          : "Score synchronise avec le classement en ligne."
      );
      return true;
    } catch {
      setSyncMessage("Synchronisation du score indisponible pour ce niveau.");
      return false;
    } finally {
      setIsSyncing(false);
    }
    };

    if (reason !== "level-complete") {
      return performSync();
    }

    levelSyncPromiseRef.current = performSync().finally(() => {
      levelSyncPromiseRef.current = null;
    });

    return levelSyncPromiseRef.current;
  }

  async function goToNextLevel() {
    // Transition de niveau + recompenses de ressources gameplay.
    if (lastSubmittedLevel !== level) {
      const synced = await syncProgress({ reason: "level-complete" });
      if (synced) {
        setLastSubmittedLevel(level);
      }
    }

    const levelStats = levelStatsRef.current;
    const totalErrors = levelStats.mismatches + levelStats.quizWrong + levelStats.blockedClicks;
    const fastAndClean =
      elapsedSeconds <= gameplayBalance.performanceMaxSeconds &&
      totalErrors <= gameplayBalance.performanceMaxErrors &&
      levelStats.aidsUsed <= gameplayBalance.performanceMaxAids;

    if (fastAndClean) {
      const comboBonus = Math.min(
        gameplayBalance.bonusBase + Math.min(bestCombo, 10) * gameplayBalance.bonusPerCombo,
        gameplayBalance.bonusCap
      );
      setScore((prev) => {
        const next = prev + comboBonus;
        persistBest(next);
        return next;
      });
      setJokerPairs((prev) => prev + 1);
      setLastLevelAward(`Recompense performance: +${comboBonus} pts et +1 joker (rapidite + precision).`);
    } else {
      setLastLevelAward(null);
    }

    const nextLevel = level + 1;
    const reward = getLevelRewardBundle(nextLevel, activeTuning);

    setLevelTransitionLabel(`Niveau ${nextLevel} debloque`);
    setTimeout(() => setLevelTransitionLabel(""), 1700);
    playLevelUpFanfare();

    setLevel(nextLevel);
    setTiles(createLevelTiles(nextLevel, activeTuning));
    setSelected([]);
    setHintedIds([]);
    setHistory([]);
    setJokerPairs((prev) => prev + reward.joker);
    setShuffleTokens((prev) => prev + reward.shuffle);
    setIntuitionTokens((prev) => prev + reward.intuition);
    setUndoTokens((prev) => prev + reward.undo);
    setSyncMessage("");
    setMessage(
      `Niveau superieur: +${reward.shuffle} melange, +${reward.joker} joker, +${reward.intuition} intuition, +${reward.undo} reprise.`
    );
  }

  function pushHistorySnapshot() {
    // Snapshot pour l'action "Reprendre" (undo) avec ressources incluses.
    setHistory((prev) => [
      ...prev,
      {
        tiles: cloneTiles(tiles),
        score,
        jokerPairs,
        shuffleTokens,
        intuitionTokens,
        undoTokens
      }
    ].slice(-16));
  }

  function persistBest(nextScore) {
    const best = Number(localStorage.getItem(bestLocalStorageKey) || 0);
    if (nextScore > best) {
      localStorage.setItem(bestLocalStorageKey, String(nextScore));
    }
  }

  function playTileClack(intensity = 1) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioContextRef.current) {
        audioContextRef.current = new AudioCtx();
      }

      const ctx = audioContextRef.current;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(460 + intensity * 60, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.04, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    } catch {
      // Son non critique: on ignore silencieusement en cas de blocage navigateur.
    }
  }

  function playLevelUpFanfare({ milestone = false, boss = false } = {}) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioContextRef.current) {
        audioContextRef.current = new AudioCtx();
      }

      const ctx = audioContextRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      const now = ctx.currentTime;
      const master = ctx.createGain();

      const peakGain = boss ? 0.13 : milestone ? 0.11 : 0.085;
      const totalDuration = boss ? 2.7 : milestone ? 2.4 : 2.05;

      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(peakGain, now + 0.04);
      master.gain.exponentialRampToValueAtTime(0.0001, now + totalDuration);
      master.connect(ctx.destination);

      const notes = boss
        ? [392, 523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093]
        : milestone
        ? [523.25, 659.25, 783.99, 1046.5, 1174.66, 1318.51, 1567.98]
        : [523.25, 659.25, 783.99, 1046.5, 987.77, 1174.66];
      notes.forEach((frequency, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const noteTime = now + index * (boss ? 0.13 : milestone ? 0.145 : 0.17);

        osc.type = "triangle";
        osc.frequency.setValueAtTime(frequency, noteTime);
        gain.gain.setValueAtTime(0.0001, noteTime);
        gain.gain.exponentialRampToValueAtTime(boss ? 0.5 : milestone ? 0.46 : 0.4, noteTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + (boss ? 0.4 : milestone ? 0.34 : 0.3));

        osc.connect(gain);
        gain.connect(master);
        osc.start(noteTime);
        osc.stop(noteTime + (boss ? 0.46 : milestone ? 0.4 : 0.34));
      });

      const shimmer = ctx.createOscillator();
      const shimmerGain = ctx.createGain();
      shimmer.type = "sine";
      shimmer.frequency.setValueAtTime(boss ? 1567.98 : milestone ? 1396.91 : 1318.5, now + 0.12);
      shimmer.frequency.exponentialRampToValueAtTime(boss ? 2637.02 : milestone ? 1975.53 : 1760, now + (boss ? 1.9 : milestone ? 1.35 : 1.12));
      shimmerGain.gain.setValueAtTime(0.0001, now + 0.08);
      shimmerGain.gain.exponentialRampToValueAtTime(boss ? 0.22 : milestone ? 0.18 : 0.14, now + 0.28);
      shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + (boss ? 2.4 : milestone ? 1.9 : 1.6));
      shimmer.connect(shimmerGain);
      shimmerGain.connect(master);
      shimmer.start(now + 0.08);
      shimmer.stop(now + (boss ? 2.45 : milestone ? 1.95 : 1.65));

      const impact = ctx.createOscillator();
      const impactGain = ctx.createGain();
      impact.type = "sine";
      impact.frequency.setValueAtTime(190, now);
      impact.frequency.exponentialRampToValueAtTime(82, now + 0.16);
      impactGain.gain.setValueAtTime(0.0001, now);
      impactGain.gain.exponentialRampToValueAtTime(boss ? 0.34 : milestone ? 0.28 : 0.2, now + 0.015);
      impactGain.gain.exponentialRampToValueAtTime(0.0001, now + (boss ? 0.4 : milestone ? 0.32 : 0.24));
      impact.connect(impactGain);
      impactGain.connect(master);
      impact.start(now);
      impact.stop(now + (boss ? 0.42 : milestone ? 0.34 : 0.26));

      const tail = ctx.createOscillator();
      const tailGain = ctx.createGain();
      tail.type = "triangle";
      tail.frequency.setValueAtTime(698.46, now + (boss ? 1.2 : milestone ? 1.05 : 1.1));
      tail.frequency.exponentialRampToValueAtTime(boss ? 1396.91 : milestone ? 1174.66 : 987.77, now + (boss ? 2.45 : milestone ? 2.05 : 1.85));
      tailGain.gain.setValueAtTime(0.0001, now + (boss ? 1.16 : milestone ? 1.02 : 1.08));
      tailGain.gain.exponentialRampToValueAtTime(boss ? 0.28 : milestone ? 0.22 : 0.16, now + (boss ? 1.34 : milestone ? 1.2 : 1.24));
      tailGain.gain.exponentialRampToValueAtTime(0.0001, now + (boss ? 2.66 : milestone ? 2.28 : 1.98));
      tail.connect(tailGain);
      tailGain.connect(master);
      tail.start(now + (boss ? 1.16 : milestone ? 1.02 : 1.08));
      tail.stop(now + (boss ? 2.7 : milestone ? 2.32 : 2.02));
    } catch {
      // Son non critique: on ignore silencieusement en cas de blocage navigateur.
    }
  }

  function consumeLockedAidTurn() {
    setLockedAidTurns((prev) => Math.max(prev - 1, 0));
  }

  function registerError(messageText, kind = "mismatch") {
    if (kind === "blocked") {
      levelStatsRef.current.blockedClicks += 1;
    } else if (kind === "quiz") {
      levelStatsRef.current.quizWrong += 1;
    } else {
      levelStatsRef.current.mismatches += 1;
    }

    setComboCount(0);
    setErrorStreak((prev) => {
      const next = prev + 1;

      if (next >= 3) {
        setDangerFlash(true);
        setTimeout(() => setDangerFlash(false), 900);
        setLevelPenaltySeconds((penalty) => penalty + gameplayBalance.errorPenaltySeconds);
        setLockedAidTurns((turns) => Math.max(turns, gameplayBalance.aidLockTurns));
        setMessage(
          `${messageText} Serie de 3 erreurs: +${gameplayBalance.errorPenaltySeconds}s de penalite et aides bloquees pendant ${gameplayBalance.aidLockTurns} tour(s).`
        );
        return 0;
      }

      setMessage(messageText);
      return next;
    });
  }

  function resolveMatch(a, b) {
    // Validation de paire: gain score si egalite, penalite sinon.
    if (a.value === b.value) {
      pushHistorySnapshot();
      levelStatsRef.current.matches += 1;
      const nextCombo = comboCount + 1;
      const comboBoost =
        nextCombo >= gameplayBalance.comboThreshold
          ? Math.min(nextCombo * gameplayBalance.comboBoostStep, gameplayBalance.comboBoostCap)
          : 0;
      const nextScore = score + activeTuning.matchScoreGain(level) + comboBoost;
      setScore(nextScore);
      persistBest(nextScore);
      setComboCount(nextCombo);
      setBestCombo((prev) => Math.max(prev, nextCombo));
      setErrorStreak(0);
      setTiles((prev) =>
        removeFinalNormalOrphan(
          prev.map((tile) =>
            tile.id === a.id || tile.id === b.id ? { ...tile, removed: true } : tile
          )
        )
      );
      playTileClack(nextCombo >= gameplayBalance.comboThreshold ? 1.35 : 1);
      if (lockedAidTurns > 0) {
        consumeLockedAidTurn();
      }
      setMessage(nextCombo >= gameplayBalance.comboThreshold ? `Combo x${nextCombo} !` : "Bonne paire !");
    } else {
      const mismatchPenalty = activeTuning.mismatchPenalty(level);
      setScore((prev) => Math.max(prev - mismatchPenalty, 0));
      registerError("Pas la meme tuile, reessaie.", "mismatch");
      if (lockedAidTurns > 0) {
        consumeLockedAidTurn();
      }
    }
    setSelected([]);
  }

  function handleTileClick(tile) {
    // Gestion clic tuile: verification liberte, quiz, selection, puis tentative de paire.
    if (!timerStartedRef.current) {
      timerStartedRef.current = true;
      levelStartRef.current = Date.now();
    }

    if (quiz || selected.find((item) => item.id === tile.id) || tile.removed) return;

    const free = isTileFree(tile, tiles);
    if (!free) {
      registerError("Tuile bloquee: elle doit etre libre sur un cote et sans tuile au-dessus.", "blocked");
      return;
    }

    if (tile.type === "quiz") {
      pushHistorySnapshot();
      const nextQuestion = pickQuestionWithoutRepeat(level, askedQuestionIdsRef.current, askedQuestionThemesRef.current);
      askedQuestionIdsRef.current.add(nextQuestion.id);
      setQuiz(nextQuestion);
      setTiles((prev) =>
        removeFinalNormalOrphan(
          prev.map((item) => (item.id === tile.id ? { ...item, removed: true } : item))
        )
      );
      setMessage("Tuile quiz activee: reponds bien pour gagner un joker double paire.");
      return;
    }

    if (selected.length === 0) {
      setSelected([tile]);
      return;
    }

    const first = selected[0];
    resolveMatch(first, tile);
  }

  function handleQuizAnswer(index) {
    // Bonne reponse => ressource; mauvaise reponse => score - feedback explicatif.
    if (!quiz) return;

    if (index === quiz.answerIndex) {
      const reward = pickQuizReward(level, quizRewardIndex);

      if (reward === "joker") {
        setJokerPairs((prev) => prev + 1);
      } else if (reward === "shuffle") {
        setShuffleTokens((prev) => prev + 1);
      } else if (reward === "intuition") {
        setIntuitionTokens((prev) => prev + 1);
      } else {
        setUndoTokens((prev) => prev + 1);
      }

      setQuizRewardIndex((prev) => prev + 1);
      setErrorStreak(0);
      if (lockedAidTurns > 0) {
        consumeLockedAidTurn();
      }
      setMessage(`Bonne reponse ! Gain: ${reward}.`);
    } else {
      const wrongQuizPenalty = activeTuning.wrongQuizPenalty(level);
      setScore((prev) => Math.max(prev - wrongQuizPenalty, 0));
      registerError(`Mauvaise reponse. Bonne reponse: ${quiz.options[quiz.answerIndex]}. ${quiz.explanation}`, "quiz");
      if (lockedAidTurns > 0) {
        consumeLockedAidTurn();
      }
    }

    setQuiz(null);
  }

  function useJoker() {
    // Retire automatiquement une paire libre (consomme un joker).
    if (lockedAidTurns > 0) {
      setMessage(`Aides verrouillees encore ${lockedAidTurns} tour(s) apres la serie d'erreurs.`);
      return;
    }

    if (!jokerPairs) return;

    const map = new Map();
    for (const tile of tiles) {
      if (!isTileFree(tile, tiles)) continue;
      if (tile.type !== "normal") continue;
      if (tile.removed) continue;
      const key = tile.value;
      const list = map.get(key) || [];
      list.push(tile);
      map.set(key, list);
    }

    const pair = [...map.values()].find((list) => list.length >= 2);
    if (!pair) {
      setMessage("Aucune paire disponible pour le joker.");
      return;
    }

    pushHistorySnapshot();
    const [a, b] = pair;
    const nextScore = score + 200;
    setScore(nextScore);
    persistBest(nextScore);
    setJokerPairs((prev) => prev - 1);
    levelStatsRef.current.aidsUsed += 1;
    setTiles((prev) =>
      removeFinalNormalOrphan(
        prev.map((tile) =>
          tile.id === a.id || tile.id === b.id ? { ...tile, removed: true } : tile
        )
      )
    );
    setMessage("Joker utilise: double paire retiree.");
  }

  function reshuffleBoard(auto = false) {
    // Reattribue les valeurs des tuiles restantes pour recreer des combinaisons jouables.
    if (!auto && lockedAidTurns > 0) {
      setMessage(`Melange verrouille encore ${lockedAidTurns} tour(s) apres la serie d'erreurs.`);
      return;
    }

    const hasEmergencyShuffle = isDeadlocked && shuffleTokens === 0;

    if (!shuffleTokens && !hasEmergencyShuffle) {
      setMessage("Plus de melanges disponibles pour le moment.");
      return;
    }

    pushHistorySnapshot();

    setTiles((prev) => {
      let candidate = prev;

      for (let attempt = 0; attempt < 25; attempt += 1) {
        const remainingNormals = prev.filter((tile) => tile.type === "normal" && !tile.removed);
        const shuffledValues = shuffle(remainingNormals.map((tile) => tile.value));

        let index = 0;
        candidate = prev.map((tile) => {
          if (tile.type !== "normal" || tile.removed) return tile;
          const next = { ...tile, value: shuffledValues[index] };
          index += 1;
          return next;
        });

        if (countFreePairs(candidate) > 0) {
          break;
        }
      }

      return candidate;
    });

    if (!hasEmergencyShuffle) {
      setShuffleTokens((prev) => prev - 1);
      if (!auto) {
        levelStatsRef.current.aidsUsed += 1;
      }
    }

    setSelected([]);
    setHintedIds([]);
    setMessage(
      hasEmergencyShuffle
        ? "Auto-melange active: blocage detecte, le jeu relance une combinaison."
        : auto
          ? "Auto-melange: une nouvelle paire est disponible."
          : "Plateau re-melange: nouvelles paires possibles."
    );
  }

  function useIntuition() {
    // Surligne temporairement une paire libre disponible.
    if (lockedAidTurns > 0) {
      setMessage(`Intuition verrouillee encore ${lockedAidTurns} tour(s) apres la serie d'erreurs.`);
      return;
    }

    if (!intuitionTokens) {
      setMessage("Plus d'intuition disponible pour le moment.");
      return;
    }

    const map = new Map();
    for (const tile of tiles) {
      if (!isTileFree(tile, tiles)) continue;
      if (tile.type !== "normal") continue;
      if (tile.removed) continue;
      const key = tile.value;
      const list = map.get(key) || [];
      list.push(tile);
      map.set(key, list);
    }

    const pair = [...map.values()].find((list) => list.length >= 2);
    if (!pair) {
      setMessage("Intuition: aucune paire libre detectee, melange conseille.");
      return;
    }

    setIntuitionTokens((prev) => prev - 1);
    levelStatsRef.current.aidsUsed += 1;
    setHintedIds([pair[0].id, pair[1].id]);
    setMessage("Intuition activee: une paire jouable est surlignee.");
  }

  function undoLastMove() {
    // Restaure le dernier snapshot de partie si disponible.
    if (lockedAidTurns > 0) {
      setMessage(`Reprise verrouillee encore ${lockedAidTurns} tour(s) apres la serie d'erreurs.`);
      return;
    }

    if (!undoTokens) {
      setMessage("Plus de reprise disponible pour ce niveau.");
      return;
    }

    if (!history.length) {
      setMessage("Aucun coup a reprendre pour le moment.");
      return;
    }

    const previous = history[history.length - 1];
    setTiles(previous.tiles);
    setScore(previous.score);
    setJokerPairs(previous.jokerPairs);
    setShuffleTokens(previous.shuffleTokens);
    setIntuitionTokens(previous.intuitionTokens);
    setUndoTokens(Math.max(previous.undoTokens - 1, 0));
    levelStatsRef.current.aidsUsed += 1;
    setSelected([]);
    setHintedIds([]);
    orphanResolvedRef.current = false;
    endgameRescueRef.current = false;
    setHistory((prev) => prev.slice(0, -1));
    setMessage("Coup precedent restaure.");
  }

  function handleProfileChange(event) {
    const nextProfile = event.target.value;
    const nextTuning = getTuningProfile(nextProfile);

    setProfileId(nextProfile);
    setLevel(1);
    setTiles(createLevelTiles(1, nextTuning));
    setSelected([]);
    setScore(0);
    setJokerPairs(1);
    setShuffleTokens(2);
    setIntuitionTokens(1);
    setUndoTokens(1);
    setHistory([]);
    setHintedIds([]);
    setQuizRewardIndex(0);
    setQuiz(null);
    setSyncMessage("");
    setLastSubmittedLevel(0);
    setComboCount(0);
    setBestCombo(0);
    setErrorStreak(0);
    setLockedAidTurns(0);
    setLevelPenaltySeconds(0);
    setElapsedSeconds(0);
    setLastLevelAward(null);
    levelStatsRef.current = createLevelRuntimeStats();
    setMessage(
      isWorldCupMode
        ? `Profil ${nextProfile} active: nouvelle partie Mondial initialisee.`
        : `Profil ${nextProfile} active: nouvelle partie initialisee.`
    );
  }

  function handleFeelModeChange(event) {
    const nextFeelMode = event.target.value;
    setFeelMode(nextFeelMode);
    if (nextFeelMode === "pro") {
      setMessage("Sensation Pro activee: calibrage verrouille, uniquement la performance pure compte.");
      return;
    }
    setMessage(`Sensation ${FEEL_MODE_OPTIONS.find((item) => item.id === nextFeelMode)?.label || "Equilibre"} activee.`);
  }

  if (remainingNormal === 0) {
    return (
      <section
        className={`card space-y-4 text-center victory-card victory-showtime ${isMilestoneLevel ? "victory-milestone" : ""} ${isBossClearLevel ? "victory-boss-clear" : ""} ${dangerFlash ? "danger-flash" : ""}`}
        style={themeVars}
      >
        <div className="victory-flash" aria-hidden="true" />
        <div className="victory-glow" aria-hidden="true" />
        <div className="victory-ring" aria-hidden="true" />
        {isBossClearLevel && <div className="victory-boss-crown" aria-hidden="true" />}
        <div className="victory-burst" aria-hidden="true">
          <span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span />
        </div>
        <div className="victory-sparkles" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <h2 className="section-title victory-title">Niveau {level} valide</h2>
        <p className="victory-tagline">
          {isBossClearLevel
            ? "Mini Boss Clear! Niveau 10 dompte avec panache."
            : isMilestoneLevel
            ? `Palier ${level} atteint! Celebration maximale.`
            : "Victoire eclatante! Prets pour le prochain challenge?"}
        </p>
        {isWorldCupMode && country && <p className="worldcup-inline-country"><CountryFlag country={country} size={20} /> {country.name}</p>}
        <p>
          <span className={profileThemeClass}>Profil {profileLabel}</span>
        </p>
        <p className="status-text text-sm">Sensation active: {feelLabel}</p>
        <p>Score actuel: {score}</p>
        <p className="status-text text-sm">Temps niveau: {elapsedSeconds}s (penalite: +{levelPenaltySeconds}s)</p>
        <p className="status-text text-sm">Meilleur combo niveau: x{bestCombo}</p>
        {lastLevelAward && <p className="status-text text-sm font-semibold text-emerald-800">{lastLevelAward}</p>}
        {syncMessage && <p className="status-text text-sm">{syncMessage}</p>}
        <button
          className="btn-ghost inline-flex"
          onClick={() => syncProgress({ reason: "manual" })}
          disabled={isSyncing}
        >
          {isSyncing ? "Sauvegarde..." : "Sauvegarder progression"}
        </button>
        <button className="btn-primary inline-flex level-up-btn level-up-btn-wow" onClick={goToNextLevel}>
          Passer au niveau suivant
        </button>
      </section>
    );
  }

  return (
    <section
      className={`space-y-4 mobile-board-shell relative ${focusMapMode ? "focus-map-mode" : ""}`}
      style={themeVars}
    >
      <div className={`panel-dark card mobile-compact-panel text-amber-50 ${levelPulse ? "level-pulse" : ""} ${dangerFlash ? "danger-flash" : ""}`}>
        <div className="mobile-keyline">
          <span className="mobile-badge">Niv {level}</span>
          <span className="mobile-badge">Score {score}</span>
          <span className="mobile-badge">{isWorldCupMode ? "Record Mondial" : "Record"} {bestLocalScore}</span>
          <span className="mobile-badge">Temps {elapsedSeconds}s</span>
          <span className={`mobile-badge ${comboCount >= gameplayBalance.comboThreshold ? "combo-badge-live" : ""}`}>Combo x{comboCount}</span>
          {isWorldCupMode && country && <span className="mobile-badge"><CountryFlag country={country} size={15} /> {country.code}</span>}
        </div>

        <div className="mobile-stats-grid">
          <p>
            Profil: <span className={profileThemeClass}>{profileLabel}</span>
          </p>
          {isWorldCupMode && country ? <p>Pays: <strong>{country.name}</strong></p> : <p>Mode: <strong>Classique</strong></p>}
          <p>Melanges: <strong>{shuffleTokens}</strong></p>
          <p>Intuition: <strong>{intuitionTokens}</strong></p>
          <p>Reprise: <strong>{undoTokens}</strong></p>
          <p>Aides bloquees: <strong>{lockedAidTurns}</strong></p>
          <p>Erreurs serie: <strong>{errorStreak}/3</strong></p>
          <p>Best combo: <strong>x{bestCombo}</strong></p>
          <p>Sensation: <strong>{feelLabel}</strong></p>
        </div>

        <section className="rounded-2xl border border-amber-200/25 bg-emerald-950/35 px-3 py-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-amber-50">
            <p>
              Difficulte: <strong>{difficultyIndicator.starsText}</strong> ({difficultyIndicator.label})
            </p>
            <p>
              Progression niveau: <strong>{difficultyIndicator.levelProgress}%</strong>
            </p>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-emerald-900/70">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-300 via-amber-300 to-orange-300"
              style={{ width: `${difficultyIndicator.levelProgress}%` }}
            />
          </div>
        </section>

        <section className="game-hud-panel" aria-label="HUD dynamique de progression">
          <article className="hud-card hud-card-combo">
            <div className="hud-headline">
              <span>Combo dynamique</span>
              <strong>x{comboCount}</strong>
            </div>
            <div className="hud-meter-track">
              <div
                className={`hud-meter-fill ${comboCount >= gameplayBalance.comboThreshold ? "live" : ""}`}
                style={{ width: `${comboMeterPercent}%` }}
              />
            </div>
            <p className="hud-subtext">
              {comboCount < gameplayBalance.comboThreshold
                ? `Encore ${gameplayBalance.comboThreshold - comboCount} paire(s) pour activer le bonus combo.`
                : `Bonus combo actif: +${gameplayBalance.comboBoostStep} pts/chaine (cap ${gameplayBalance.comboBoostCap}).`}
            </p>
          </article>

          <article className="hud-card hud-card-penalty">
            <div className="hud-headline">
              <span>Timer penalite</span>
              <strong className={levelPenaltySeconds > 0 ? "is-hot" : ""}>{penaltyClockText}</strong>
            </div>
            <p className="hud-subtext">Temps total du niveau: <strong>{elapsedSeconds}s</strong></p>
            <div className="hud-meter-track danger">
              <div className="hud-meter-fill danger" style={{ width: `${streakToPenaltyPercent}%` }} />
            </div>
            <p className="hud-subtext">Serie erreurs: {errorStreak}/3 avant prochaine sanction.</p>
          </article>

          <article className={`hud-card hud-card-lock ${lockedAidTurns > 0 ? "locked" : ""}`}>
            <p className="hud-lock-title">Verrou aides</p>
            <p className="hud-lock-value">{lockedAidTurns}</p>
            <p className="hud-subtext">
              {lockedAidTurns > 0
                ? "Jokers, melange, intuition et reprise temporairement bloques."
                : "Toutes les aides sont disponibles."}
            </p>
          </article>
        </section>

        <div className="flex flex-wrap items-center gap-2 text-sm">
          <label htmlFor="profileSelect" className="font-semibold text-amber-100">Profil</label>
          <select
            id="profileSelect"
            value={profileId}
            onChange={handleProfileChange}
            className="rounded-lg border border-amber-200/40 bg-emerald-900/50 px-2 py-1 text-amber-50"
          >
            {PROFILE_OPTIONS.map((profile) => (
              <option key={profile.id} value={profile.id}>
                {profile.label}
              </option>
            ))}
          </select>

          <label htmlFor="feelModeSelect" className="font-semibold text-amber-100">Sensation</label>
          <select
            id="feelModeSelect"
            value={feelMode}
            onChange={handleFeelModeChange}
            className="rounded-lg border border-amber-200/40 bg-emerald-900/50 px-2 py-1 text-amber-50"
          >
            {FEEL_MODE_OPTIONS.map((mode) => (
              <option key={mode.id} value={mode.id}>
                {mode.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setFocusMapMode((prev) => !prev)}
            className="btn-ghost focus-map-toggle"
            aria-pressed={focusMapMode}
          >
            {focusMapMode ? "Focus map: ON" : "Focus map: OFF"}
          </button>
        </div>

        <div className="mobile-actions-row desktop-actions-row">
          <button
            onClick={useJoker}
            disabled={!jokerPairs || lockedAidTurns > 0}
            className="btn-gold disabled:opacity-50"
          >
            Joker ({jokerPairs})
          </button>
          <button
            className="btn-primary disabled:opacity-50"
            onClick={reshuffleBoard}
            disabled={lockedAidTurns > 0 || (!shuffleTokens && !isDeadlocked)}
          >
            Re-melanger
          </button>
          <button
            className="btn-primary disabled:opacity-50"
            onClick={useIntuition}
            disabled={!intuitionTokens || lockedAidTurns > 0}
          >
            Intuition
          </button>
          <button
            className="btn-primary disabled:opacity-50"
            onClick={undoLastMove}
            disabled={!undoTokens || !history.length || lockedAidTurns > 0}
          >
            Reprendre
          </button>
        </div>
      </div>

      <p className="status-text px-1 text-sm">{message}</p>
      {syncMessage && <p className="status-text px-1 text-sm">{syncMessage}</p>}
      <div className="px-1">
        <button
          className="btn-ghost"
          onClick={() => syncProgress({ reason: "manual" })}
          disabled={isSyncing}
        >
          {isSyncing ? "Sauvegarde..." : "Sauvegarder progression"}
        </button>
      </div>
      {isDeadlocked && (
        <p className="status-text px-1 text-sm">
          Plateau bloque: auto-melange declenche, sinon utilisez Reprendre pour continuer.
        </p>
      )}
      {lockedAidTurns > 0 && (
        <p className="status-text px-1 text-sm font-semibold text-red-800">
          Penalite active: aides verrouillees pour encore {lockedAidTurns} tour(s).
        </p>
      )}

      <div className="mahjong-board-scroll" ref={boardScrollRef}>
        {levelTransitionLabel && (
          <div className="level-transition-overlay" aria-live="polite">
            <div className="level-transition-banner">
              {levelTransitionLabel}
            </div>
          </div>
        )}

        <div
          className={`mahjong-grid rounded-3xl border border-amber-700/35 bg-emerald-900/78 p-2 sm:p-3 ${isWorldCupMode ? "worldcup-grid" : ""}`}
          style={{
            gridTemplateColumns: `repeat(${columnCount}, minmax(0, ${tileSizePx}px))`
          }}
        >
          {Array.from({ length: boardBounds.maxY - boardBounds.minY + 1 }).flatMap((_, yOffset) =>
            Array.from({ length: boardBounds.maxX - boardBounds.minX + 1 }).map((_, xOffset) => {
              const x = boardBounds.minX + xOffset;
              const y = boardBounds.minY + yOffset;
              const tile = visibleByCell.get(`${x}-${y}`);
              const emptyThemeVariant = (x + y) % 3 === 0 ? "home" : (x + y) % 3 === 1 ? "away" : "accent";

              if (!tile) {
                if (isWorldCupMode) {
                  return (
                    <div
                      key={`empty-${x}-${y}`}
                      className={`worldcup-empty-cell worldcup-empty-cell-${emptyThemeVariant} aspect-[3/4] pointer-events-none`}
                      aria-hidden="true"
                    />
                  );
                }

                return <div key={`empty-${x}-${y}`} className="aspect-[3/4] pointer-events-none" />;
              }

              const isSelected = selected.some((item) => item.id === tile.id);
              const free = isTileFree(tile, tiles);
              const isHinted = hintedIds.includes(tile.id);
              const stackCount = stackCountByCell.get(`${x}-${y}`) || 1;
              const hasStack = stackCount > 1;
              const hiddenLayers = Math.max(0, stackCount - 1);
              const hasJadeAccent = tile.type === "normal" && (tile.x + tile.y + tile.z) % 4 === 0;
              const isoX = tile.z >= 2 ? 3 + (tile.z - 2) * 1.2 : tile.z * 1.1;
              const isoY = tile.z >= 2 ? -10 - (tile.z - 2) * 3 : tile.z * -4;
              const shadowLift = tile.z >= 2 ? 1.25 : 1;
              const sideShadowAlpha = tile.z >= 2 ? 0.42 : 0.28;

              return (
                <button
                  key={tile.id}
                  onClick={() => handleTileClick(tile)}
                  className={`mahjong-tile tile-raise aspect-[3/4] rounded-lg border font-title text-[clamp(0.62rem,2.5vw,1.125rem)] leading-none transition sm:rounded-xl sm:border-2 ${
                    tile.type === "quiz"
                      ? "mahjong-tile-quiz"
                      : isSelected
                        ? "mahjong-tile-selected"
                        : free
                          ? "mahjong-tile-free"
                          : "mahjong-tile-blocked"
                  } ${hasStack ? "mahjong-tile-stacked" : ""} ${hasJadeAccent ? "mahjong-tile-jade-rim" : ""} ${isHinted ? "mahjong-tile-hinted" : ""} ${comboCount >= gameplayBalance.comboThreshold && free ? "mahjong-tile-combo-live" : ""}`}
                  style={{
                    "--tile-depth": tile.z,
                    "--stack-size": stackCount,
                    "--tile-iso-x": `${isoX}px`,
                    "--tile-iso-y": `${isoY}px`,
                    "--tile-shadow-lift": shadowLift,
                    "--tile-side-shadow-alpha": sideShadowAlpha
                  }}
                  title={free ? "Tuile libre" : "Tuile bloquee"}
                >
                  {hasStack && (
                    <span
                      className="mahjong-tile-underlay"
                      style={{ "--underlay-count": Math.min(hiddenLayers, 3) }}
                      aria-hidden="true"
                    />
                  )}
                  {tile.value}
                </button>
              );
            })
          )}
        </div>
      </div>

      {quiz && (
        <div className="card space-y-3">
          <h3 className="font-title text-xl" style={{ color: "#0f4d47" }}>Question Quiz Dev</h3>
          <p className="font-semibold">{quiz.question}</p>
          <div className="grid gap-2">
            {quiz.options.map((opt, idx) => (
              <button
                key={opt}
                onClick={() => handleQuizAnswer(idx)}
                className="rounded-2xl border border-emerald-900/20 bg-white/90 px-3 py-2 text-left hover:bg-emerald-100/60"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mobile-sticky-actions">
        <div className="mobile-sticky-main">
          <button
            onClick={useJoker}
            disabled={!jokerPairs || lockedAidTurns > 0}
            className="btn-gold disabled:opacity-50"
          >
            Joker ({jokerPairs})
          </button>
          <button
            className="btn-primary disabled:opacity-50"
            onClick={reshuffleBoard}
            disabled={lockedAidTurns > 0 || (!shuffleTokens && !isDeadlocked)}
          >
            Re-melanger
          </button>
          <button
            className="btn-primary disabled:opacity-50"
            onClick={useIntuition}
            disabled={!intuitionTokens || lockedAidTurns > 0}
          >
            Intuition
          </button>
          <button
            className="btn-primary disabled:opacity-50"
            onClick={undoLastMove}
            disabled={!undoTokens || !history.length || lockedAidTurns > 0}
          >
            Reprendre
          </button>
        </div>

        <div className="mobile-sticky-context">
          {isDeadlocked ? (
            <>
              <span className="mobile-sticky-chip">Blocage detecte</span>
              <button
                className="btn-primary"
                onClick={reshuffleBoard}
                disabled={!shuffleTokens && !isDeadlocked}
              >
                Debloquer
              </button>
            </>
          ) : history.length > 0 ? (
            <>
              <span className="mobile-sticky-chip">Coup precedent disponible</span>
              <button
                className="btn-primary"
                onClick={undoLastMove}
                disabled={!undoTokens}
              >
                Annuler coup
              </button>
            </>
          ) : (
            <span className="mobile-sticky-chip">Plateau fluide</span>
          )}

          {hintedIds.length > 0 && <span className="mobile-sticky-chip">Paire surlignee</span>}
        </div>
      </div>
    </section>
  );
}

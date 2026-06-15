// Moteur principal du jeu Mahjong revisite: generation plateau, regles, quiz, aides et progression.
import { useEffect, useMemo, useRef, useState } from "react";
import { getBoardLayout } from "../data/boardLayouts.js";
import { getTuningProfile, PROFILE_OPTIONS } from "../data/gameTuning.js";
import { quizQuestions } from "../data/quizQuestions.js";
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

function pickQuestionWithoutRepeat(level, usedIds) {
  // Banque de questions adaptee au niveau: <= niveau courant.
  const pool = quizQuestions.filter((q) => q.level <= level);
  const source = pool.length ? pool : quizQuestions;

  // Etape 1: essayer d'eviter les questions recemment jouees.
  const freshPool = source.filter((q) => !usedIds.has(q.id));
  if (freshPool.length > 0) {
    const selected = freshPool[Math.floor(Math.random() * freshPool.length)];
    usedIds.add(selected.id);
    
    // Maintenir un historique limité: garder seulement les 8 plus recentes.
    if (usedIds.size > 8) {
      // Convertir en array, supprimer la plus ancienne, reconstruire le Set.
      const ids = Array.from(usedIds);
      ids.shift();
      usedIds.clear();
      ids.forEach((id) => usedIds.add(id));
    }
    
    return selected;
  }

  // Etape 2: si toutes les questions ont été jouées récemment, retirer la plus vieille.
  const oldestId = usedIds.values().next().value;
  if (oldestId !== undefined) {
    usedIds.delete(oldestId);
  }

  // Retenter la selection avec la plus vieille question maintenant oubliée.
  const retryPool = source.filter((q) => !usedIds.has(q.id));
  const selected = retryPool[Math.floor(Math.random() * retryPool.length)] || source[0];
  usedIds.add(selected.id);
  
  if (usedIds.size > 8) {
    const ids = Array.from(usedIds);
    ids.shift();
    usedIds.clear();
    ids.forEach((id) => usedIds.add(id));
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
 * Composant principal du plateau Mahjong interactif.
 * @returns {JSX.Element}
 */
export default function MahjongBoard({ gameMode = "online", theme = "classic", country = null, themeVars = undefined }) {
  // Etats de partie: progression, score, aides, historique et UI contextuelle.
  const initialPlayState = getInitialPlayState();
  const isWorldCupMode = theme === "worldcup" || String(gameMode).startsWith("wc_");
  const bestLocalStorageKey = isWorldCupMode ? "mmw_best_local_worldcup" : "mmw_best_local";
  const [profileId, setProfileId] = useState(() => localStorage.getItem("mmw_tuning_profile") || "standard");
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
  const autoShuffleRef = useRef(false);
  const orphanResolvedRef = useRef(false);
  const endgameRescueRef = useRef(false);
  const askedQuestionIdsRef = useRef(new Set());
  const levelStartRef = useRef(Date.now());
  const levelSyncPromiseRef = useRef(null);
  const boardScrollRef = useRef(null);
  const [tileSizePx, setTileSizePx] = useState(36);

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
      const next = Math.max(18, Math.min(64, raw));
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
  }, [columnCount]);

  const bestLocalScore = Number(localStorage.getItem(bestLocalStorageKey) || 0);
  const profileLabel =
    PROFILE_OPTIONS.find((profile) => profile.id === profileId)?.label || "Standard";
  const profileThemeClass = `profile-pill profile-pill-${profileId}`;

  useEffect(() => {
    localStorage.setItem("mmw_tuning_profile", profileId);
  }, [profileId]);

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
    levelStartRef.current = Date.now();
    autoShuffleRef.current = false;
    orphanResolvedRef.current = false;
    endgameRescueRef.current = false;
    askedQuestionIdsRef.current.clear();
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
      const elapsedSeconds = Math.max(
        1,
        Math.floor((Date.now() - levelStartRef.current) / 1000)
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

    const nextLevel = level + 1;
    const reward = getLevelRewardBundle(nextLevel, activeTuning);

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

  function resolveMatch(a, b) {
    // Validation de paire: gain score si egalite, penalite sinon.
    if (a.value === b.value) {
      pushHistorySnapshot();
      const nextScore = score + activeTuning.matchScoreGain(level);
      setScore(nextScore);
      persistBest(nextScore);
      setTiles((prev) =>
        removeFinalNormalOrphan(
          prev.map((tile) =>
            tile.id === a.id || tile.id === b.id ? { ...tile, removed: true } : tile
          )
        )
      );
      setMessage("Bonne paire !");
    } else {
      const mismatchPenalty = activeTuning.mismatchPenalty(level);
      setScore((prev) => Math.max(prev - mismatchPenalty, 0));
      setMessage("Pas la meme tuile, reessaie.");
    }
    setSelected([]);
  }

  function handleTileClick(tile) {
    // Gestion clic tuile: verification liberte, quiz, selection, puis tentative de paire.
    if (quiz || selected.find((item) => item.id === tile.id) || tile.removed) return;

    const free = isTileFree(tile, tiles);
    if (!free) {
      setMessage("Tuile bloquee: elle doit etre libre sur un cote et sans tuile au-dessus.");
      return;
    }

    if (tile.type === "quiz") {
      pushHistorySnapshot();
      const nextQuestion = pickQuestionWithoutRepeat(level, askedQuestionIdsRef.current);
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
      setMessage(`Bonne reponse ! Gain: ${reward}.`);
    } else {
      const wrongQuizPenalty = activeTuning.wrongQuizPenalty(level);
      setScore((prev) => Math.max(prev - wrongQuizPenalty, 0));
      setMessage(
        `Mauvaise reponse. Bonne reponse: ${quiz.options[quiz.answerIndex]}. ${quiz.explanation}`
      );
    }

    setQuiz(null);
  }

  function useJoker() {
    // Retire automatiquement une paire libre (consomme un joker).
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
    setHintedIds([pair[0].id, pair[1].id]);
    setMessage("Intuition activee: une paire jouable est surlignee.");
  }

  function undoLastMove() {
    // Restaure le dernier snapshot de partie si disponible.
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
    setMessage(
      isWorldCupMode
        ? `Profil ${nextProfile} active: nouvelle partie Mondial initialisee.`
        : `Profil ${nextProfile} active: nouvelle partie initialisee.`
    );
  }

  if (remainingNormal === 0) {
    return (
      <section
        className={`card space-y-4 text-center victory-card ${isWorldCupMode ? "board-theme-worldcup" : ""}`}
        style={themeVars}
      >
        <div className="victory-sparkles" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <h2 className="section-title">Niveau {level} valide</h2>
        {isWorldCupMode && country && <p className="worldcup-inline-country">{country.flag} {country.name}</p>}
        <p>
          <span className={profileThemeClass}>Profil {profileLabel}</span>
        </p>
        <p>Score actuel: {score}</p>
        {syncMessage && <p className="status-text text-sm">{syncMessage}</p>}
        <button
          className="btn-ghost inline-flex"
          onClick={() => syncProgress({ reason: "manual" })}
          disabled={isSyncing}
        >
          {isSyncing ? "Sauvegarde..." : "Sauvegarder progression"}
        </button>
        <button className="btn-primary inline-flex level-up-btn" onClick={goToNextLevel}>
          Passer au niveau suivant
        </button>
      </section>
    );
  }

  return (
    <section
      className={`space-y-4 mobile-board-shell ${isWorldCupMode ? "board-theme-worldcup" : ""}`}
      style={themeVars}
    >
      <div className={`panel-dark card mobile-compact-panel text-amber-50 ${levelPulse ? "level-pulse" : ""}`}>
        <div className="mobile-keyline">
          <span className="mobile-badge">Niv {level}</span>
          <span className="mobile-badge">Score {score}</span>
          <span className="mobile-badge">{isWorldCupMode ? "Record Mondial" : "Record"} {bestLocalScore}</span>
          {isWorldCupMode && country && <span className="mobile-badge">{country.flag} {country.code}</span>}
        </div>

        <div className="mobile-stats-grid">
          <p>
            Profil: <span className={profileThemeClass}>{profileLabel}</span>
          </p>
          {isWorldCupMode && country ? <p>Pays: <strong>{country.name}</strong></p> : <p>Mode: <strong>Classique</strong></p>}
          <p>Melanges: <strong>{shuffleTokens}</strong></p>
          <p>Intuition: <strong>{intuitionTokens}</strong></p>
          <p>Reprise: <strong>{undoTokens}</strong></p>
        </div>

        <div className="flex items-center gap-2 text-sm">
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
        </div>

        <div className="mobile-actions-row desktop-actions-row">
          <button
            onClick={useJoker}
            disabled={!jokerPairs}
            className="btn-gold disabled:opacity-50"
          >
            Joker ({jokerPairs})
          </button>
          <button
            className="btn-primary disabled:opacity-50"
            onClick={reshuffleBoard}
            disabled={!shuffleTokens && !isDeadlocked}
          >
            Re-melanger
          </button>
          <button
            className="btn-primary disabled:opacity-50"
            onClick={useIntuition}
            disabled={!intuitionTokens}
          >
            Intuition
          </button>
          <button
            className="btn-primary disabled:opacity-50"
            onClick={undoLastMove}
            disabled={!undoTokens || !history.length}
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

      <div className="mahjong-board-scroll" ref={boardScrollRef}>
        <div
          className={`mahjong-grid rounded-3xl border border-amber-800/20 bg-emerald-950/85 p-2 sm:p-3 ${isWorldCupMode ? "worldcup-grid" : ""}`}
          style={{
            gridTemplateColumns: `repeat(${columnCount}, minmax(0, ${tileSizePx}px))`
          }}
        >
          {Array.from({ length: boardBounds.maxY - boardBounds.minY + 1 }).flatMap((_, yOffset) =>
            Array.from({ length: boardBounds.maxX - boardBounds.minX + 1 }).map((_, xOffset) => {
              const x = boardBounds.minX + xOffset;
              const y = boardBounds.minY + yOffset;
              const tile = visibleByCell.get(`${x}-${y}`);

              if (!tile) {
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
                  } ${hasStack ? "mahjong-tile-stacked" : ""} ${hasJadeAccent ? "mahjong-tile-jade-rim" : ""} ${isHinted ? "mahjong-tile-hinted" : ""}`}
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
            disabled={!jokerPairs}
            className="btn-gold disabled:opacity-50"
          >
            Joker ({jokerPairs})
          </button>
          <button
            className="btn-primary disabled:opacity-50"
            onClick={reshuffleBoard}
            disabled={!shuffleTokens && !isDeadlocked}
          >
            Re-melanger
          </button>
          <button
            className="btn-primary disabled:opacity-50"
            onClick={useIntuition}
            disabled={!intuitionTokens}
          >
            Intuition
          </button>
          <button
            className="btn-primary disabled:opacity-50"
            onClick={undoLastMove}
            disabled={!undoTokens || !history.length}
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

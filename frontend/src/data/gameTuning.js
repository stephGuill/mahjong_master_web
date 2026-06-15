/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/data/gameTuning.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Reglages d'equilibrage gameplay centralises par profil.
// Les profils modifient la densite des quiz, les recompenses et les penalites.
const CASUAL = {
  quizCountByLevel(level) {
    if (level <= 2) return 2;
    if (level <= 5) return 4;
    return 5;
  },
  minFreePairsByLevel(level) {
    if (level <= 3) return 6;
    if (level <= 6) return 5;
    return 4;
  },
  levelRewardBundle(nextLevel) {
    return {
      joker: 1,
      shuffle: 1,
      intuition: 1,
      undo: nextLevel % 2 === 0 ? 1 : 0
    };
  },
  mismatchPenalty(level) {
    return Math.min(8 + level * 2, 22);
  },
  wrongQuizPenalty(level) {
    return Math.min(18 + level * 3, 40);
  },
  matchScoreGain(level) {
    return 95 + level * 10;
  }
};

const STANDARD = {
  quizCountByLevel(level) {
    const table = [2, 2, 2, 3, 3, 4, 4, 5, 5, 6];
    const safeLevel = Math.max(1, Math.floor(level));
    if (safeLevel <= table.length) {
      return table[safeLevel - 1];
    }

    // Au-dela du niveau 10, progression plus douce pour garder du challenge sans mur brutal.
    return Math.min(8, 6 + Math.floor((safeLevel - 10) / 3));
  },
  minFreePairsByLevel(level) {
    const table = [6, 6, 6, 5, 5, 5, 4, 4, 4, 3];
    const safeLevel = Math.max(1, Math.floor(level));
    if (safeLevel <= table.length) {
      return table[safeLevel - 1];
    }

    return Math.max(2, 3 - Math.floor((safeLevel - 10) / 4));
  },
  levelRewardBundle(nextLevel) {
    if (nextLevel <= 3) {
      return { joker: 1, shuffle: 1, intuition: 1, undo: 1 };
    }
    if (nextLevel <= 6) {
      return {
        joker: nextLevel % 2 === 0 ? 1 : 0,
        shuffle: 1,
        intuition: nextLevel % 2 === 1 ? 1 : 0,
        undo: nextLevel % 3 === 0 ? 1 : 0
      };
    }
    return {
      joker: nextLevel % 3 === 0 ? 1 : 0,
      shuffle: 1,
      intuition: nextLevel % 3 === 1 ? 1 : 0,
      undo: nextLevel % 4 === 0 ? 1 : 0
    };
  },
  mismatchPenalty(level) {
    const table = [12, 13, 14, 15, 17, 19, 21, 23, 25, 27];
    const safeLevel = Math.max(1, Math.floor(level));
    if (safeLevel <= table.length) {
      return table[safeLevel - 1];
    }

    return Math.min(38, 27 + (safeLevel - 10) * 2);
  },
  wrongQuizPenalty(level) {
    const table = [24, 26, 28, 30, 34, 38, 42, 46, 50, 54];
    const safeLevel = Math.max(1, Math.floor(level));
    if (safeLevel <= table.length) {
      return table[safeLevel - 1];
    }

    return Math.min(76, 54 + (safeLevel - 10) * 3);
  },
  matchScoreGain(level) {
    const table = [108, 112, 116, 120, 124, 128, 132, 136, 140, 145];
    const safeLevel = Math.max(1, Math.floor(level));
    if (safeLevel <= table.length) {
      return table[safeLevel - 1];
    }

    return Math.min(190, 145 + (safeLevel - 10) * 4);
  }
};

const HARDCORE = {
  quizCountByLevel(level) {
    if (level <= 2) return 3;
    if (level <= 5) return 5;
    return 8;
  },
  minFreePairsByLevel(level) {
    if (level <= 2) return 4;
    if (level <= 5) return 3;
    return 2;
  },
  levelRewardBundle(nextLevel) {
    return {
      joker: nextLevel % 4 === 0 ? 1 : 0,
      shuffle: 1,
      intuition: nextLevel % 4 === 1 ? 1 : 0,
      undo: nextLevel % 5 === 0 ? 1 : 0
    };
  },
  mismatchPenalty(level) {
    return Math.min(16 + level * 4, 52);
  },
  wrongQuizPenalty(level) {
    return Math.min(34 + level * 6, 95);
  },
  matchScoreGain(level) {
    return 110 + level * 14;
  }
};

export const TUNING_PROFILES = {
  casual: CASUAL,
  standard: STANDARD,
  hardcore: HARDCORE
};

// Liste simple pour alimenter le select du moteur de jeu.
export const PROFILE_OPTIONS = [
  { id: "casual", label: "Casual" },
  { id: "standard", label: "Standard" },
  { id: "hardcore", label: "Hardcore" }
];

/**
 * Retourne la config de tuning associee a un profil.
 * @param {string} profileId
 * @returns {typeof STANDARD}
 */
export function getTuningProfile(profileId) {
  // Repli sur STANDARD si l'identifiant stocke est absent ou invalide.
  return TUNING_PROFILES[profileId] || STANDARD;
}

// Alias par defaut pour retro-compatibilite.
export const TUNING = STANDARD;

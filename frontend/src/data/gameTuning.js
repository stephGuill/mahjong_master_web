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
    if (level <= 2) return 2;
    if (level <= 5) return 4 + Math.floor((level - 1) / 3);
    return 7;
  },
  minFreePairsByLevel(level) {
    if (level <= 2) return 5;
    if (level <= 5) return 4;
    return 3;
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
    return Math.min(12 + level * 3, 34);
  },
  wrongQuizPenalty(level) {
    return Math.min(28 + level * 5, 70);
  },
  matchScoreGain(level) {
    return 100 + level * 12;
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

/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/data/gameplayCalibration.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
export const FEEL_MODE_OPTIONS = [
  { id: "balanced", label: "Equilibre" },
  { id: "arcade", label: "Arcade" },
  { id: "competitive", label: "Competitif" },
  { id: "pro", label: "Pro (verrouille)" }
];

export const CALIBRATION_FIELDS = [
  { key: "comboThreshold", label: "Seuil combo", min: 2, max: 9, step: 1 },
  { key: "comboBoostStep", label: "Bonus combo", min: 5, max: 35, step: 1 },
  { key: "comboBoostCap", label: "Cap combo", min: 30, max: 200, step: 1 },
  { key: "errorPenaltySeconds", label: "Penalite erreurs (s)", min: 4, max: 35, step: 1 },
  { key: "aidLockTurns", label: "Blocage aides (tours)", min: 1, max: 4, step: 1 },
  { key: "performanceMaxSeconds", label: "Fenetre perf (s)", min: 90, max: 260, step: 1 },
  { key: "performanceMaxErrors", label: "Erreurs max perf", min: 0, max: 4, step: 1 },
  { key: "performanceMaxAids", label: "Aides max perf", min: 0, max: 5, step: 1 },
  { key: "bonusBase", label: "Bonus perf base", min: 80, max: 400, step: 1 },
  { key: "bonusPerCombo", label: "Bonus perf / combo", min: 5, max: 40, step: 1 },
  { key: "bonusCap", label: "Cap bonus perf", min: 120, max: 520, step: 1 }
];

export const FEEL_MODE_BALANCE_TABLE = {
  arcade: {
    early: {
      comboThreshold: 3,
      comboBoostStep: 14,
      comboBoostCap: 118,
      errorPenaltySeconds: 6,
      aidLockTurns: 1,
      performanceMaxSeconds: 210,
      performanceMaxErrors: 3,
      performanceMaxAids: 3,
      bonusBase: 230,
      bonusPerCombo: 18,
      bonusCap: 420
    },
    mid: {
      comboThreshold: 3,
      comboBoostStep: 12,
      comboBoostCap: 108,
      errorPenaltySeconds: 8,
      aidLockTurns: 1,
      performanceMaxSeconds: 190,
      performanceMaxErrors: 2,
      performanceMaxAids: 2,
      bonusBase: 205,
      bonusPerCombo: 17,
      bonusCap: 385
    },
    late: {
      comboThreshold: 4,
      comboBoostStep: 11,
      comboBoostCap: 98,
      errorPenaltySeconds: 10,
      aidLockTurns: 2,
      performanceMaxSeconds: 175,
      performanceMaxErrors: 2,
      performanceMaxAids: 2,
      bonusBase: 190,
      bonusPerCombo: 16,
      bonusCap: 360
    }
  },
  balanced: {
    early: {
      comboThreshold: 4,
      comboBoostStep: 11,
      comboBoostCap: 96,
      errorPenaltySeconds: 8,
      aidLockTurns: 1,
      performanceMaxSeconds: 185,
      performanceMaxErrors: 2,
      performanceMaxAids: 2,
      bonusBase: 190,
      bonusPerCombo: 16,
      bonusCap: 340
    },
    mid: {
      comboThreshold: 4,
      comboBoostStep: 10,
      comboBoostCap: 86,
      errorPenaltySeconds: 10,
      aidLockTurns: 2,
      performanceMaxSeconds: 165,
      performanceMaxErrors: 2,
      performanceMaxAids: 2,
      bonusBase: 175,
      bonusPerCombo: 15,
      bonusCap: 320
    },
    late: {
      comboThreshold: 5,
      comboBoostStep: 9,
      comboBoostCap: 78,
      errorPenaltySeconds: 12,
      aidLockTurns: 2,
      performanceMaxSeconds: 150,
      performanceMaxErrors: 1,
      performanceMaxAids: 1,
      bonusBase: 165,
      bonusPerCombo: 14,
      bonusCap: 300
    }
  },
  competitive: {
    early: {
      comboThreshold: 5,
      comboBoostStep: 10,
      comboBoostCap: 84,
      errorPenaltySeconds: 11,
      aidLockTurns: 2,
      performanceMaxSeconds: 165,
      performanceMaxErrors: 1,
      performanceMaxAids: 1,
      bonusBase: 200,
      bonusPerCombo: 14,
      bonusCap: 310
    },
    mid: {
      comboThreshold: 5,
      comboBoostStep: 9,
      comboBoostCap: 76,
      errorPenaltySeconds: 13,
      aidLockTurns: 2,
      performanceMaxSeconds: 145,
      performanceMaxErrors: 1,
      performanceMaxAids: 1,
      bonusBase: 185,
      bonusPerCombo: 13,
      bonusCap: 290
    },
    late: {
      comboThreshold: 6,
      comboBoostStep: 8,
      comboBoostCap: 68,
      errorPenaltySeconds: 15,
      aidLockTurns: 3,
      performanceMaxSeconds: 130,
      performanceMaxErrors: 1,
      performanceMaxAids: 0,
      bonusBase: 170,
      bonusPerCombo: 12,
      bonusCap: 270
    }
  },
  pro: {
    early: {
      comboThreshold: 6,
      comboBoostStep: 8,
      comboBoostCap: 64,
      errorPenaltySeconds: 14,
      aidLockTurns: 2,
      performanceMaxSeconds: 145,
      performanceMaxErrors: 1,
      performanceMaxAids: 1,
      bonusBase: 190,
      bonusPerCombo: 15,
      bonusCap: 285
    },
    mid: {
      comboThreshold: 7,
      comboBoostStep: 8,
      comboBoostCap: 60,
      errorPenaltySeconds: 16,
      aidLockTurns: 3,
      performanceMaxSeconds: 130,
      performanceMaxErrors: 1,
      performanceMaxAids: 0,
      bonusBase: 180,
      bonusPerCombo: 14,
      bonusCap: 270
    },
    late: {
      comboThreshold: 7,
      comboBoostStep: 7,
      comboBoostCap: 56,
      errorPenaltySeconds: 18,
      aidLockTurns: 3,
      performanceMaxSeconds: 120,
      performanceMaxErrors: 1,
      performanceMaxAids: 0,
      bonusBase: 170,
      bonusPerCombo: 13,
      bonusCap: 250
    }
  }
};

export function getStoredCalibrationOverrides() {
  try {
    const raw = localStorage.getItem("mmw_calibration_overrides");
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCalibrationOverrides(overrides) {
  localStorage.setItem("mmw_calibration_overrides", JSON.stringify(overrides || {}));
  window.dispatchEvent(new Event("mmw-calibration-updated"));
}

/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/pages/GameplaySettingsPage.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
import { useMemo, useState } from "react";
import {
  CALIBRATION_FIELDS,
  FEEL_MODE_BALANCE_TABLE,
  FEEL_MODE_OPTIONS,
  getStoredCalibrationOverrides,
  saveCalibrationOverrides
} from "../data/gameplayCalibration.js";

const PHASES = ["early", "mid", "late"];

function cloneValue(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeNumeric(value, min, max) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return min;
  return Math.max(min, Math.min(max, Math.round(parsed)));
}

export default function GameplaySettingsPage() {
  const [selectedMode, setSelectedMode] = useState("balanced");
  const [overrides, setOverrides] = useState(() => getStoredCalibrationOverrides());
  const [status, setStatus] = useState("");

  const isLockedMode = selectedMode === "pro";
  const modeBase = FEEL_MODE_BALANCE_TABLE[selectedMode] || FEEL_MODE_BALANCE_TABLE.balanced;
  const modeOverrides = overrides[selectedMode] || {};

  const mergedRows = useMemo(() => {
    return PHASES.map((phase) => ({
      phase,
      data: {
        ...modeBase[phase],
        ...(modeOverrides[phase] || {})
      }
    }));
  }, [modeBase, modeOverrides]);

  function updateField(phase, fieldKey, value, min, max) {
    if (isLockedMode) {
      setStatus("Le mode Pro est verrouille et non modifiable.");
      return;
    }

    setOverrides((prev) => {
      const next = cloneValue(prev || {});
      if (!next[selectedMode]) next[selectedMode] = {};
      if (!next[selectedMode][phase]) next[selectedMode][phase] = {};
      next[selectedMode][phase][fieldKey] = normalizeNumeric(value, min, max);
      return next;
    });
  }

  function saveAll() {
    if (isLockedMode) {
      setStatus("Mode Pro verrouille: aucune sauvegarde d'override possible.");
      return;
    }

    saveCalibrationOverrides(overrides);
    setStatus("Reglages gameplay sauvegardes. Le HUD et le jeu sont mis a jour.");
  }

  function resetCurrentMode() {
    if (isLockedMode) {
      setStatus("Mode Pro verrouille: reset inutile.");
      return;
    }

    setOverrides((prev) => {
      const next = cloneValue(prev || {});
      delete next[selectedMode];
      return next;
    });
    setStatus(`Overrides supprimes pour le mode ${selectedMode}.`);
  }

  function resetAll() {
    setOverrides({});
    saveCalibrationOverrides({});
    setStatus("Tous les overrides de calibration ont ete remis a zero.");
  }

  return (
    <section className="card space-y-4">
      <h1 className="section-title">Reglages gameplay (ultra fin)</h1>
      <p className="status-text text-sm">
        Ajuste les chiffres early/mid/late sans modifier le code. Le mode Pro reste verrouille pour la release competitive.
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="modeSelect" className="font-semibold text-amber-950">Mode sensation</label>
        <select
          id="modeSelect"
          className="input-field max-w-xs"
          value={selectedMode}
          onChange={(event) => {
            setSelectedMode(event.target.value);
            setStatus("");
          }}
        >
          {FEEL_MODE_OPTIONS.map((mode) => (
            <option key={mode.id} value={mode.id}>{mode.label}</option>
          ))}
        </select>

        {isLockedMode && (
          <span className="rounded-full border border-red-900/30 bg-red-50 px-3 py-1 text-xs font-semibold text-red-800">
            Mode verrouille
          </span>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-amber-900/20 bg-white/70 p-2">
        <table className="min-w-[1020px] w-full text-left text-sm">
          <thead>
            <tr className="border-b border-amber-900/15 text-amber-900">
              <th className="py-2 pr-3">Parametre</th>
              <th className="py-2 pr-3">Early</th>
              <th className="py-2 pr-3">Mid</th>
              <th className="py-2 pr-3">Late</th>
            </tr>
          </thead>
          <tbody>
            {CALIBRATION_FIELDS.map((field) => (
              <tr key={field.key} className="border-b border-amber-900/10">
                <td className="py-2 pr-3 font-semibold text-amber-950">{field.label}</td>
                {mergedRows.map((row) => (
                  <td key={`${field.key}-${row.phase}`} className="py-2 pr-3">
                    <input
                      type="number"
                      className="input-field h-10 min-w-[120px]"
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      disabled={isLockedMode}
                      value={row.data[field.key]}
                      onChange={(event) => updateField(row.phase, field.key, event.target.value, field.min, field.max)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-2">
        <button className="btn-primary" type="button" onClick={saveAll} disabled={isLockedMode}>
          Sauvegarder ce mode
        </button>
        <button className="btn-ghost" type="button" onClick={resetCurrentMode} disabled={isLockedMode}>
          Reset mode courant
        </button>
        <button className="btn-ghost" type="button" onClick={resetAll}>
          Reset global
        </button>
      </div>

      {status && <p className="status-text text-sm">{status}</p>}
    </section>
  );
}

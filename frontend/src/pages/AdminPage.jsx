// Console administration: CRUD des questions quiz reserve aux utilisateurs admin.
import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../services/api.js";

const EMPTY_FORM = {
  level: 1,
  question: "",
  optionA: "",
  optionB: "",
  optionC: "",
  optionD: "",
  correctOption: "A",
  explanation: ""
};

function normalizeQuestionForForm(item) {
  return {
    level: Number(item.level || 1),
    question: item.question || "",
    optionA: item.option_a || "",
    optionB: item.option_b || "",
    optionC: item.option_c || "",
    optionD: item.option_d || "",
    correctOption: item.correct_option || "A",
    explanation: item.explanation || ""
  };
}

function buildPayload(form) {
  return {
    level: Number(form.level),
    question: form.question.trim(),
    optionA: form.optionA.trim(),
    optionB: form.optionB.trim(),
    optionC: form.optionC.trim(),
    optionD: form.optionD.trim(),
    correctOption: form.correctOption,
    explanation: form.explanation.trim()
  };
}

/**
 * Page admin avec menu CRUD pour les questions de quiz.
 * @returns {JSX.Element}
 */
export default function AdminPage() {
  const [questions, setQuestions] = useState([]);
  const [filterLevel, setFilterLevel] = useState("all");
  const [panel, setPanel] = useState("list");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState("");

  const totalByLevel = useMemo(() => {
    const map = new Map();
    for (const item of questions) {
      const key = String(item.level);
      map.set(key, (map.get(key) || 0) + 1);
    }
    return map;
  }, [questions]);

  async function loadQuestions(level = filterLevel) {
    setIsLoading(true);
    setStatus("Chargement des questions...");

    try {
      const query = level === "all" ? "" : `?level=${encodeURIComponent(level)}`;
      const data = await apiFetch(`/questions${query}`);
      setQuestions(Array.isArray(data) ? data : []);
      setStatus("");
    } catch (error) {
      setStatus(error.message || "Impossible de charger les questions.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadQuestions(filterLevel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterLevel]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function startCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setPanel("form");
    setStatus("");
  }

  function startEdit(item) {
    setEditingId(item.id);
    setForm(normalizeQuestionForForm(item));
    setPanel("form");
    setStatus("");
  }

  async function submitForm(event) {
    event.preventDefault();
    setIsSaving(true);
    setStatus(editingId ? "Mise a jour en cours..." : "Creation en cours...");

    try {
      const payload = buildPayload(form);

      if (editingId) {
        await apiFetch(`/questions/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload)
        });
      } else {
        await apiFetch("/questions", {
          method: "POST",
          body: JSON.stringify(payload)
        });
      }

      await loadQuestions(filterLevel);
      setStatus(editingId ? "Question mise a jour." : "Question creee.");
      setEditingId(null);
      setForm(EMPTY_FORM);
      setPanel("list");
    } catch (error) {
      setStatus(error.message || "Erreur lors de l'enregistrement.");
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteQuestion(id) {
    const ok = window.confirm("Supprimer cette question ? Cette action est definitive.");
    if (!ok) {
      return;
    }

    setStatus("Suppression en cours...");

    try {
      await apiFetch(`/questions/${id}`, { method: "DELETE" });
      await loadQuestions(filterLevel);
      setStatus("Question supprimee.");
    } catch (error) {
      setStatus(error.message || "Suppression impossible.");
    }
  }

  return (
    <section className="card space-y-4">
      <header className="space-y-2">
        <h1 className="section-title">Console Admin</h1>
        <p className="status-text text-sm">Gestion des questions quiz: creer, modifier, supprimer.</p>
      </header>

      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          className={`rounded-full px-4 py-2 font-semibold transition ${
            panel === "list" ? "bg-emerald-700 text-white" : "btn-ghost"
          }`}
          onClick={() => setPanel("list")}
        >
          Menu questions
        </button>
        <button
          type="button"
          className={`rounded-full px-4 py-2 font-semibold transition ${
            panel === "form" && !editingId ? "bg-emerald-700 text-white" : "btn-ghost"
          }`}
          onClick={startCreate}
        >
          Nouvelle question
        </button>
      </div>

      {panel === "list" && (
        <div className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <label className="status-text text-sm">
              Filtre niveau
              <select
                className="input-field mt-1"
                value={filterLevel}
                onChange={(event) => setFilterLevel(event.target.value)}
              >
                <option value="all">Tous</option>
                <option value="1">Niveau 1</option>
                <option value="2">Niveau 2</option>
                <option value="3">Niveau 3</option>
                <option value="4">Niveau 4</option>
                <option value="5">Niveau 5</option>
              </select>
            </label>

            <article className="rounded-2xl border border-amber-800/20 bg-white/75 p-3">
              <p className="text-xs uppercase tracking-wide text-amber-950/70">Total affiche</p>
              <p className="font-title text-2xl text-amber-950">{questions.length}</p>
            </article>

            <article className="rounded-2xl border border-amber-800/20 bg-white/75 p-3">
              <p className="text-xs uppercase tracking-wide text-amber-950/70">Niveaux presents</p>
              <p className="font-semibold text-amber-950">
                {[...totalByLevel.entries()].map(([level, count]) => `N${level}:${count}`).join(" • ") || "Aucun"}
              </p>
            </article>
          </div>

          {isLoading && <p className="status-text text-sm">Chargement...</p>}

          {!isLoading && questions.length === 0 && (
            <p className="status-text text-sm">Aucune question pour ce filtre.</p>
          )}

          <div className="space-y-2">
            {questions.map((item) => (
              <article key={item.id} className="rounded-2xl border border-amber-800/20 bg-white/80 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-amber-950">#{item.id} • Niveau {item.level}</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => startEdit(item)}
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      className="btn-gold"
                      onClick={() => deleteQuestion(item.id)}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
                <p className="mt-2 font-semibold text-amber-950">{item.question}</p>
                <div className="mt-2 grid gap-1 text-sm text-amber-950/85">
                  <p>A: {item.option_a}</p>
                  <p>B: {item.option_b}</p>
                  <p>C: {item.option_c}</p>
                  <p>D: {item.option_d}</p>
                  <p className="font-semibold">Bonne reponse: {item.correct_option}</p>
                </div>
                {item.explanation && <p className="status-text mt-2 text-sm">Explication: {item.explanation}</p>}
              </article>
            ))}
          </div>
        </div>
      )}

      {panel === "form" && (
        <form className="grid gap-3" onSubmit={submitForm}>
          <p className="font-semibold text-amber-950">
            {editingId ? `Edition question #${editingId}` : "Creation d'une nouvelle question"}
          </p>

          <label className="status-text text-sm">
            Niveau
            <input
              className="input-field mt-1"
              type="number"
              min={1}
              max={99}
              name="level"
              value={form.level}
              onChange={updateField}
              required
            />
          </label>

          <label className="status-text text-sm">
            Question
            <textarea
              className="input-field mt-1 min-h-20"
              name="question"
              value={form.question}
              onChange={updateField}
              required
            />
          </label>

          <div className="grid gap-2 sm:grid-cols-2">
            <label className="status-text text-sm">
              Option A
              <input className="input-field mt-1" name="optionA" value={form.optionA} onChange={updateField} required />
            </label>
            <label className="status-text text-sm">
              Option B
              <input className="input-field mt-1" name="optionB" value={form.optionB} onChange={updateField} required />
            </label>
            <label className="status-text text-sm">
              Option C
              <input className="input-field mt-1" name="optionC" value={form.optionC} onChange={updateField} required />
            </label>
            <label className="status-text text-sm">
              Option D
              <input className="input-field mt-1" name="optionD" value={form.optionD} onChange={updateField} required />
            </label>
          </div>

          <label className="status-text text-sm">
            Bonne reponse
            <select
              className="input-field mt-1"
              name="correctOption"
              value={form.correctOption}
              onChange={updateField}
              required
            >
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="C">C</option>
              <option value="D">D</option>
            </select>
          </label>

          <label className="status-text text-sm">
            Explication (optionnelle)
            <textarea
              className="input-field mt-1 min-h-20"
              name="explanation"
              value={form.explanation}
              onChange={updateField}
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" type="submit" disabled={isSaving}>
              {isSaving ? "Enregistrement..." : editingId ? "Mettre a jour" : "Creer"}
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setPanel("list");
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
            >
              Retour liste
            </button>
          </div>
        </form>
      )}

      {status && <p className="status-text text-sm">{status}</p>}
    </section>
  );
}

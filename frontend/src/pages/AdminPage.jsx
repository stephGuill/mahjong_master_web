/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/pages/AdminPage.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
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
  const [inviteRows, setInviteRows] = useState([]);
  const [inviteFilters, setInviteFilters] = useState({ eventCode: "worldcup", eventCountryCode: "", status: "all" });
  const [inviteLoading, setInviteLoading] = useState(false);
  const [registrationRows, setRegistrationRows] = useState([]);
  const [registrationLoading, setRegistrationLoading] = useState(false);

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

  useEffect(() => {
    if (panel !== "invites") {
      return;
    }

    loadInvites(inviteFilters);
    loadRegistrations(inviteFilters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panel]);

  async function loadInvites(filters = inviteFilters) {
    setInviteLoading(true);
    setStatus("Chargement des invitations...");

    try {
      const params = new URLSearchParams();
      if (filters.eventCode && filters.eventCode !== "all") {
        params.set("eventCode", filters.eventCode);
      }
      if (filters.eventCountryCode) {
        params.set("eventCountryCode", filters.eventCountryCode.toUpperCase());
      }
      if (filters.status && filters.status !== "all") {
        params.set("status", filters.status);
      }

      const query = params.toString() ? `?${params.toString()}` : "";
      const data = await apiFetch(`/invites/admin${query}`);
      setInviteRows(Array.isArray(data) ? data : []);
      setStatus("");
    } catch (error) {
      setStatus(error.message || "Impossible de charger les invitations admin.");
    } finally {
      setInviteLoading(false);
    }
  }

  async function loadRegistrations(filters = inviteFilters) {
    setRegistrationLoading(true);

    try {
      const data = await apiFetch("/games/worldcup/registrations");
      const rows = Array.isArray(data) ? data : [];
      const countryCode = String(filters.eventCountryCode || "").toUpperCase();
      const filteredRows = countryCode
        ? rows.filter((row) => String(row.country_code || "").toUpperCase() === countryCode)
        : rows;
      setRegistrationRows(filteredRows);
    } catch (error) {
      setStatus(error.message || "Impossible de charger les inscriptions World Cup.");
      setRegistrationRows([]);
    } finally {
      setRegistrationLoading(false);
    }
  }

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

  function updateInviteFilter(event) {
    const { name, value } = event.target;
    setInviteFilters((prev) => ({ ...prev, [name]: value }));
  }

  return (
    <section className="card space-y-4 admin-console">
      <header className="space-y-2">
        <h1 className="section-title">Console Admin</h1>
        <p className="status-text text-sm">Gestion des questions quiz: creer, modifier, supprimer.</p>
      </header>

      <div className="grid gap-2 sm:grid-cols-3">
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
        <button
          type="button"
          className={`rounded-full px-4 py-2 font-semibold transition ${
            panel === "invites" ? "bg-emerald-700 text-white" : "btn-ghost"
          }`}
          onClick={() => setPanel("invites")}
        >
          Invitations evenement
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

      {panel === "invites" && (
        <div className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-4">
            <label className="status-text text-sm">
              Evenement
              <select
                className="input-field mt-1"
                name="eventCode"
                value={inviteFilters.eventCode}
                onChange={updateInviteFilter}
              >
                <option value="all">Tous</option>
                <option value="worldcup">World Cup</option>
              </select>
            </label>

            <label className="status-text text-sm">
              Pays
              <input
                className="input-field mt-1"
                name="eventCountryCode"
                value={inviteFilters.eventCountryCode}
                onChange={updateInviteFilter}
                maxLength={3}
                placeholder="FRA"
              />
            </label>

            <label className="status-text text-sm">
              Statut
              <select
                className="input-field mt-1"
                name="status"
                value={inviteFilters.status}
                onChange={updateInviteFilter}
              >
                <option value="all">Tous</option>
                <option value="pending">En attente</option>
                <option value="accepted">Acceptees</option>
              </select>
            </label>

            <div className="flex items-end">
              <button
                type="button"
                className="btn-primary w-full"
                onClick={() => {
                  loadInvites(inviteFilters);
                  loadRegistrations(inviteFilters);
                }}
                disabled={inviteLoading || registrationLoading}
              >
                {inviteLoading || registrationLoading ? "Filtrage..." : "Filtrer"}
              </button>
            </div>
          </div>

          <article className="rounded-2xl border border-amber-800/20 bg-white/75 p-3">
            <p className="text-xs uppercase tracking-wide text-amber-950/70">Total invitations</p>
            <p className="font-title text-2xl text-amber-950">{inviteRows.length}</p>
          </article>

          <article className="rounded-2xl border border-amber-800/20 bg-white/75 p-3">
            <p className="text-xs uppercase tracking-wide text-amber-950/70">Inscriptions World Cup</p>
            <p className="font-title text-2xl text-amber-950">{registrationRows.length}</p>
          </article>

          {inviteLoading && <p className="status-text text-sm">Chargement...</p>}

          {!inviteLoading && inviteRows.length === 0 && (
            <p className="status-text text-sm">Aucune invitation pour ces filtres.</p>
          )}

          <div className="space-y-2">
            {inviteRows.map((row) => (
              <article key={row.id} className="rounded-2xl border border-amber-800/20 bg-white/80 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-amber-950">#{row.id} • {row.event_code || "standard"} • {row.event_country_code || "---"}</p>
                  <span className={`podium-pack ${row.accepted_at ? "pack-1" : "pack-3"}`}>
                    {row.accepted_at ? "Acceptee" : "En attente"}
                  </span>
                </div>
                <div className="mt-2 grid gap-1 text-sm text-amber-950/85">
                  <p>Destinataire: {row.recipient_email}</p>
                  <p>Envoyeur: {row.sender_username} ({row.sender_email})</p>
                  <p>Message: {row.invite_message || "-"}</p>
                  <p>Envoyee le: {new Date(row.created_at).toLocaleString("fr-FR")}</p>
                  <p>Expiration: {new Date(row.expires_at).toLocaleString("fr-FR")}</p>
                  <p>Acceptation: {row.accepted_at ? new Date(row.accepted_at).toLocaleString("fr-FR") : "Non"}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="panel-separator" />

          <h3 className="font-title text-xl text-amber-900">Inscriptions World Cup</h3>
          {registrationLoading && <p className="status-text text-sm">Chargement des inscriptions...</p>}
          {!registrationLoading && registrationRows.length === 0 && (
            <p className="status-text text-sm">Aucune inscription World Cup pour ces filtres.</p>
          )}
          <div className="space-y-2">
            {registrationRows.map((row) => (
              <article key={`${row.id}-${row.user_id}`} className="rounded-2xl border border-amber-800/20 bg-white/80 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-amber-950">#{row.id} • {row.country_code} • {row.country_name || "Pays"}</p>
                  <span className="podium-pack pack-2">{row.source || "web"}</span>
                </div>
                <div className="mt-2 grid gap-1 text-sm text-amber-950/85">
                  <p>Joueur: {row.username || "Inconnu"} ({row.email || "-"})</p>
                  <p>Inscription: {row.created_at ? new Date(row.created_at).toLocaleString("fr-FR") : "-"}</p>
                  <p>Mise a jour: {row.updated_at ? new Date(row.updated_at).toLocaleString("fr-FR") : "-"}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {status && <p className="status-text text-sm">{status}</p>}
    </section>
  );
}

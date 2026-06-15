<!-- EXPLICATION FICHIER: docs/13-glossaire-illustre.md - Document de reference pour le projet. -->
# 12 - Glossaire illustre (avec exemples du projet)

Objectif: associer chaque notion technique a un extrait reel du code MAHJONG MASTER WEB.

## 1) Route API

Definition: URL backend qui expose une action.

Exemple:

```js
// backend/src/routes/authRoutes.js
router.post("/register", register);
router.post("/login", login);
```

## 2) Controller

Definition: fonction qui traite la requete et construit la reponse.

Exemple:

```js
// backend/src/controllers/leaderboardController.js
export async function getLeaderboard(req, res, next) {
  const limit = req.query.limit ? Number(req.query.limit) : 20;
  const rows = await getTopScores(limit);
  return res.json(rows);
}
```

## 3) Model

Definition: couche SQL (lecture/ecriture base).

Exemple:

```js
// backend/src/models/gameModel.js
export async function getTopScores(limit = 20) {
  const sql = `
    SELECT g.id, g.score, g.level_reached, g.created_at, u.username
    FROM games g
    LEFT JOIN users u ON u.id = g.user_id
    ORDER BY g.score DESC, g.created_at ASC
    LIMIT $1
  `;
  const result = await query(sql, [limit]);
  return result.rows;
}
```

## 4) Middleware

Definition: filtre execute avant le controller.

Exemple:

```js
// backend/src/middleware/authMiddleware.js
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Token manquant" });
  req.user = jwt.verify(token, process.env.JWT_SECRET);
  return next();
}
```

## 5) JWT

Definition: jeton de session signe contenant l'identite.

Exemple:

```js
// backend/src/controllers/authController.js
function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "2h" },
  );
}
```

## 6) Client API frontend

Definition: fonction centralisee pour appeler l'API.

Exemple:

```js
// frontend/src/services/api.js
export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem("mmw_token");
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!response.ok) throw new Error("Erreur API");
  return response.json();
}
```

## 7) Hook useState

Definition: stocke un etat local reactif.

Exemple:

```jsx
// frontend/src/components/MahjongBoard.jsx
const [level, setLevel] = useState(1);
const [score, setScore] = useState(0);
const [quiz, setQuiz] = useState(null);
```

## 8) Hook useEffect

Definition: execute un effet secondaire selon des dependances.

Exemple:

```jsx
// frontend/src/pages/LeaderboardPage.jsx
useEffect(() => {
  apiFetch("/leaderboard")
    .then(setRows)
    .catch(() => {
      setError("API indisponible");
    });
}, []);
```

## 9) Hook useMemo

Definition: met en cache un calcul derive.

Exemple:

```jsx
// frontend/src/components/MahjongBoard.jsx
const hasFreePair = useMemo(() => countFreePairs(tiles) > 0, [tiles]);
```

## 10) localStorage

Definition: stockage local navigateur.

Exemple:

```js
// frontend/src/pages/AuthPage.jsx
localStorage.setItem("mmw_token", data.token);
localStorage.setItem("mmw_user", JSON.stringify(data.user));
```

## 11) Layout ASCII de plateau

Definition: forme d'un niveau en texte (# = tuile, . = vide).

Exemple:

```js
// frontend/src/data/boardLayouts.js
base: [
  "....####....",
  "...######...",
  "..########..",
  "...######...",
  "....####....",
];
```

## 12) Regle tuile libre

Definition: jouable si pas de tuile au-dessus et un cote libre.

Exemple:

```js
// frontend/src/components/MahjongBoard.jsx
const hasAbove = allTiles.some(
  (other) =>
    !other.removed &&
    other.z > tile.z &&
    other.x === tile.x &&
    other.y === tile.y,
);
const hasLeft = allTiles.some(
  (other) =>
    !other.removed &&
    other.z === tile.z &&
    other.y === tile.y &&
    other.x === tile.x - 1,
);
const hasRight = allTiles.some(
  (other) =>
    !other.removed &&
    other.z === tile.z &&
    other.y === tile.y &&
    other.x === tile.x + 1,
);
return !hasLeft || !hasRight;
```

## 13) Deadlock et auto-melange

Definition: plus aucune paire jouable, on debloque via melange.

Exemple:

```jsx
// frontend/src/components/MahjongBoard.jsx
const isDeadlocked = remainingNormal > 0 && !hasFreePair;
if (isDeadlocked) {
  reshuffleBoard(true);
}
```

## 14) Intuition (hint)

Definition: surligne une paire disponible.

Exemple:

```jsx
// frontend/src/components/MahjongBoard.jsx
setHintedIds([pair[0].id, pair[1].id]);
setMessage("Intuition activee: une paire jouable est surlignee.");
```

## 15) Undo / Reprendre

Definition: revenir au snapshot precedent.

Exemple:

```jsx
// frontend/src/components/MahjongBoard.jsx
const previous = history[history.length - 1];
setTiles(previous.tiles);
setScore(previous.score);
setHistory((prev) => prev.slice(0, -1));
```

## 16) Responsive mobile (barre sticky)

Definition: actions fixes en bas sur petit ecran.

Exemple:

```css
/* frontend/src/styles.css */
.mobile-sticky-actions {
  position: fixed;
  left: 8px;
  right: 8px;
  bottom: calc(8px + env(safe-area-inset-bottom, 0px));
}
```

## 17) Build production

Definition: compilation optimisee des assets frontend.

Exemple de commande:

```bash
npm run build
```

## 18) Bons reflexes de lecture

- Commencer par les points d'entree: backend/src/server.js et frontend/src/main.jsx
- Suivre ensuite le flux complet: route -> controller -> model -> DB
- Cote front: page -> composant -> service API -> backend

---

Pour aller plus loin:

- Voir aussi docs/09-architecture-code-runtime.md
- Puis appliquer le parcours docs/10-guide-lecture-60min.md

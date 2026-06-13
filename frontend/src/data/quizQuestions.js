// Banque locale de questions par niveau; utilisee par le moteur de tuiles quiz.
// Les questions sont ordonnees par niveau de difficulte croissant pour faciliter le picking.
export const quizQuestions = [
  {
    id: 1,
    level: 1,
    question: "Que signifie HTML ?",
    options: [
      "HyperText Markup Language",
      "HighText Markdown Language",
      "Hyperlinks and Text Main Language",
      "Home Tool Markup Language"
    ],
    answerIndex: 0,
    explanation: "HTML structure le contenu des pages web."
  },
  {
    id: 2,
    level: 1,
    question: "Quel hook React gere un etat local ?",
    options: ["useMemo", "useRef", "useState", "useEffect"],
    answerIndex: 2,
    explanation: "useState cree et met a jour un etat local dans un composant."
  },
  {
    id: 3,
    level: 2,
    question: "Quel verbe HTTP est utilise pour une mise a jour partielle ?",
    options: ["GET", "PATCH", "POST", "OPTIONS"],
    answerIndex: 1,
    explanation: "PATCH sert aux mises a jour partielles d'une ressource."
  },
  {
    id: 4,
    level: 2,
    question: "A quoi sert un JWT ?",
    options: [
      "Compresser des images",
      "Stocker des fichiers statiques",
      "Transmettre une identite signee",
      "Compiler JavaScript"
    ],
    answerIndex: 2,
    explanation: "JWT transporte des informations signees pour l'authentification."
  },
  {
    id: 5,
    level: 3,
    question: "En SQL, quel type de relation est N-N ?",
    options: [
      "Une table vers elle-meme",
      "Une relation via table de jointure",
      "Une cle primaire composee",
      "Une vue materialisee"
    ],
    answerIndex: 1,
    explanation: "Une relation many-to-many passe par une table associative."
  },
  {
    id: 6,
    level: 3,
    question: "Quelle pratique securise le mot de passe cote serveur ?",
    options: ["Base64", "Hash + Salt", "JWT uniquement", "URL encoding"],
    answerIndex: 1,
    explanation: "On stocke un hash sale, jamais le mot de passe en clair."
  },
  {
    id: 7,
    level: 1,
    question: "Quel selecteur CSS cible un element avec l'id menu ?",
    options: [".menu", "#menu", "menu", "*menu"],
    answerIndex: 1,
    explanation: "Le prefixe # cible un id unique en CSS."
  },
  {
    id: 8,
    level: 1,
    question: "Quelle commande Git envoie les commits locaux vers le remote ?",
    options: ["git pull", "git merge", "git push", "git stash"],
    answerIndex: 2,
    explanation: "git push publie les commits sur le depot distant."
  },
  {
    id: 9,
    level: 2,
    question: "Dans REST, quel code HTTP indique une creation reussie ?",
    options: ["200", "201", "204", "301"],
    answerIndex: 1,
    explanation: "201 Created confirme qu'une ressource a ete creee."
  },
  {
    id: 10,
    level: 2,
    question: "Quel index SQL est le plus adapte pour une recherche exacte frequente ?",
    options: ["B-Tree", "HashMap JS", "Bitmap image", "Heap"],
    answerIndex: 0,
    explanation: "B-Tree est l'index standard pour l'egalite et les ranges."
  },
  {
    id: 11,
    level: 3,
    question: "En React, pourquoi utiliser useMemo ?",
    options: [
      "Eviter les rerenders inutiles de calculs couteux",
      "Remplacer useState",
      "Faire des appels reseau",
      "Router entre les pages"
    ],
    answerIndex: 0,
    explanation: "useMemo memorise un resultat de calcul selon des dependances."
  },
  {
    id: 12,
    level: 3,
    question: "Que protege principalement un middleware rate-limit ?",
    options: ["Le CSS", "Le DNS", "Les endpoints contre les abus", "Les migrations"],
    answerIndex: 2,
    explanation: "Le rate limiting limite le nombre de requetes par client."
  },
  {
    id: 13,
    level: 4,
    question: "Dans PostgreSQL, quelle clause verrouille des lignes lues pour update ?",
    options: ["FOR UPDATE", "LOCK TABLE ONLY READ", "ON CONFLICT", "WITH HOLD"],
    answerIndex: 0,
    explanation: "FOR UPDATE reserve les lignes pour eviter des ecritures concurrentes."
  },
  {
    id: 14,
    level: 4,
    question: "Quel est le risque principal d'un CORS trop permissif en production ?",
    options: [
      "Latence DNS",
      "Appels non autorises depuis des origines tierces",
      "Perte de styles Tailwind",
      "Erreurs de typage"
    ],
    answerIndex: 1,
    explanation: "Un CORS ouvert peut permettre a des sites tiers d'appeler votre API."
  },
  {
    id: 15,
    level: 5,
    question: "Quelle strategie est la plus robuste pour les mots de passe en 2026 ?",
    options: ["MD5", "SHA1", "bcrypt/argon2 avec sel et cout adapte", "Base64 + JWT"],
    answerIndex: 2,
    explanation: "bcrypt/argon2 sont adaptes car lents et configures avec un cout."
  },
  {
    id: 16,
    level: 5,
    question: "Dans un systeme JWT, ou stocker idealement le token pour reduire XSS ?",
    options: ["localStorage", "sessionStorage", "Cookie HttpOnly", "Dans l'URL"],
    answerIndex: 2,
    explanation: "Un cookie HttpOnly limite l'acces du token via JavaScript."
  },
  {
    id: 17,
    level: 6,
    question: "Quel pattern aide a garder un domaine metier isole de l'infra ?",
    options: ["MVC sans couches", "Hexagonal architecture", "Single file app", "Monolithe SQL only"],
    answerIndex: 1,
    explanation: "L'architecture hexagonale separe domaine, adaptateurs et infrastructure."
  },
  {
    id: 18,
    level: 6,
    question: "Quel test verifie le mieux le parcours complet utilisateur cote web ?",
    options: ["Unit test pur", "Lint", "E2E", "Test snapshot CSS"],
    answerIndex: 2,
    explanation: "Le test E2E valide le flux reel de bout en bout."
  },
  {
    id: 19,
    level: 4,
    question: "Quel en-tete HTTP aide a limiter l'inclusion de scripts non autorises ?",
    options: ["CSP", "ETag", "Accept-Language", "Server-Timing"],
    answerIndex: 0,
    explanation: "Content-Security-Policy limite les sources de scripts et de ressources."
  },
  {
    id: 20,
    level: 4,
    question: "Quel hook React est adapte pour lancer une requete apres affichage ?",
    options: ["useState", "useEffect", "useId", "useContext uniquement"],
    answerIndex: 1,
    explanation: "useEffect permet d'executer des effets de bord comme les appels API."
  },
  {
    id: 21,
    level: 5,
    question: "En SQL, quel mot-cle evite les doublons dans un resultat ?",
    options: ["GROUP", "UNIQUE", "DISTINCT", "FILTER"],
    answerIndex: 2,
    explanation: "DISTINCT supprime les lignes dupliquees dans le jeu de resultats."
  },
  {
    id: 22,
    level: 5,
    question: "Quel est l'interet principal d'un index compose (a, b) ?",
    options: [
      "Compresser la table",
      "Optimiser les requetes filtrant d'abord sur a",
      "Supprimer les verrous",
      "Eviter toute transaction"
    ],
    answerIndex: 1,
    explanation: "Un index compose est surtout efficace si le predicat commence par la premiere colonne."
  },
  {
    id: 23,
    level: 5,
    question: "Quel code HTTP renvoyer pour une ressource absente ?",
    options: ["302", "404", "409", "422"],
    answerIndex: 1,
    explanation: "404 Not Found indique que la ressource demandee n'existe pas."
  },
  {
    id: 24,
    level: 5,
    question: "Quel mecanisme empeche une injection SQL dans les requetes dynamiques ?",
    options: ["Minifier le JS", "Requetes parametrees", "JWT signe", "Compression gzip"],
    answerIndex: 1,
    explanation: "Les placeholders et parametres separes evitent l'injection SQL."
  },
  {
    id: 25,
    level: 6,
    question: "Quel type de cache HTTP est valide avec une revalidation conditionnelle ?",
    options: ["Cache-Control: no-store", "ETag + If-None-Match", "Set-Cookie", "Upgrade"],
    answerIndex: 1,
    explanation: "ETag permet une revalidation efficace et peut retourner 304 Not Modified."
  },
  {
    id: 26,
    level: 6,
    question: "Dans Docker, quel avantage principal apporte une image multi-stage ?",
    options: [
      "Augmenter la taille finale",
      "Construire et livrer une image plus legere",
      "Eviter le reseau",
      "Remplacer la CI"
    ],
    answerIndex: 1,
    explanation: "Multi-stage separe build et runtime pour reduire la taille et la surface d'attaque."
  },
  {
    id: 27,
    level: 6,
    question: "Quel est le role d'un reverse proxy devant une API ?",
    options: ["Compiler React", "Terminer TLS et router", "Hash des mots de passe", "Executer SQL"],
    answerIndex: 1,
    explanation: "Un reverse proxy gere TLS, routage, caching et parfois rate limiting."
  },
  {
    id: 28,
    level: 6,
    question: "Quelle strategie aide a eviter les regressions lors d'un refactor important ?",
    options: ["Supprimer les tests", "Tests automatises + petits commits", "Un seul commit geant", "Pas de revue"],
    answerIndex: 1,
    explanation: "Des tests fiables et des commits increments limitent le risque de regression."
  },
  {
    id: 29,
    level: 7,
    question: "Quel isolement de transaction evite les lectures sales ?",
    options: ["Read Uncommitted", "Read Committed", "Snapshot Disabled", "No Lock"],
    answerIndex: 1,
    explanation: "Read Committed empeche de lire des donnees non validees."
  },
  {
    id: 30,
    level: 7,
    question: "Quel est le principal benefice d'un message broker dans une architecture web ?",
    options: ["Remplacer SQL", "Decoupler les traitements asynchrones", "Supprimer l'auth", "Eviter le logging"],
    answerIndex: 1,
    explanation: "Un broker decouple producteurs et consommateurs pour lisser la charge."
  },
  {
    id: 31,
    level: 7,
    question: "Que mesure surtout le p95 d'un endpoint API ?",
    options: ["La moyenne exacte", "La latence des cas lents frequents", "Le taux d'erreur", "Le CPU idle"],
    answerIndex: 1,
    explanation: "Le p95 montre la latence sous laquelle passent 95% des requetes."
  },
  {
    id: 32,
    level: 7,
    question: "Quel pattern React evite le prop drilling sur des donnees globales ?",
    options: ["useContext", "useId", "Fragment", "memo CSS"],
    answerIndex: 0,
    explanation: "useContext partage des donnees transverses sans passer par chaque niveau."
  },
  {
    id: 33,
    level: 8,
    question: "Quel type de test cible les interactions entre modules sans UI complete ?",
    options: ["Test d'integration", "Lint", "Smoke DNS", "A/B test"],
    answerIndex: 0,
    explanation: "Le test d'integration valide le comportement combine de plusieurs composants."
  },
  {
    id: 34,
    level: 8,
    question: "Dans une API REST, quel principe aide a la scalabilite horizontale ?",
    options: ["Etat serveur par session", "Stateless", "Fichier local partage", "Singleton global mutable"],
    answerIndex: 1,
    explanation: "Le stateless facilite la repartition des requetes entre plusieurs instances."
  },
  {
    id: 35,
    level: 8,
    question: "Quel outil suit les erreurs runtime cote frontend en production ?",
    options: ["Sentry", "Prettier", "Nodemon", "Tailwind CLI"],
    answerIndex: 0,
    explanation: "Un outil type Sentry centralise les erreurs JS et leur contexte."
  },
  {
    id: 36,
    level: 8,
    question: "Quel risque survient si une cle API est exposee dans le bundle frontend ?",
    options: ["Aucun", "Utilisation abusive par des tiers", "Gain de performances", "Moins de logs"],
    answerIndex: 1,
    explanation: "Une cle exposee peut etre recuperee et utilisee hors de votre controle."
  },
  {
    id: 37,
    level: 9,
    question: "Quel principe SOLID encourage la dependance vers des abstractions ?",
    options: ["SRP", "DIP", "LSP", "OCP"],
    answerIndex: 1,
    explanation: "DIP favorise les interfaces pour reduire le couplage aux details techniques."
  },
  {
    id: 38,
    level: 9,
    question: "Quel schema de release reduit le risque lors d'un deploiement progressif ?",
    options: ["Big bang unique", "Canary", "Sans monitoring", "Rollback interdit"],
    answerIndex: 1,
    explanation: "Le canary expose graduellement la nouvelle version a un sous-ensemble d'utilisateurs."
  },
  {
    id: 39,
    level: 9,
    question: "Quel signal combine utilement disponibilite et erreur applicative ?",
    options: ["Taux 5xx", "Nombre de commits", "Poids du CSS", "Version du navigateur"],
    answerIndex: 0,
    explanation: "Le taux de reponses 5xx aide a suivre la sante d'une API en production."
  },
  {
    id: 40,
    level: 9,
    question: "Quel objectif sert une policy de retention des logs ?",
    options: ["Augmenter le bruit", "Conformite et cout maitrise", "Remplacer les tests", "Eviter l'horodatage"],
    answerIndex: 1,
    explanation: "La retention encadre duree de conservation, conformite et cout de stockage."
  },
  {
    id: 41,
    level: 10,
    question: "Quelle approche durcit le plus la securite des comptes admin ?",
    options: ["Mot de passe court", "MFA + moindre privilege", "Token en URL", "Session infinie"],
    answerIndex: 1,
    explanation: "MFA et principe du moindre privilege reduisent fortement l'impact d'un compromis."
  },
  {
    id: 42,
    level: 10,
    question: "Quel indicateur complete bien la latence pour evaluer l'experience utilisateur ?",
    options: ["Error budget SLO", "Nombre de branches Git", "Version Node locale", "Taille de l'equipe"],
    answerIndex: 0,
    explanation: "L'error budget relie disponibilite cible et fiabilite observee."
  },
  {
    id: 43,
    level: 1,
    question: "Quel element HTML cree un lien cliquable ?",
    options: ["<link>", "<a>", "<button>", "<href>"],
    answerIndex: 1,
    explanation: "La balise <a> sert a creer un lien hypertexte."
  },
  {
    id: 44,
    level: 1,
    question: "Quel format est le plus courant pour echanger des donnees JSON ?",
    options: ["Texte structure", "Image binaire", "Archive zip", "Feuille de style"],
    answerIndex: 0,
    explanation: "JSON est un format texte structure tres utilise pour les API."
  },
  {
    id: 45,
    level: 2,
    question: "Quel verbe HTTP sert souvent a supprimer une ressource ?",
    options: ["GET", "POST", "DELETE", "PUT"],
    answerIndex: 2,
    explanation: "DELETE est utilise pour supprimer une ressource cote serveur."
  },
  {
    id: 46,
    level: 2,
    question: "Quel mot-cle SQL filtre les lignes selon une condition ?",
    options: ["ORDER BY", "WHERE", "JOIN", "LIMIT"],
    answerIndex: 1,
    explanation: "WHERE permet de filtrer les lignes d'une requete SQL."
  },
  {
    id: 47,
    level: 3,
    question: "A quoi sert principalement un index dans une base de donnees ?",
    options: ["A decorer les tables", "A accelerer les recherches", "A compresser les images", "A chiffrer les lignes"],
    answerIndex: 1,
    explanation: "Un index aide la base a retrouver plus vite les lignes ciblees."
  },
  {
    id: 48,
    level: 3,
    question: "Quel hook React permet de memoriser une reference mutable ?",
    options: ["useState", "useEffect", "useRef", "useMemo"],
    answerIndex: 2,
    explanation: "useRef conserve une valeur mutable sans provoquer de rerender."
  },
  {
    id: 49,
    level: 4,
    question: "Quel code HTTP signale une erreur cote serveur ?",
    options: ["200", "302", "500", "401"],
    answerIndex: 2,
    explanation: "500 indique une erreur interne du serveur."
  },
  {
    id: 50,
    level: 4,
    question: "Quel outil permet de transformer du code source en paquet de production front ?",
    options: ["Bundler", "Seeder", "Debugger", "Proxy DNS"],
    answerIndex: 0,
    explanation: "Un bundler regroupe et optimise les fichiers pour la production."
  },
  {
    id: 51,
    level: 5,
    question: "Quelle pratique aide le plus a rendre une API plus simple a maintenir ?",
    options: ["Tout mettre dans un seul fichier", "Separer routes, controleurs et services", "Supprimer les tests", "Eviter les noms de fonctions"],
    answerIndex: 1,
    explanation: "Une separation claire des couches facilite la maintenance et l'evolution."
  },
  {
    id: 52,
    level: 5,
    question: "Quel mot-cle SQL trie les resultats ?",
    options: ["GROUP BY", "ORDER BY", "HAVING", "UNION"],
    answerIndex: 1,
    explanation: "ORDER BY permet de trier les lignes d'un resultat SQL."
  },
  {
    id: 53,
    level: 6,
    question: "Quel principe consiste a ne donner que les droits necessaires ?",
    options: ["Fail open", "Moindre privilege", "Cache brutal", "Monolithe fort"],
    answerIndex: 1,
    explanation: "Le moindre privilege limite l'impact d'un compte ou service compromis."
  },
  {
    id: 54,
    level: 6,
    question: "Quel format de fichier est souvent utilise pour definir un conteneur Docker ?",
    options: ["Dockerfile", "Package.lock", "Env.json", "Build.md"],
    answerIndex: 0,
    explanation: "Le Dockerfile decrit les etapes de build d'une image."
  },
  {
    id: 55,
    level: 7,
    question: "Quel pattern permet de reduire le couplage entre emetteur et receveur ?",
    options: ["Observer", "Singleton", "Factory", "Decorator"],
    answerIndex: 0,
    explanation: "Observer permet de notifier plusieurs consommateurs sans liaison forte."
  },
  {
    id: 56,
    level: 7,
    question: "Quel mot-cle SQL sert a combiner les lignes de deux tables ?",
    options: ["JOIN", "VIEW", "INDEX", "TRIGGER"],
    answerIndex: 0,
    explanation: "JOIN permet de relier des lignes de tables differentes."
  },
  {
    id: 57,
    level: 8,
    question: "Quel indicateur aide a suivre la qualite de service plutot que la seule charge ?",
    options: ["SLO", "Nom du fichier", "Theme CSS", "Taille du bundle"],
    answerIndex: 0,
    explanation: "Un SLO mesure un objectif de qualite de service."
  },
  {
    id: 58,
    level: 8,
    question: "Quelle pratique frontend aide le plus contre le chargement initial trop lourd ?",
    options: ["Lazy loading", "Inline tout", "Supprimer le cache", "Montrer plus de polices"],
    answerIndex: 0,
    explanation: "Le lazy loading retarde le chargement des ressources non immediates."
  },
  {
    id: 59,
    level: 9,
    question: "Quel systeme de mise a jour limite la prise de risque lors d'un deploiement ?",
    options: ["Blue-green", "Hard reset", "One-shot", "Patch manuel"],
    answerIndex: 0,
    explanation: "Le blue-green facilite le basculement et le retour arriere rapide."
  },
  {
    id: 60,
    level: 10,
    question: "Quel signal permet le mieux de detecter une degradation progressive en production ?",
    options: ["Tendance des p95 et erreurs", "Nombre d'icones", "Version du navigateur", "Theme local"],
    answerIndex: 0,
    explanation: "Combiner latence p95 et erreurs permet de voir une degradation avant la panne."
  }
];

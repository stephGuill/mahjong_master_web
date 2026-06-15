/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/data/quizQuestions.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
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
  },
  {
    id: 61,
    level: 1,
    question: "Quel element HTML contient le titre affiche dans l'onglet du navigateur ?",
    options: ["<meta>", "<title>", "<header>", "<caption>"],
    answerIndex: 1,
    explanation: "La balise <title> definit le titre du document dans l'onglet du navigateur."
  },
  {
    id: 62,
    level: 1,
    question: "Quel type CSS place un element en flux flexible horizontal ou vertical ?",
    options: ["block", "inline", "flex", "sticky"],
    answerIndex: 2,
    explanation: "display: flex permet d'organiser facilement des elements sur un axe."
  },
  {
    id: 63,
    level: 1,
    question: "Quel mot-cle JavaScript declare une constante ?",
    options: ["var", "const", "let", "static"],
    answerIndex: 1,
    explanation: "const declare une variable qui ne peut pas etre reaffectee."
  },
  {
    id: 64,
    level: 1,
    question: "Quel attribut HTML aide a decrire une image pour l'accessibilite ?",
    options: ["src", "title", "alt", "rel"],
    answerIndex: 2,
    explanation: "L'attribut alt fournit une description textuelle de l'image."
  },
  {
    id: 65,
    level: 1,
    question: "Quel outil lance souvent un serveur local pendant le developpement frontend ?",
    options: ["Vite", "FTP", "Cron", "SSH"],
    answerIndex: 0,
    explanation: "Vite sert souvent a demarrer un serveur de dev rapide pour le frontend."
  },
  {
    id: 66,
    level: 1,
    question: "Quel symbole ouvre generalement un commentaire sur une ligne en JavaScript ?",
    options: ["<!--", "//", "##", "**"],
    answerIndex: 1,
    explanation: "// sert a commenter une seule ligne en JavaScript."
  },
  {
    id: 67,
    level: 2,
    question: "Quel verbe HTTP remplace generalement completement une ressource ?",
    options: ["PATCH", "PUT", "TRACE", "HEAD"],
    answerIndex: 1,
    explanation: "PUT est classiquement utilise pour remplacer l'etat complet d'une ressource."
  },
  {
    id: 68,
    level: 2,
    question: "En SQL, quelle commande ajoute une nouvelle ligne ?",
    options: ["APPEND", "MERGE", "INSERT", "ADD ROW"],
    answerIndex: 2,
    explanation: "INSERT ajoute une ou plusieurs lignes dans une table."
  },
  {
    id: 69,
    level: 2,
    question: "Quel hook React permet d'acceder a une valeur mutable sans rerender ?",
    options: ["useRef", "useLayout", "useContext", "useSync"],
    answerIndex: 0,
    explanation: "useRef stocke une reference mutable persistante entre les rendus."
  },
  {
    id: 70,
    level: 2,
    question: "Quel code HTTP correspond a une requete non authentifiee ?",
    options: ["401", "403", "418", "502"],
    answerIndex: 0,
    explanation: "401 Unauthorized indique qu'une authentification est requise ou invalide."
  },
  {
    id: 71,
    level: 2,
    question: "Quel fichier stocke souvent des variables d'environnement locales dans un projet Node ?",
    options: ["package.lock", ".env", "vite.svg", "README.env"],
    answerIndex: 1,
    explanation: "Le fichier .env sert souvent a definir des variables d'environnement locales."
  },
  {
    id: 72,
    level: 2,
    question: "Quel mot-cle JavaScript permet de gerer une erreur synchrone ?",
    options: ["guard", "rescue", "try/catch", "protect"],
    answerIndex: 2,
    explanation: "try/catch capture les exceptions levees dans le bloc try."
  },
  {
    id: 73,
    level: 3,
    question: "Quel avantage principal apporte la pagination dans une API ?",
    options: ["Augmenter le temps de reponse", "Limiter la taille des resultats", "Supprimer les doublons", "Eviter le JSON"],
    answerIndex: 1,
    explanation: "La pagination evite de renvoyer un volume de donnees trop important d'un coup."
  },
  {
    id: 74,
    level: 3,
    question: "Quel evenement DOM se declenche lors d'un clic utilisateur ?",
    options: ["submit", "hover", "click", "mount"],
    answerIndex: 2,
    explanation: "L'evenement click est declenche lors d'une interaction de clic."
  },
  {
    id: 75,
    level: 3,
    question: "Quel outil sert principalement a uniformiser le style du code ?",
    options: ["Prettier", "Redis", "Nginx", "RabbitMQ"],
    answerIndex: 0,
    explanation: "Prettier formate automatiquement le code selon des regles coherentes."
  },
  {
    id: 76,
    level: 3,
    question: "En SQL, que renvoie COUNT(*) ?",
    options: ["La somme", "Le nombre de lignes", "La moyenne", "Le nombre de colonnes"],
    answerIndex: 1,
    explanation: "COUNT(*) compte le nombre total de lignes dans le resultat."
  },
  {
    id: 77,
    level: 3,
    question: "Quel composant Express expose souvent les routes d'une ressource ?",
    options: ["router", "socket", "worker", "logger"],
    answerIndex: 0,
    explanation: "Un router Express regroupe les endpoints d'un domaine fonctionnel."
  },
  {
    id: 78,
    level: 3,
    question: "Quelle methode JavaScript transforme un objet en JSON texte ?",
    options: ["JSON.parse", "JSON.stringify", "Object.encode", "String.toJson"],
    answerIndex: 1,
    explanation: "JSON.stringify convertit une valeur JavaScript en chaine JSON."
  },
  {
    id: 79,
    level: 4,
    question: "Quelle entete HTTP indique souvent le format attendu en reponse ?",
    options: ["Accept", "Referer", "Host", "Origin"],
    answerIndex: 0,
    explanation: "L'entete Accept indique les types de contenu que le client peut accepter."
  },
  {
    id: 80,
    level: 4,
    question: "Dans Git, quelle commande cree un commit ?",
    options: ["git branch", "git commit", "git fetch", "git init remote"],
    answerIndex: 1,
    explanation: "git commit enregistre un instantane des modifications indexees."
  },
  {
    id: 81,
    level: 4,
    question: "Quel type de boucle d'evenements execute les callbacks asynchrones en JavaScript ?",
    options: ["Event loop", "Build loop", "CSS loop", "Query planner"],
    answerIndex: 0,
    explanation: "L'event loop orchestre l'execution des taches et callbacks asynchrones."
  },
  {
    id: 82,
    level: 4,
    question: "Quel risque est lie a l'injection XSS ?",
    options: ["Execution de script malveillant dans la page", "Suppression automatique de la base", "Crash du compilateur", "Perte du DNS"],
    answerIndex: 0,
    explanation: "Le XSS permet d'injecter du JavaScript malveillant dans la page affichee."
  },
  {
    id: 83,
    level: 4,
    question: "Quelle commande Node installe une dependance en production ?",
    options: ["npm install nom-paquet", "npm lint nom-paquet", "npm cache build", "node add"],
    answerIndex: 0,
    explanation: "npm install ajoute une dependance au projet et au package.json selon le contexte."
  },
  {
    id: 84,
    level: 4,
    question: "Quel hook React est utile pour lire une valeur de contexte partagee ?",
    options: ["useContext", "useImperativeHandle", "useDebugValue", "useId"],
    answerIndex: 0,
    explanation: "useContext lit une valeur fournie par un Context React."
  },
  {
    id: 85,
    level: 5,
    question: "Pourquoi utiliser des migrations SQL versionnees ?",
    options: ["Pour changer la police du site", "Pour suivre les evolutions du schema", "Pour remplacer les tests", "Pour eviter les index"],
    answerIndex: 1,
    explanation: "Les migrations versionnees gardent l'historique des changements du schema."
  },
  {
    id: 86,
    level: 5,
    question: "Quel mecanisme limite l'exposition d'un secret dans un depot Git ?",
    options: ["Le committer puis le cacher", "Variables d'environnement et coffre de secrets", "Le mettre dans README", "Le renommer en config.txt"],
    answerIndex: 1,
    explanation: "Les secrets doivent rester hors du code source, via env vars ou secret manager."
  },
  {
    id: 87,
    level: 5,
    question: "Quel est l'interet d'un test unitaire rapide dans une CI ?",
    options: ["Ralentir chaque push", "Donner un feedback precoce", "Remplacer le monitoring", "Eviter le lint"],
    answerIndex: 1,
    explanation: "Les tests unitaires rapides detectent vite des regressions simples."
  },
  {
    id: 88,
    level: 5,
    question: "Dans REST, pourquoi preferer des URLs stables et explicites ?",
    options: ["Pour les rendre plus longues", "Pour faciliter comprehension et evolution", "Pour empecher le cache", "Pour supprimer le JSON"],
    answerIndex: 1,
    explanation: "Des URLs stables aident la lisibilite, la maintenance et l'integration client."
  },
  {
    id: 89,
    level: 5,
    question: "Quel schema aide a documenter une API HTTP de facon outillee ?",
    options: ["OpenAPI", "SMTP", "PNG", "Bcrypt"],
    answerIndex: 0,
    explanation: "OpenAPI permet de decrire une API de facon standardisee et exploitable."
  },
  {
    id: 90,
    level: 5,
    question: "Quelle strategie reduit les conflits lors d'un travail en equipe sur Git ?",
    options: ["Branches courtes et merges frequents", "Un commit par mois", "Pas de pull avant push", "Tout sur main sans revue"],
    answerIndex: 0,
    explanation: "Des branches courtes et synchronisees regulierement limitent les conflits."
  },
  {
    id: 91,
    level: 6,
    question: "Quel outil centralise souvent l'observabilite metriques + logs + traces ?",
    options: ["Stack d'observabilite", "Compilateur CSS", "Gestionnaire d'images", "Client FTP"],
    answerIndex: 0,
    explanation: "Une stack d'observabilite regroupe metriques, logs et traces pour diagnostiquer."
  },
  {
    id: 92,
    level: 6,
    question: "Pourquoi separer lecture et ecriture dans certains systemes tres charges ?",
    options: ["Pour compliquer le code", "Pour mieux scaler les acces", "Pour supprimer les transactions", "Pour eviter HTTP"],
    answerIndex: 1,
    explanation: "Separer lecture et ecriture peut aider a mieux repartir la charge."
  },
  {
    id: 93,
    level: 6,
    question: "Quel benefice principal apporte TypeScript dans un frontend grandissant ?",
    options: ["Moins de types d'erreurs a runtime", "Compilation SQL", "Suppression des tests E2E", "Remplacement du navigateur"],
    answerIndex: 0,
    explanation: "TypeScript attrape de nombreuses erreurs de contrat avant l'execution."
  },
  {
    id: 94,
    level: 6,
    question: "Quelle approche aide a rendre un composant React plus reutilisable ?",
    options: ["Props claires et responsabilite unique", "Etat global obligatoire", "Couplage a l'API", "CSS inline partout"],
    answerIndex: 0,
    explanation: "Un composant simple, a responsabilite unique et props claires se reuse mieux."
  },
  {
    id: 95,
    level: 6,
    question: "Quel avantage apporte la compression gzip ou brotli sur le web ?",
    options: ["Plus de requetes", "Moins de donnees transferees", "Plus de duplication", "Moins de cache"],
    answerIndex: 1,
    explanation: "La compression reduit la taille des ressources envoyees au client."
  },
  {
    id: 96,
    level: 6,
    question: "Pourquoi utiliser un pool de connexions a la base ?",
    options: ["Pour ouvrir une connexion par requete sans limite", "Pour reutiliser les connexions et mieux gerer la charge", "Pour eviter SQL", "Pour desactiver les transactions"],
    answerIndex: 1,
    explanation: "Un pool evite le cout d'ouverture permanente et controle le nombre de connexions."
  },
  {
    id: 97,
    level: 7,
    question: "Quel mecanisme aide a tolerer des pannes temporaires entre services ?",
    options: ["Retry avec backoff", "Hard refresh", "Supprimer les logs", "Compiler deux fois"],
    answerIndex: 0,
    explanation: "Les retries avec backoff evitent de surcharger un service deja fragile."
  },
  {
    id: 98,
    level: 7,
    question: "Quel objectif sert un circuit breaker applicatif ?",
    options: ["Accroitre les echecs en cascade", "Couper temporairement les appels vers un service instable", "Augmenter la taille du bundle", "Remplacer HTTPS"],
    answerIndex: 1,
    explanation: "Un circuit breaker evite d'insister sur un service deja en echec."
  },
  {
    id: 99,
    level: 7,
    question: "Quel benefice apporte un idempotency key sur un POST sensible ?",
    options: ["Eviter les creations multiples lors d'un retry", "Remplacer l'auth", "Augmenter le ping", "Eviter la serialisation JSON"],
    answerIndex: 0,
    explanation: "Une cle d'idempotence empeche de dupliquer une operation critique sur reemission."
  },
  {
    id: 100,
    level: 7,
    question: "Quel type de journal est le plus utile pour correler un incident entre services ?",
    options: ["Logs structures avec trace id", "Logs aleatoires non dates", "Console locale seulement", "Capture d'ecran du terminal"],
    answerIndex: 0,
    explanation: "Des logs structures avec identifiant de trace facilitent le suivi bout en bout."
  },
  {
    id: 101,
    level: 7,
    question: "Quel usage correspond le mieux a Redis ?",
    options: ["Cache et donnees temporaires rapides", "Compilation CSS", "Signature PDF", "Serveur de mail"],
    answerIndex: 0,
    explanation: "Redis est couramment utilise comme cache, file simple ou stockage temporaire rapide."
  },
  {
    id: 102,
    level: 7,
    question: "Quel principe aide a rendre une operation d'infrastructure rejouable sans effet secondaire ?",
    options: ["Idempotence", "Singleton", "Inlining", "Shadow DOM"],
    answerIndex: 0,
    explanation: "L'idempotence permet de rejouer une action sans changer le resultat final attendu."
  },
  {
    id: 103,
    level: 8,
    question: "Quel benefice principal apporte un CDN pour les assets statiques ?",
    options: ["Latence reduite et distribution geographique", "Suppression de HTTPS", "Plus de code backend", "Moins de cache navigateur"],
    answerIndex: 0,
    explanation: "Un CDN rapproche les assets des utilisateurs et decharge l'origine."
  },
  {
    id: 104,
    level: 8,
    question: "Quel indicateur compare une nouvelle version a l'ancienne lors d'un rollout ?",
    options: ["Comparaison de metriques canary", "Nom de la branche", "Nombre de fichiers PNG", "Version de VS Code"],
    answerIndex: 0,
    explanation: "Un canary se juge en comparant erreurs, latence et comportement a la version stable."
  },
  {
    id: 105,
    level: 8,
    question: "Pourquoi isoler les jobs longs hors du thread de requete HTTP ?",
    options: ["Pour eviter de bloquer les reponses utilisateur", "Pour empecher toute journalisation", "Pour desactiver la base", "Pour remplacer le cache"],
    answerIndex: 0,
    explanation: "Les jobs longs doivent souvent partir en asynchrone pour garder l'API reactive."
  },
  {
    id: 106,
    level: 8,
    question: "Quel format est souvent prefere pour des messages d'evenements simples ?",
    options: ["JSON", "BMP", "PSD", "DOCX"],
    answerIndex: 0,
    explanation: "JSON est largement utilise pour transporter des evenements lisibles et portables."
  },
  {
    id: 107,
    level: 8,
    question: "Quelle strategie frontend aide a garder un rendu fluide avec de longues listes ?",
    options: ["Virtualisation", "Toutes les images en base64 inline", "Blocage du scroll", "Refresh complet a chaque pixel"],
    answerIndex: 0,
    explanation: "La virtualisation n'affiche qu'une partie de la liste visible a l'ecran."
  },
  {
    id: 108,
    level: 8,
    question: "Quel principe reduit la dette technique sur une API publique ?",
    options: ["Versionner et deprecier clairement", "Changer les contrats chaque semaine", "Supprimer la doc", "Melanger toutes les ressources"],
    answerIndex: 0,
    explanation: "Une evolution versionnee et documentee limite les ruptures cote clients."
  },
  {
    id: 109,
    level: 9,
    question: "Quel concept permet de restaurer un etat apres un incident grave de donnees ?",
    options: ["Backup et restauration testes", "CSS critique", "Minification HTML", "Prefetch DNS"],
    answerIndex: 0,
    explanation: "Des backups valides et testes sont indispensables pour la reprise apres incident."
  },
  {
    id: 110,
    level: 9,
    question: "Quel objectif vise une architecture event-driven ?",
    options: ["Tout synchroniser en bloquant", "Reagir a des evenements decouples", "Supprimer les files", "Eviter toute persistence"],
    answerIndex: 1,
    explanation: "L'event-driven permet a des composants de reagir sans couplage direct fort."
  },
  {
    id: 111,
    level: 9,
    question: "Quel outil aide a rejouer localement une erreur de production bien documentee ?",
    options: ["Logs, trace et payload captures", "Un fond d'ecran", "Une capture de logo", "Le nom du PC"],
    answerIndex: 0,
    explanation: "Logs, traces et payloads permettent de comprendre et reproduire un incident."
  },
  {
    id: 112,
    level: 9,
    question: "Quel risque principal accompagne un schema de base non indexe sous forte charge ?",
    options: ["Scans couteux et latence", "Plus de couleurs UI", "Moins de commits", "Plus de police CSS"],
    answerIndex: 0,
    explanation: "Sans index adaptes, les requetes peuvent devenir lentes et couteuses."
  },
  {
    id: 113,
    level: 9,
    question: "Quel principe permet d'eviter qu'un service attende indefiniment un autre service ?",
    options: ["Timeout explicite", "Boucle infinie", "Aucune supervision", "DNS local seulement"],
    answerIndex: 0,
    explanation: "Des timeouts explicites bornent l'attente et evitent les blocages prolonges."
  },
  {
    id: 114,
    level: 9,
    question: "Quel mecanisme cloud aide a absorber une hausse soudaine de trafic ?",
    options: ["Autoscaling", "Theme sombre", "Commit squashing", "Console.log"],
    answerIndex: 0,
    explanation: "L'autoscaling augmente ou reduit le nombre d'instances selon la charge."
  },
  {
    id: 115,
    level: 10,
    question: "Quelle mesure protege le plus un plan de reprise d'activite ?",
    options: ["Le tester regulierement", "Le laisser theorique", "Le cacher sans acces", "Le melanger a la charte CSS"],
    answerIndex: 0,
    explanation: "Un PRA n'a de valeur que s'il est teste et executable en conditions reelles."
  },
  {
    id: 116,
    level: 10,
    question: "Quel objectif vise un SLI bien choisi ?",
    options: ["Mesurer un comportement utile pour l'utilisateur", "Compter les emojis du code", "Lister les branches Git", "Mesurer la taille des icones"],
    answerIndex: 0,
    explanation: "Un SLI doit representer concretement une qualite de service observee."
  },
  {
    id: 117,
    level: 10,
    question: "Quel est l'interet principal d'une revue post-mortem sans blame ?",
    options: ["Apprendre et prevenir une recurrence", "Designer le logo", "Eviter les correctifs", "Supprimer le monitoring"],
    answerIndex: 0,
    explanation: "Une post-mortem sans blame favorise l'apprentissage systemique et l'amelioration."
  },
  {
    id: 118,
    level: 10,
    question: "Quel modele aide le plus a limiter l'impact d'une compromission interne ?",
    options: ["Zero Trust", "Open bar reseau", "Mot de passe partage", "Session admin unique"],
    answerIndex: 0,
    explanation: "Zero Trust impose verification, segmentation et controles explicites."
  },
  {
    id: 119,
    level: 10,
    question: "Quel signal montre qu'une architecture tient la charge mais degrade l'experience ?",
    options: ["Disponibilite stable mais p95 qui monte", "Moins d'images", "Plus de README", "Moins de commits"],
    answerIndex: 0,
    explanation: "Une dispo correcte n'empeche pas une experience degradee si la latence grimpe."
  },
  {
    id: 120,
    level: 10,
    question: "Quel choix est le plus defensif pour un endpoint critique de paiement ou d'achat ?",
    options: ["Idempotence, logs, alerting et rollback", "Pas de traces", "Requete libre sans auth", "Aucun timeout"],
    answerIndex: 0,
    explanation: "Sur un endpoint critique, il faut prevenir doublons, surveiller et pouvoir reagir vite."
  },
  {
    id: 121,
    level: 1,
    question: "Quelle balise HTML represente le contenu principal d'une page ?",
    options: ["<aside>", "<main>", "<small>", "<track>"],
    answerIndex: 1,
    explanation: "<main> identifie la zone principale du document pour la structure et l'accessibilite."
  },
  {
    id: 122,
    level: 1,
    question: "Quel selecteur CSS cible tous les paragraphes ?",
    options: [".p", "#p", "p", "*p"],
    answerIndex: 2,
    explanation: "Le selecteur p cible tous les elements <p>."
  },
  {
    id: 123,
    level: 1,
    question: "Que renvoie 2 + '2' en JavaScript ?",
    options: ["4", "22", "NaN", "Erreur"],
    answerIndex: 1,
    explanation: "Avec une chaine, l'operateur + concatene et renvoie '22'."
  },
  {
    id: 124,
    level: 1,
    question: "Quel mot-cle HTML sert a inserer un formulaire ?",
    options: ["<form>", "<inputbox>", "<fieldset> uniquement", "<send>"],
    answerIndex: 0,
    explanation: "<form> encapsule les champs et l'envoi des donnees utilisateur."
  },
  {
    id: 125,
    level: 1,
    question: "Quel type de fichier contient souvent les styles d'une page web ?",
    options: [".sql", ".css", ".env", ".md"],
    answerIndex: 1,
    explanation: "Les styles sont generalement places dans des fichiers CSS."
  },
  {
    id: 126,
    level: 1,
    question: "Quel symbole termine souvent une instruction en SQL ?",
    options: [":", ";", "#", "@"],
    answerIndex: 1,
    explanation: "Le point-virgule termine classiquement une instruction SQL."
  },
  {
    id: 127,
    level: 2,
    question: "Quel status HTTP indique qu'une requete est valide mais refusee ?",
    options: ["202", "401", "403", "429"],
    answerIndex: 2,
    explanation: "403 Forbidden signifie que l'acces est refuse malgre une requete comprise."
  },
  {
    id: 128,
    level: 2,
    question: "Quel hook React s'execute apres le rendu pour un effet de bord ?",
    options: ["useReducer", "useEffect", "useMemo", "useDebugValue"],
    answerIndex: 1,
    explanation: "useEffect sert a lancer des effets de bord apres le rendu du composant."
  },
  {
    id: 129,
    level: 2,
    question: "En SQL, quelle commande modifie des lignes existantes ?",
    options: ["ALTER", "PATCH", "UPDATE", "CHANGE ROW"],
    answerIndex: 2,
    explanation: "UPDATE modifie des lignes deja presentes dans une table."
  },
  {
    id: 130,
    level: 2,
    question: "Quel format de donnees est nativement compris par JSON.parse ?",
    options: ["Texte JSON", "Image SVG", "Binaire brut", "Feuille CSS"],
    answerIndex: 0,
    explanation: "JSON.parse attend une chaine au format JSON valide."
  },
  {
    id: 131,
    level: 2,
    question: "Quel utilitaire Git recupere les changements distants sans fusionner ?",
    options: ["git clone", "git fetch", "git reset", "git add"],
    answerIndex: 1,
    explanation: "git fetch telecharge les refs distantes sans les merger."
  },
  {
    id: 132,
    level: 2,
    question: "Quel attribut d'un input HTML masque les caracteres saisis ?",
    options: ["type='secret'", "type='password'", "mask='true'", "secure='on'"],
    answerIndex: 1,
    explanation: "type='password' masque l'affichage des caracteres saisis."
  },
  {
    id: 133,
    level: 3,
    question: "Quel benefice apporte un debounce sur un champ de recherche ?",
    options: ["Faire plus d'appels", "Limiter les appels trop frequents", "Cacher les erreurs", "Supprimer le cache"],
    answerIndex: 1,
    explanation: "Le debounce attend une pause de saisie avant de lancer l'action."
  },
  {
    id: 134,
    level: 3,
    question: "Que permet INNER JOIN en SQL ?",
    options: ["Relier des lignes correspondantes entre tables", "Creer un index", "Supprimer une colonne", "Sauvegarder la base"],
    answerIndex: 0,
    explanation: "INNER JOIN combine les lignes qui correspondent selon la condition de jointure."
  },
  {
    id: 135,
    level: 3,
    question: "Quel est le role d'un linter comme ESLint ?",
    options: ["Executer les tests E2E", "Verifier le code et certaines erreurs de style/qualite", "Compresser les images", "Gerer le DNS"],
    answerIndex: 1,
    explanation: "ESLint aide a detecter des problemes de code et a maintenir une base coherente."
  },
  {
    id: 136,
    level: 3,
    question: "Quel mot-cle JavaScript attend la resolution d'une promesse dans une fonction async ?",
    options: ["yield", "wait", "await", "resolve"],
    answerIndex: 2,
    explanation: "await suspend l'execution de la fonction async jusqu'a la resolution de la promesse."
  },
  {
    id: 137,
    level: 3,
    question: "Pourquoi ajouter une cle unique dans une liste React ?",
    options: ["Pour styliser les elements", "Pour aider React a identifier chaque element", "Pour charger Tailwind", "Pour eviter HTTP"],
    answerIndex: 1,
    explanation: "La cle permet a React de suivre correctement les elements entre deux rendus."
  },
  {
    id: 138,
    level: 3,
    question: "Quelle methode Array cree un nouveau tableau transforme ?",
    options: ["forEach", "map", "filter", "push"],
    answerIndex: 1,
    explanation: "map renvoie un nouveau tableau construit a partir de chaque element transforme."
  },
  {
    id: 139,
    level: 4,
    question: "Quel code HTTP indique qu'une requete a trop de trafic et doit ralentir ?",
    options: ["206", "304", "429", "451"],
    answerIndex: 2,
    explanation: "429 Too Many Requests signale un depassement de limite de requetes."
  },
  {
    id: 140,
    level: 4,
    question: "A quoi sert principalement un fichier package.json ?",
    options: ["Definir dependances et scripts", "Stocker les captures d'ecran", "Configurer le BIOS", "Compiler SQL"],
    answerIndex: 0,
    explanation: "package.json decrit le projet Node, ses scripts et ses dependances."
  },
  {
    id: 141,
    level: 4,
    question: "Quel est l'interet de LIMIT dans une requete SQL ?",
    options: ["Restreindre le nombre de lignes renvoyees", "Trier les colonnes", "Faire une jointure", "Ajouter un index"],
    answerIndex: 0,
    explanation: "LIMIT borne le nombre de lignes renvoyees par la requete."
  },
  {
    id: 142,
    level: 4,
    question: "Quel risque survient si on injecte du HTML non nettoye dans le DOM ?",
    options: ["XSS", "DNS leak", "Cold start", "Deadlock SQL"],
    answerIndex: 0,
    explanation: "Du HTML non nettoye peut permettre une injection XSS."
  },
  {
    id: 143,
    level: 4,
    question: "Quel hook React est adapte pour memoriser un calcul derive couteux ?",
    options: ["useMemo", "useState", "useId", "useForm"],
    answerIndex: 0,
    explanation: "useMemo memorise le resultat d'un calcul entre rendus selon des dependances."
  },
  {
    id: 144,
    level: 4,
    question: "Quel en-tete HTTP transporte souvent un token Bearer ?",
    options: ["Authorization", "Content-Length", "Cache-Control", "Allow"],
    answerIndex: 0,
    explanation: "L'en-tete Authorization porte souvent un token Bearer pour l'authentification."
  },
  {
    id: 145,
    level: 5,
    question: "Pourquoi utiliser un logger structure plutot que seulement console.log en prod ?",
    options: ["Pour analyser et filtrer plus facilement", "Pour ralentir l'app", "Pour cacher les erreurs", "Pour supprimer les timestamps"],
    answerIndex: 0,
    explanation: "Un logger structure facilite la recherche, l'indexation et l'analyse des evenements."
  },
  {
    id: 146,
    level: 5,
    question: "Quel est l'interet d'un seed de base de donnees en dev ?",
    options: ["Avoir des donnees de test reproductibles", "Supprimer les tables", "Bloquer les migrations", "Eviter les commits"],
    answerIndex: 0,
    explanation: "Un seed fournit un jeu de donnees initial utile pour tester rapidement."
  },
  {
    id: 147,
    level: 5,
    question: "Quel pattern aide a encapsuler l'acces a une ressource de donnees ?",
    options: ["Repository", "Singleton DOM", "Inline CSS", "Iframe"],
    answerIndex: 0,
    explanation: "Le pattern Repository centralise l'acces et la logique de persistence."
  },
  {
    id: 148,
    level: 5,
    question: "Que permet une transaction SQL ?",
    options: ["Garantir un ensemble coherent d'operations", "Compresser la table", "Faire du CSS conditionnel", "Hasher un mot de passe"],
    answerIndex: 0,
    explanation: "Une transaction garantit la coherence d'un groupe d'operations lieses."
  },
  {
    id: 149,
    level: 5,
    question: "Quel type de reponse HTTP est adapte apres une suppression sans corps ?",
    options: ["204 No Content", "101 Switching Protocols", "418 I'm a teapot", "226 IM Used"],
    answerIndex: 0,
    explanation: "204 No Content convient bien a une operation reussie sans contenu renvoye."
  },
  {
    id: 150,
    level: 5,
    question: "Quel avantage principal apporte une revue de code ?",
    options: ["Partage de contexte et reduction des erreurs", "Suppression du besoin de tests", "Augmentation des conflits", "Blocage du versioning"],
    answerIndex: 0,
    explanation: "La revue de code aide a detecter des problemes et diffuser les bonnes pratiques."
  },
  {
    id: 151,
    level: 6,
    question: "Quel mecanisme HTTP aide le navigateur a reutiliser une reponse statique ?",
    options: ["Cache-Control", "Server", "Pragma-Only", "User-Agent"],
    answerIndex: 0,
    explanation: "Cache-Control donne des directives de cache au navigateur et aux proxies."
  },
  {
    id: 152,
    level: 6,
    question: "Pourquoi faire du code splitting en frontend ?",
    options: ["Reduire le JS charge initialement", "Ajouter plus de CSS global", "Eviter tout cache", "Supprimer le bundler"],
    answerIndex: 0,
    explanation: "Le code splitting charge le code par morceaux pour alleger le chargement initial."
  },
  {
    id: 153,
    level: 6,
    question: "Quel outil conteneurise une application avec image et runtime isoles ?",
    options: ["Docker", "Jest", "Sass", "pnpm-lock"],
    answerIndex: 0,
    explanation: "Docker construit et execute des images dans des conteneurs isoles."
  },
  {
    id: 154,
    level: 6,
    question: "Quel indicateur montre qu'une route frontend est chargee trop lourdement ?",
    options: ["Bundle initial trop gros", "Nom de composant long", "Couleur du bouton", "Trop de README"],
    answerIndex: 0,
    explanation: "Un bundle initial trop gros peut ralentir le rendu et l'interactivite."
  },
  {
    id: 155,
    level: 6,
    question: "Pourquoi utiliser HTTPS plutot que HTTP en production ?",
    options: ["Chiffrer le trafic et auth server", "Rendre les pages plus lourdes", "Supprimer les cookies", "Eviter JavaScript"],
    answerIndex: 0,
    explanation: "HTTPS chiffre les echanges et authentifie le serveur via TLS."
  },
  {
    id: 156,
    level: 6,
    question: "Quel avantage donne un healthcheck applicatif dans un orchestrateur ?",
    options: ["Redemarrer ou retirer une instance unhealthy", "Ajouter du CSS critique", "Indexer SQL", "Signer les JWT"],
    answerIndex: 0,
    explanation: "Le healthcheck permet de detecter une instance en mauvais etat et d'agir."
  },
  {
    id: 157,
    level: 7,
    question: "Quel est l'interet d'un worker asynchrone pour l'envoi d'emails ?",
    options: ["Ne pas bloquer la reponse HTTP", "Augmenter le HTML", "Desactiver les logs", "Remplacer DNS"],
    answerIndex: 0,
    explanation: "Un worker asynchrone evite de faire attendre l'utilisateur pendant le traitement long."
  },
  {
    id: 158,
    level: 7,
    question: "Quelle strategie aide a limiter la surcharge apres une panne reseau temporaire ?",
    options: ["Exponential backoff", "Boucle sans pause", "Retry infini immediat", "Suppression des timeouts"],
    answerIndex: 0,
    explanation: "L'exponential backoff espace progressivement les retries pour eviter l'emballement."
  },
  {
    id: 159,
    level: 7,
    question: "Quel est l'interet d'un cache applicatif en lecture sur une route populaire ?",
    options: ["Soulager la base et reduire la latence", "Ajouter des erreurs 500", "Supprimer l'auth", "Eviter TLS"],
    answerIndex: 0,
    explanation: "Un cache applicatif peut reduire fortement les acces repetes a la base."
  },
  {
    id: 160,
    level: 7,
    question: "Quel outil visualise souvent les traces distribuees d'une requete ?",
    options: ["Jaeger/Tempo", "Prettier", "dotenv", "Tailwind"],
    answerIndex: 0,
    explanation: "Des outils comme Jaeger ou Tempo servent a suivre une trace distribuee."
  },
  {
    id: 161,
    level: 7,
    question: "Quel principe aide a conserver une API backward compatible ?",
    options: ["Ajouter plutot que casser", "Renommer tous les champs a chaque release", "Supprimer les routes anciennes sans prevenir", "Changer le format a chaud"],
    answerIndex: 0,
    explanation: "Mieux vaut ajouter de nouveaux champs ou versions que casser les contrats existants."
  },
  {
    id: 162,
    level: 7,
    question: "Quel benefice principal apporte une queue de jobs ?",
    options: ["Absorber et lisser les traitements differes", "Remplacer la base relationnelle", "Supprimer les logs", "Eviter l'authentification"],
    answerIndex: 0,
    explanation: "Une queue permet de decoupler et lisser des traitements asynchrones."
  },
  {
    id: 163,
    level: 8,
    question: "Quel est l'interet d'un feature flag en production ?",
    options: ["Activer des fonctionnalites progressivement", "Compiler le CSS", "Hasher les mots de passe", "Eviter les commits"],
    answerIndex: 0,
    explanation: "Un feature flag permet de controler l'exposition d'une fonctionnalite sans redeploiement complet."
  },
  {
    id: 164,
    level: 8,
    question: "Pourquoi mesurer le taux de conversion d'un flux utilisateur ?",
    options: ["Pour comprendre si le parcours reussit", "Pour choisir la police du site", "Pour remplacer les tests unitaires", "Pour eviter le monitoring"],
    answerIndex: 0,
    explanation: "Le taux de conversion aide a voir si les utilisateurs vont au bout du parcours attendu."
  },
  {
    id: 165,
    level: 8,
    question: "Quel type de stockage est adapte a une session volatile de courte duree ?",
    options: ["Memoire ou cache tempere", "Image PNG", "README.md", "Fichier CSS"],
    answerIndex: 0,
    explanation: "Des donnees de session courtes peuvent vivre en memoire ou dans un cache rapide."
  },
  {
    id: 166,
    level: 8,
    question: "Quel avantage apporte une architecture modulaire dans un gros frontend ?",
    options: ["Limiter le couplage et clarifier les responsabilites", "Tout fusionner en un seul fichier", "Supprimer les imports", "Eviter la CI"],
    answerIndex: 0,
    explanation: "Une architecture modulaire aide a faire evoluer une base front complexe."
  },
  {
    id: 167,
    level: 8,
    question: "Quel est le but d'une politique de rate limiting sur une API publique ?",
    options: ["Proteger contre abus et pics", "Augmenter le nombre de bots", "Remplacer les logs", "Supprimer les permissions"],
    answerIndex: 0,
    explanation: "Le rate limiting protege l'API des abus, du scraping et de certains pics."
  },
  {
    id: 168,
    level: 8,
    question: "Quel mecanisme permet de comparer visuellement un composant sur plusieurs etats UI ?",
    options: ["Storybook ou equivalent", "Cron systeme", "Client mail", "Migration SQL"],
    answerIndex: 0,
    explanation: "Un outil comme Storybook aide a documenter et tester les etats UI."
  },
  {
    id: 169,
    level: 9,
    question: "Quel usage principal a une base read replica ?",
    options: ["Decharger certaines lectures", "Hasher les secrets", "Compiler le frontend", "Stocker les images locales"],
    answerIndex: 0,
    explanation: "Une replica de lecture peut absorber une partie du trafic read-only."
  },
  {
    id: 170,
    level: 9,
    question: "Pourquoi definir un budget de performance frontend ?",
    options: ["Garder des limites mesurables de poids et temps", "Ajouter plus d'animations sans borne", "Supprimer le cache", "Eviter toute image"],
    answerIndex: 0,
    explanation: "Un budget de performance fixe des seuils concrets a ne pas depasser."
  },
  {
    id: 171,
    level: 9,
    question: "Quel est l'objectif d'une strategie de rollback automatisee ?",
    options: ["Revenir vite a une version saine", "Conserver toutes les erreurs plus longtemps", "Desactiver les alertes", "Augmenter le nombre de deploys rates"],
    answerIndex: 0,
    explanation: "Le rollback automatise raccourcit le temps d'exposition a une version defectueuse."
  },
  {
    id: 172,
    level: 9,
    question: "Quel type de schema aide a imposer une validation d'entree robuste ?",
    options: ["Schema de validation explicite", "Nom de variable court", "Theme CSS strict", "Image inline"],
    answerIndex: 0,
    explanation: "Un schema explicite valide la structure et les types des donnees recues."
  },
  {
    id: 173,
    level: 9,
    question: "Quel est le benefice d'une infra definie en code ?",
    options: ["Reproductibilite et versioning", "Plus de clics manuels", "Moins de documentation", "Suppression des environnements"],
    answerIndex: 0,
    explanation: "L'infrastructure as code rend les changements traçables et reproductibles."
  },
  {
    id: 174,
    level: 9,
    question: "Quelle mesure aide a contenir l'impact d'un bug dans un traitement batch ?",
    options: ["Checkpoint et reprise", "Suppression des logs", "Un seul mega-transaction sans garde-fou", "Pas de monitoring"],
    answerIndex: 0,
    explanation: "Des checkpoints permettent de reprendre un batch sans tout recommencer ni corrompre l'ensemble."
  },
  {
    id: 175,
    level: 10,
    question: "Quel est l'interet majeur d'un chaos test bien maitrise ?",
    options: ["Verifier la resilience du systeme", "Supprimer les sauvegardes", "Eviter les alertes", "Augmenter les pannes reelles sans filet"],
    answerIndex: 0,
    explanation: "Le chaos engineering sert a tester la resilience face a des defaillances controlees."
  },
  {
    id: 176,
    level: 10,
    question: "Quel signal est le plus utile pour prioriser un incident critique ?",
    options: ["Impact utilisateur reel", "Nom du commit", "Couleur du dashboard", "Taille du logo"],
    answerIndex: 0,
    explanation: "La priorisation doit d'abord se baser sur l'impact utilisateur et business."
  },
  {
    id: 177,
    level: 10,
    question: "Quel principe aide a segmenter un reseau pour limiter les mouvements lateraux ?",
    options: ["Micro-segmentation", "Open access", "Flat network complet", "Session admin permanente"],
    answerIndex: 0,
    explanation: "La micro-segmentation limite les deplacements lateraux en cas de compromission."
  },
  {
    id: 178,
    level: 10,
    question: "Quel est l'avantage d'un audit trail sur des actions sensibles ?",
    options: ["Tracer qui a fait quoi et quand", "Ralentir la CI", "Remplacer les permissions", "Supprimer les logs applicatifs"],
    answerIndex: 0,
    explanation: "Un audit trail permet de tracer les actions sensibles a des fins de securite et conformite."
  },
  {
    id: 179,
    level: 10,
    question: "Quel indicateur aide a savoir si un SLO est trop ambitieux pour l'etat actuel du systeme ?",
    options: ["Error budget constamment epuise", "Nom du service court", "Taille du README", "Nombre de couleurs du site"],
    answerIndex: 0,
    explanation: "Un error budget en permanence consume montre que la cible est intenable ou le systeme trop fragile."
  },
  {
    id: 180,
    level: 10,
    question: "Quelle pratique est la plus saine apres un incident majeur resolu ?",
    options: ["Post-mortem actionnable et suivi des correctifs", "Oublier vite", "Supprimer les preuves", "Refaire la meme release"],
    answerIndex: 0,
    explanation: "Un post-mortem actionnable permet de capitaliser et de suivre les ameliorations necessaires."
  }
];

# Accueil iPhone (reprise de l'esprit LumenUI)

Page d'accueil perso pour iPhone : heure, date, météo de la ville, tuiles d'applis, fond photo de montagne, écran de veille au bout d'une minute. Aucune pub, aucun compte, aucune télémétrie : tout tient dans la page et le stockage du téléphone.

LumenUI est un launcher Android TV ; iOS interdit de remplacer l'écran d'accueil. C'est le maximum atteignable sur iPhone, tenu par l'Accès guidé (voir plus bas).

## Fichiers
- `index.html`, `app.css`, `app.js` : la page, l'habillage, la logique.
- `manifest.webmanifest`, `sw.js`, `icons/` : ce qui permet l'installation plein écran et l'ouverture sans réseau.
- Météo : Open-Meteo (gratuit, sans clé). Photos : Wikimedia Commons (libres).
- `config.json` / serveur : rien à installer côté serveur, ce sont des fichiers statiques.

## Installation sur l'iPhone
1. Ouvrir l'URL dans **Safari** (pas Chrome : l'ajout à l'écran d'accueil passe par Safari).
2. Bouton Partager → « Sur l'écran d'accueil » → Ajouter.
3. Lancer l'icône « Accueil » : elle s'ouvre en plein écran, sans barre d'adresse.

## Verrouiller dessus (kiosque) — Accès guidé
1. Réglages → Accessibilité → Accès guidé → activer, choisir un code.
2. Ouvrir l'app, triple-clic sur le bouton latéral → « Démarrer ». Appuyer sur « Options » avant de démarrer permet de laisser passer le volume et la mise en veille.
3. Pour sortir : triple-clic, code.

## Personnalisation
Bouton « Réglages » en bas : ville de la météo, coordonnées, heure 12/24 h, veille, ajout/suppression/réordonnancement des tuiles. Une tuile accepte un emoji ou l'URL d'une image comme icône, et un lien `https://` ou un schéma d'app.

Schémas d'app qui marchent sur iOS : `tel://`, `sms://`, `music://`, `shortcuts://`, `instagram://app`, `youtube://`, `nflx://`, `weather://`, `photos-redirect://`, `clock-worldclock://`, `maps://`, `mailto:`. Un schéma inconnu ne casse rien, iOS affiche juste une erreur.

## Limites connues
- Quitter une app ramène à SpringBoard, pas à cette page : iOS ne laisse personne s'installer en écran d'accueil.
- Les liens `https://` s'ouvrent dans Safari (ou l'app liée), pas dans une vue intégrée.
- La météo dépend d'Open-Meteo ; hors réseau l'app garde le dernier affichage et la coquille en cache.
- Installée depuis un tunnel temporaire (localhost.run), l'origine change et le stockage local repart de zéro. Une URL stable est nécessaire pour l'usage réel.

## État
Socle écrit et vérifié syntaxiquement le 02/12/2026. Pas encore testé sur un iPhone réel.

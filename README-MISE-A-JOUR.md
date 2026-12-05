# Blind test 2027 — mise à jour

## Installation sur un environnement de test Bolt/Supabase
1. Sauvegarder la base existante. Créer une copie de test du projet et de la base.
2. Dans Supabase Auth, activer les connexions anonymes. Ne pas confondre avec l'accès public via la clé anon.
3. Vérifier que les tables `games` et `teams` d'origine existent : leur migration initiale manque dans l'export Bolt. Les deux anciennes migrations sont conservées. Appliquer ensuite `supabase/migrations/20261205180000_secure_blindtest.sql` dans SQL Editor ou via les migrations Supabase. Elle remplace les politiques RLS des deux tables : vérifier les autres usages éventuels. Les anciennes parties sans propriétaire restent lisibles mais ne sont plus administrables : créer une nouvelle partie après migration. Ne pas appliquer directement en production sans test.
4. Copier les fichiers du projet, conserver les variables VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY de l'environnement et la fonction deezer-preview déployée. Aucune clé privée n'est fournie.
5. `npm ci`, `npm run typecheck`, `npm run build`. Déployer sur l'environnement de test.
6. Créer une nouvelle partie, ouvrir Écran TV dans un autre onglet et connecter deux téléphones via le code ou le lien de la salle d'attente. La projection se rafraîchit toutes les 1,5 s.

## Recette à effectuer avant la soirée
- Rejoindre sans rechargement, puis recharger chaque appareil et vérifier la reprise.
- Envoyer deux buzzs : l'ordre est horodaté par la base. Tester un second buzz, une réponse après révélation, après 30 s et après changement de morceau (ils doivent être refusés, sauf second buzz qui conserve le premier horodatage).
- Attribuer +1/+2 après révélation ; double clic ne doit pas cumuler les points ; en dernière manche +2/+4. Depuis une session joueur distincte, vérifier que les scores et états de jeu ne sont pas modifiables directement.
- Tester pause/reprise et changement rapide de morceau, vérifier les extraits Deezer.
- Terminer la partie puis recommencer : scores à zéro. Vérifier la dernière manche avec une configuration courte.

## Limites
Validation syntaxique TS/TSX uniquement dans le conteneur. Dépendances non disponibles, pas de compilation complète ni de test Supabase, audio, mobile ou TV. Le catalogue et les réponses sont toujours dans le bundle public et les lignes des parties/équipes sont lisibles publiquement : pas de protection contre un joueur qui inspecte le code ou les requêtes. Les sessions anonymes distinguent les propriétaires des parties et des équipes. Pas de QR code intégré, pas de QCM ou de statistiques détaillées. La durée réelle dépend du rythme de l'animateur ; 80 morceaux par défaut. Le chronomètre est basé sur l'échéance transmise par l'animateur et vérifiée côté serveur. Les migrations ne constituent pas une base autonome complète.

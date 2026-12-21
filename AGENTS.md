# MboaChat

MboaChat (« L'Afrique se connecte ici ») est l'application mobile de messagerie du dépôt.
Elle vit dans `mboachat/` et n'a aucune dépendance avec Planka (`client/`, `server/`).

## Lancer

```sh
docker compose -f docker-compose.base44.yml up -d
```

- `web` : Vite (React) sur le port 3000, proxy `/api` vers `api:4000`.
- `api` : Express + SQLite (`better-sqlite3`) sur le port 4000, redémarrage auto (`node --watch`).

Les deux services montent le code source en direct : les modifications sont rechargées sans rebuild.
La base SQLite et les fichiers envoyés vivent dans le volume `mboachat-donnees` (jamais dans git).

## Points non évidents

- Les tables sont nommées en français : `utilisateurs`, `messages`, `statuts`, `appels`
  (voir `mboachat/server/db.js`). Le schéma est créé au démarrage, sans migration séparée.
- Les contacts de démonstration (Papa, Maman, Paris, New York, Tokyo, Douala) sont semés une seule fois ;
  chaque nouvel utilisateur reçoit ses propres conversations, statuts et appels de démonstration
  via `amorcerUtilisateur`.
- L'authentification est volontairement minimale : le numéro de téléphone est enregistré tel quel
  et le client envoie l'en-tête `x-utilisateur-id`. Aucun code SMS, aucun mot de passe.
- Les statuts expirent après 24 h : la purge se fait à chaque `GET /api/statuts`.
- Toutes les chaînes visibles passent par `mboachat/client/src/traductions.js`
  (16 langues, français par défaut, `ar` et `ur` en RTL). Ajouter une langue = un objet de plus.
- Vérifier l'application : ouvrir `/`, se connecter avec n'importe quel numéro (ex. `690111222`),
  puis parcourir les quatre onglets. `curl -s localhost:3000/api/sante` doit répondre `{"ok":true}`.

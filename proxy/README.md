# Relais PoE pour Exile Pocket

Le site pathofexile.com n'autorise pas une page web (comme Exile Pocket) à lire ton profil directement.
Ce petit relais fait l'intermédiaire. Il est gratuit, et seul toi l'utilises.

GGG n'accepte pas de nouvelles applications « Se connecter avec PoE » (OAuth) en ce moment.
On lit donc ton **profil public**, comme le fait Path of Building.

## 1. Rendre tes persos visibles

pathofexile.com → **My Account** → **Privacy Settings** → décoche « Hide characters » (onglet Personnages public).

## 2. Déployer le relais (~5 min, sans rien installer)

1. Crée un compte gratuit sur <https://dash.cloudflare.com>.
2. **Workers & Pages** → **Create** → **Create Worker** → nomme-le `exile-pocket` → **Deploy**.
3. **Edit code** → remplace tout le contenu par celui de [`worker.js`](worker.js) → **Deploy**.
4. Note l'adresse du worker, du type `https://exile-pocket.ton-nom.workers.dev`.

(Optionnel) Dans `worker.js`, mets l'adresse de ton site dans `ALLOWED_ORIGINS` pour que personne d'autre ne puisse utiliser ton relais.

## 3. Brancher l'app

Dans Exile Pocket : **＋** → *Depuis mon compte PoE* → **⚙ Relais (proxy)** → colle l'adresse du worker.
Ensuite, entre `Pseudo#1234` → **Voir mes persos** :

- **Importer** crée un build avec ton perso réel (niveau, gemmes liées, arbre, maîtrises, stuff, flasques, joyaux).
- **Lier** garde ton build PoB actuel (le guide) et synchronise seulement ton niveau.

Le perso se resynchronise tout seul quand tu rouvres l'app (au plus toutes les 3 min), ou avec le bouton 🔄 Synchro.

Limites : PoE 1 uniquement (ces pages ne couvrent pas PoE 2), et les profils privés ne sont pas lisibles.

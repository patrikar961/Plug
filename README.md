# Brume — version STATIQUE

Boutique de café générée en HTML/CSS/JS, sans serveur applicatif.

## Lancer
    cd brume-static
    python3 -m http.server 8080
    # -> http://localhost:8080

`file://` fonctionne aussi sauf `fetch()` du catalogue (bloqué par CORS en file://),
donc préférez le petit serveur.

## Contenu
- `index.html` — accueil : bannière, catégories, best-sellers, nouveautés, catalogue filtrable
- `categorie-*.html` — une page par catégorie (6)
- `produit-*.html` — une fiche par produit (12)
- `panier.html`, `profil.html`, `avis.html`, `tchat.html`, `infos.html`, `blog.html`, `blog/*.html`, `404.html`
- `api/products.json` — le catalogue, chargé par le JS (le « backend » du statique)
- `assets/style.css`, `assets/app.js`

## Fonctionnalités
Panier en `localStorage` (ajout, quantité, suppression, total, franco de port),
recherche + filtre catégorie + tri, sélecteur de format qui change le prix,
tchat simulé, formulaires avis/profil, blog.

## Limites — ce qui craque en statique
1. **Aucune écriture serveur.** Avis, profil, commandes, messages du tchat ne
   quittent jamais le navigateur. Le bouton « Passer commande » n'existe que
   visuellement : pas de paiement, pas de stock décrémenté.
2. **Pas d'authentification.** Le « profil » est en dur dans le HTML. Aucun
   contrôle d'accès possible : tout est public, y compris un futur espace admin.
3. **Pas de comptes, pas de commandes.** Impossible d'afficher un historique réel
   ni de gérer plusieurs clients.
4. **Stock figé** dans le JSON : deux acheteurs simultanés voient le même stock.
5. **Aucun email transactionnel** (confirmation, expédition).
6. **Secrets impossibles à cacher** : toute clé d'API mise dans le JS est publique.
7. **Contenu éditorial** : ajouter un produit = éditer le JSON puis regénérer le HTML
   (le fichier produit est statique). Pas d'admin.

Tout cela est résolu dans la version DYNAMIQUE (`../brume-dynamique/`).

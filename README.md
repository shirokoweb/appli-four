# Four Electrolux EOD6P46X (`appli-four`)

Application web en ligne : <https://shirokoweb.github.io/appli-four/>

Petite PWA statique hors-ligne en français pour utiliser le four encastrable **Electrolux EOD6P46X** (PNC `949499646`, 72 L, SteamBake + Pyrolyse) sans feuilleter le manuel PDF [701130118_UserManual_240719TF4Y.pdf](./701130118_UserManual_240719TF4Y.pdf).

## Fonctionnalités

- **Cuisiner** : recherche instantanée parmi les **45 programmes assistés (`P1` à `P45`)**, les tableaux de la notice (*Chaleur Tournante Humide*, *IEC 60350-1*), des **repères manuels** pratiques et vos propres **réglages maison** (avec option préchauffage).
- **Schéma visuel des niveaux** : indicateur SVG de la position de grille (niveaux `1` à `5` comptés depuis le bas) + alertes eau SteamBake à froid et préchauffage.
- **Modes (9)** : pictogrammes vectoriels officiels extraits du PDF constructeur (`extract_icons.py`) et règles d'or (dont le protocole complet SteamBake à froid max 250 ml).
- **Minuteurs & Configurations** : distinction claire entre *Minuteur* (cloche simple) et *Heure de cuisson* (`STOP`), arrêt automatique de sécurité et table des réglages `01` à `11`.
- **Entretien & SOS** : checklist de sécurité avant pyrolyse (`C1` / `C2` / `C3`), compteur de cycles vapeur pour le détartrage au vinaigre blanc, démontage des 3 vitres et codes d'erreur (`Err C3`, `Err F102`, `2468`).
- **Hors-ligne & Cuisine** : Service Worker (`sw.js`), Screen Wake Lock (`Écran actif`), thème clair/sombre, partage des favoris/notes par lien (`#sync=...`) et QR code imprimable ([qr-code.png](./qr-code.png) / [qr-code.svg](./qr-code.svg), générés via `make_qr.py`).

## Lancer en local

```sh
cd /Users/jakov/Code/appli-four
python3 -m http.server 8765
```

Ouvrir ensuite `http://127.0.0.1:8765/`, ou directement <https://shirokoweb.github.io/appli-four/> sur iPhone/Android puis choisir « Ajouter à l'écran d'accueil ».

# 🐓 Mastermind — Le Coq Francis

Jeu de **Mastermind** (casse-code) aux couleurs de **Le Coq Francis**, jouable dans le navigateur et lançable comme **Mini App Telegram**.

- 🌐 **En ligne :** https://franclecoq.github.io/Mastermind
- 🤖 **Telegram :** https://t.me/FrancisLeCoqBot/Mastermind

---

## 🎮 Le jeu en bref

Devine la combinaison secrète de couleurs choisie par Francis. À chaque proposition, tu reçois des indices :

| Indice | Signification |
|--------|---------------|
| 🟢 **Lampe verte** | Bonne couleur, **bonne** place |
| 🟠 **Lampe orange** | Bonne couleur, **mauvaise** place |

Casse le code avant d'épuiser tes essais !

### Deux modes

- **🎯 Jeu Libre** — Choisis ta difficulté et joue sans pression. Les 2 premiers niveaux sont ouverts à tous ; les 2 niveaux supérieurs sont **réservés aux holders $FRANC**.
- **🏆 Compétition** — **Réservé aux holders $FRANC**. Enchaîne les niveaux avec 3 vies, gagne des **$FRANC virtuels** et grimpe dans le TOP 3.

### Difficultés

| Niveau | Cases | Couleurs | Essais | Doublons | Accès |
|--------|:-----:|:--------:|:------:|:--------:|-------|
| ⭐ Facile | 4 | 6 | 12 | non | Tous |
| ⭐⭐ Normal | 4 | 6 | 10 | oui | Tous |
| ⭐⭐⭐ Difficile | 4 | 8 | 10 | oui | 🔒 Holders |
| ⭐⭐⭐⭐ Expert | 5 | 8 | 10 | oui | 🔒 Holders |

### Système de points $FRANC (mode Compétition)

- Banque de départ : **200 $FRANC** (une seule fois, jamais négative)
- Code cassé : **+600 $FRANC**
- Indice : **−200 $FRANC** (max **2 par partie**, révèle une case du code)
- Le **TOP 3** est classé selon les $FRANC gagnés sur une partie

> 💡 Les $FRANC du jeu sont **virtuels** (score interne) et n'ont aucune valeur monétaire.

---

## 🛠️ Structure

Site statique, sans étape de build. Tout le décor, le plateau et Francis sont modelés par le code (three.js, WebGL) ; un plateau 2D prend le relais si WebGL est absent.

| Fichier | Rôle |
|---------|------|
| `js/game.js` | Règles, textes FR/EN, wallet, compétition |
| `js/stage.js` | Mise en scène : relie le jeu à la 3D, bulles, cadrage, plateau 2D de secours |
| `js/francis.js` | Francis : modèle, humeurs, regard, gestes |
| `js/scene.js` | Décor, plateau, œufs, caméra |
| `js/gfx.js`, `js/core.js` | Rendu, particules, matériaux, outils |
| `lib/`, `fonts/` | three.js et polices, avec leurs licences |

---

## 🌍 Langues

Français 🇫🇷 / Anglais 🇬🇧 — bascule via les drapeaux, préférence mémorisée.

---

## LICENCE
© 2026 [$FRANC by FRANCIS LE COQ]. Tous droits réservés. Ce jeu et son code source sont une création originale dans le cadre du projet $FRANC. Le code est fourni à titre de consultation. Toute reproduction, redistribution, modification ou réutilisation, totale ou partielle, sans autorisation écrite préalable de l'auteur est interdite. $FRANC / Le Coq Francis et leurs visuels sont des marques du projet.


© 2026 [$FRANC by FRANCIS LE COQ]. All rights reserved.
This game and its source code are proprietary works created for the $FRANC project.
The source code is made available for inspection purposes only. No part of this game, its source code, assets, or related materials may be copied, reproduced, distributed, modified, published, or otherwise reused without the prior written consent of the copyright holder.
$FRANC, Francis Le Coq, and all related names, logos, characters, and visual identities are trademarks and intellectual property of the project.

```

🐓 *Cocorico !*

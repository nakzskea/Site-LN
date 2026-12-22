# Site LN - Dessine Moi Un Mouton

Portfolio en ligne d'**Hélène Languerand**, illustratrice spécialisée avec appétence en visuels **FALC** (Facile à Lire et à Comprendre).

---

## Pages

| Page | Description |
|------|-------------|
| `index.html` | Accueil |
| `portfolio.html` | Portfolio FALC - illustrations par projet |
| `illustrations.html` | Illustrations générales |
| `apropos.html` | Présentation, démarche, book et CV |
| `contact.html` | Formulaire de contact |

## Stack

- HTML / CSS / JavaScript vanilla - aucun framework
- PHP (`send.php`) - envoi du formulaire de contact côté serveur, sans service tiers
- Polices auto-hébergées (Fredoka + Nunito, WOFF2) dans `fonts/`
- [StPageFlip](https://github.com/Nodlik/StPageFlip) (licence MIT) - effet de page qui se tourne pour le book, dans `js/`

## Structure

```
/
├── index.html
├── portfolio.html
├── illustrations.html
├── apropos.html
├── contact.html
├── style.css
├── nav.js
├── book.js
├── send.php
├── fonts/
│   ├── Fredoka.woff2
│   └── Nunito.woff2
├── js/
│   ├── page-flip.browser.js
│   └── page-flip.LICENSE.txt
├── book/
│   └── page-01.webp ... page-22.webp
├── files/
│   ├── Book.pdf
│   └── CV_Helene_Languerand.pdf
└── images/
    ├── FALC/
    │   └── ...
    └── Illustrations/
        └── ...
```

## Fonctionnalités

- Lightbox par projet (navigation clavier ← → + Échap)
- Book feuilletable en popup (clavier ← → + Échap, tactile sur mobile) ou téléchargeable en PDF
- Menu responsive (burger mobile)
- Animations au scroll (`IntersectionObserver`)
- Formulaire de contact PHP natif avec honeypot et filtre anti-liens

## Mettre à jour le book

1. Exporter les pages du PDF en images (ex. `pdftoppm -r 155 -png Book.pdf page`), les convertir en WebP et les nommer `page-01.webp`, `page-02.webp`...
2. Les placer dans `book/` et remplacer `files/Book.pdf`
3. Si le nombre de pages change, modifier `TOTAL` en haut de `book.js`

## Déploiement

Site hébergé sur OVH directement, Vercel ne gérant pas le PHP pour l'envoi de formulaire  
Mise à jour du site à chaque commit grâce à GitHub Actions (`.github/workflows/deploy.yml`)  
Accès au site → https://dmum-falc.fr
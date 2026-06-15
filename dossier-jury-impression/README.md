<!-- EXPLICATION FICHIER: dossier-jury-impression/README.md - Document de reference pour le projet. -->
# Dossier Jury Pret Impression

Ce dossier contient un rapport long format pour soutenance, structure pour impression PDF, et assets associes.

## Fichiers

- `rapport-jury-mahjong-master-web.md`: document principal (60+ pages ciblees en PDF)
- `assets/logo-mahjong-master-web.svg`: logo de marque "MAHJONG MASTER WEB"
- `assets/print.css`: style impression A4
- `assets/print-premium.css`: style premium (rendu visuel renforce)
- `assets/captures/README.md`: plan de captures d'ecran
- `rapport-jury-mahjong-master-web.pdf`: export PDF standard

## Export PDF avec Pandoc

Prerequis:

- Pandoc installe
- Moteur PDF: wkhtmltopdf, weasyprint ou xelatex

Commande conseillee (xelatex):

```powershell
pandoc .\rapport-jury-mahjong-master-web.md `
  --from markdown `
  --toc --number-sections `
  --css .\assets\print.css `
  --pdf-engine=xelatex `
  -o .\rapport-jury-mahjong-master-web.pdf
```

Alternative web (wkhtmltopdf):

```powershell
pandoc .\rapport-jury-mahjong-master-web.md `
  --from markdown `
  --toc --number-sections `
  --css .\assets\print.css `
  --pdf-engine=wkhtmltopdf `
  -o .\rapport-jury-mahjong-master-web.pdf
```

## Export PDF premium (avec en-tete / pied de page)

```powershell
pandoc .\rapport-jury-mahjong-master-web.md `
  --from markdown `
  --toc --number-sections `
  --css .\assets\print-premium.css `
  --pdf-engine=wkhtmltopdf `
  --pdf-engine-opt="--header-left" `
  --pdf-engine-opt="MAHJONG MASTER WEB - Dossier Jury" `
  --pdf-engine-opt="--header-right" `
  --pdf-engine-opt="[section]" `
  --pdf-engine-opt="--footer-center" `
  --pdf-engine-opt="Page [page]/[toPage]" `
  --pdf-engine-opt="--footer-font-size" `
  --pdf-engine-opt="9" `
  --pdf-engine-opt="--margin-top" `
  --pdf-engine-opt="22mm" `
  --pdf-engine-opt="--margin-bottom" `
  --pdf-engine-opt="20mm" `
  -o .\rapport-jury-mahjong-master-web-premium.pdf
```

## Conseils jury

- Inserer les captures reelles dans `assets/captures/` puis mettre a jour les chemins image du rapport
- Exporter une version "couleur" et une version "niveaux de gris"
- Imprimer un exemplaire test (2 pages) pour verifier marges et lisibilite

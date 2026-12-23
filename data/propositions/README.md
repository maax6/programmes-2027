# Propositions — un fichier par candidat

Ce répertoire est la **source de vérité** des propositions.

- `_index.json` liste les identifiants de candidats à charger, dans l'ordre.
- `<candidat>.json` contient les entrées de ce seul candidat. Le champ
  `candidat` de chaque entrée doit correspondre au nom du fichier ;
  `scripts/build-propositions.mjs` échoue sinon.

## Pourquoi ce découpage

Le fichier unique `data/propositions.json` a dépassé 85 Ko en août 2026.
À cette taille, la passe de veille automatique ne peut plus le réécrire
d'un bloc de façon fiable : l'écriture est tronquée. Le découpage ramène
chaque écriture hebdomadaire à un ou deux fichiers de moins de 30 Ko, et
limite le diff aux candidats qui ont bougé.

## L'agrégat

`data/propositions.json` est un **artefact ignoré par Git**. Le front le lit
en un seul appel. La CI le construit, valide son contenu contre les sources
et le publie dans le même workflow Pages, sans commit automatique.
Les scripts de validation, de contrôle des liens et de génération de visuels
lisent directement les sources par candidat.

Pour servir le site localement après un clone ou une modification :

```bash
node scripts/build-propositions.mjs
node scripts/build-propositions.mjs --check
```

Pour reconstruire exactement l'artefact de déploiement :
`node scripts/build-site.mjs` (sortie `_site/`).
Ne modifiez jamais l'agrégat à la main.

# Passe manuelle — 7 décembre 2026 (soir)

Passe demandée par le mainteneur en conversation, le 7 décembre 2026, en complément de la passe automatique du matin : « fais une petite passe […] en tâche normale », avec une question sur le maintien de Marine Tondelier. Mêmes règles que la passe automatique (charte, garde-fous de `MISE-A-JOUR.md`).

Corpus après la passe : **193 propositions** (+8), dont **121 en `source-primaire`**, **18 candidats documentés sur 43**, **17 questions clés** (+1), version **0.6.5**. `node scripts/validate.mjs` passe à chaque étape ; chaque fichier distant a été comparé à la copie locale et concorde.

**Publication.** Les commits de cette passe ont été faits par l'API GitHub (connexion du compte du mainteneur), un commit par sujet, à partir de remplacements ciblés appliqués au contenu de `main`. Le workflow `aggregat.yml` ne s'est pas déclenché après ces commits. L'agrégat a donc été reconstruit à l'identique de `scripts/build-propositions.mjs` (SHA-256 vérifié) et publié dans un commit dédié, `ec6f16d`.

## Marine Tondelier : pourquoi la fiche reste en « conditionnel »

Le 30 novembre, elle annonce un accord avec LFI et déclare : « Nous ferons campagne de toutes nos forces pour que Jean-Luc Mélenchon gagne. » Selon L'Express, elle **retirera** sa candidature **si** les adhérents des Écologistes approuvent l'accord, lors du vote du 10 au 13 décembre 2026. À la date de cette passe, ce vote n'a pas eu lieu et aucun retrait n'est acté : la charte (6.1) interdit de modifier un statut sans source décrivant l'acte. La note de la fiche le dit désormais. Le passage en « retire » se fera au résultat du vote, avec `date_retrait`. La fiche ne sera jamais supprimée : un candidat retiré reste visible, comme Ruffin.

## 1. Décisions prises sans arbitrage humain

| Décision | Commit | À révoquer par |
|---|---|---|
| **Statut** : Karim Bouamrane « declare » → **« retire »**, `date_retrait` 2026-12-03 (BFMTV, rapporté par LCP) | [`87697eb`](https://github.com/maax6/programmes-2027/commit/87697eb10ffb12ca0188f89a2fd53cbd9734d152) | `git revert 87697eb` |
| Fiche Tondelier : note complétée (accord LFI, vote du 10 au 13 décembre), statut **maintenu** | [`b82eae4`](https://github.com/maax6/programmes-2027/commit/b82eae4f1dac4385cd8756a9d5f53001704b497e) | `git revert b82eae4` |
| Fiche Zemmour : note complétée (annonce formelle sur TF1 le 10 novembre), `date_declaration` **maintenue** au 17 septembre | [`18a6e85`](https://github.com/maax6/programmes-2027/commit/18a6e8521dbe35df07bb1fb7b80420ec99c48391) | `git revert 18a6e85` |
| Zemmour : deux entrées `source-media` (référendum migratoire, « deux millions d'immigrés en moins ») | [`6ec5c95`](https://github.com/maax6/programmes-2027/commit/6ec5c95c8e90fbc4e2e65cfcb1ee5928b874ba15) | `git revert 6ec5c95` |
| Audiovisuel public : six entrées (Zemmour, Le Pen, Philippe, Villepin en `source-media` ; Roussel, Mélenchon en `source-primaire`) | [`8b07920`](https://github.com/maax6/programmes-2027/commit/8b07920d712ac9b074a2565af23322b5b04ad147) | `git revert 8b07920` (après les classements) |
| **Question créée** : `audiovisuel-public`, quatre options | [`42015aa`](https://github.com/maax6/programmes-2027/commit/42015aa603e28474a89dd92a166b2483da4f860e) | `git revert 42015aa` (après les six classements) |
| **Classement** : Zemmour → « Le privatiser » | [`1e289af`](https://github.com/maax6/programmes-2027/commit/1e289af8d1c161ac83aab39c3de08665b88e36a4) | `git revert 1e289af` |
| **Classement** : Le Pen → « En réduire le périmètre » | [`fafde8a`](https://github.com/maax6/programmes-2027/commit/fafde8a80589685280f2b8c753f92d157b81b65a) | `git revert fafde8a` |
| **Classement** : Philippe → « Le maintenir » | [`f8f11ea`](https://github.com/maax6/programmes-2027/commit/f8f11ea0f69f2874fb7208c01ea1ad5528b6c3fd) | `git revert f8f11ea` |
| **Classement** : Villepin → « Le maintenir » | [`6ed7406`](https://github.com/maax6/programmes-2027/commit/6ed74067d6d004eaa5d1a8e27df512454a4c34fb) | `git revert 6ed7406` |
| **Classement** : Roussel → « Le maintenir avec un financement dédié et garanti » | [`80fb9d8`](https://github.com/maax6/programmes-2027/commit/80fb9d8552e2902c19eb1b74c1e24275a86c6498) | `git revert 80fb9d8` |
| **Classement** : Mélenchon → « Le maintenir avec un financement dédié et garanti » | [`d1da995`](https://github.com/maax6/programmes-2027/commit/d1da99547a607655d6c309c739bcd3ee2bce234d) | `git revert d1da995` |

La décision la plus contestable est le classement de **Marine Le Pen**. Elle déclare qu'« une grande démocratie n'a pas besoin » d'un service public « aussi pléthorique ». C'est une réduction, pas une privatisation ; sa position de 2022 n'est pas reprise (règle 2). Le compte rendu est une paraphrase partielle de Public Sénat.

## 2. Cases laissées vides

Sur `audiovisuel-public` : Attal, Glucksmann et Retailleau ont parlé de la presse au grand oral du 7 décembre, pas de l'audiovisuel public selon le compte rendu ; aucune autre source n'a été trouvée. Lisnard était absent. Tous les autres candidats : non documentés.

## 3. Écarté, et pourquoi

- **Lydie Massard** : Toute l'Europe (3 décembre) indique un « retrait le 9 septembre 2026 », sans décrire l'acte ; aucune autre source trouvée. Statut « conditionnel » maintenu, à instruire.
- **Mira Markovic, Benoît Mathieu** : désormais listés comme déclarés par LCP et par Toute l'Europe, toujours sans date ni acte décrit. Pas de fiche.
- **Jean Lassalle** : Toute l'Europe le range parmi les pressentis (« pourrait » être candidat), LCP parmi les candidatures annoncées. Discordance : pas de fiche.
- **Comparateurs tiers** consultés comme pistes seulement, jamais comme sources : `scoly-oss.github.io`, `elysee2027.org`, `barometre-2027.fr`, `acturadar.com`, `civiqo.fr`, `isoloir2027.fr`, `allovote.com`, `repere2027.fr`, le jeu de données « statuts sourcés » de data.gouv.fr (auteur non identifié). Les seules listes retenues comme sources sont celles de LCP (3 décembre) et de Toute l'Europe (3 décembre). Les pages de comparaison de franceinfo et d'Ouest-France refusent l'outil de lecture. L'Institut Montaigne n'a pas encore publié de chiffrage des programmes 2027.

## 4. Limites

- Refus de lecture : franceinfo (comparateur des programmes, entretien Tondelier), Europe 1, Ouest-France.
- Le grand oral du 7 décembre n'est connu que par le compte rendu de Public Sénat ; la vidéo n'a pas été visionnée.
- Rapport de `liens.yml` toujours non relevé.

#!/usr/bin/env node
/**
 * Contrôle des liens de Programmes 2027.
 *
 * Vérifie que chaque URL citée en source dans data/*.json répond encore.
 * Aucune dépendance. Usage : node scripts/check-links.mjs [--json]
 *
 * Sortie : 1 pour un lien confirmé inaccessible (HTTP 4xx hors refus/408),
 * 2 si toutes les sources sont inaccessibles, 0 sinon. Les timeouts, DNS
 * et HTTP 5xx sont retentés puis signalés comme incertains, sans les
 * assimiler à des sources disparues. Les refus et redirections sont listés.
 *
 * Ce script existe parce que la passe de veille automatisée ne peut pas
 * contrôler ses propres sources : son outil de récupération de pages
 * n'accepte que les URL déjà rencontrées dans la conversation. La CI n'a
 * pas cette restriction. Voir MISE-A-JOUR.md, section « Automatisation ».
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { chargerPropositions } from './propositions.mjs';
import { tester, classer } from './link-check-lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const JSON_OUT = process.argv.includes('--json');
const CONCURRENCE = 6;

const load = (n) => JSON.parse(readFileSync(join(ROOT, 'data', `${n}.json`), 'utf8'));

/* --- collecte : une URL peut être citée à plusieurs endroits --- */
const refs = new Map(); // url -> [contextes]
const ajouter = (url, ou) => {
  if (!url || !/^https?:\/\//.test(url)) return;
  if (!refs.has(url)) refs.set(url, []);
  refs.get(url).push(ou);
};

for (const c of load('candidats')) {
  ajouter(c.site_officiel, `candidats/${c.id} · site_officiel`);
  ajouter(c.programme_url, `candidats/${c.id} · programme_url`);
  (c.sources || []).forEach((s, i) => ajouter(s.url, `candidats/${c.id} · source[${i}]`));
}
for (const p of chargerPropositions(ROOT).propositions) {
  (p.sources || []).forEach((s, i) => ajouter(s.url, `propositions/${p.id} · source[${i}]`));
}
const meta = load('meta');
ajouter(meta.election?.source_dates?.url, 'meta · election.source_dates');

/* --- contrôle --- */
const urls = [...refs.keys()];
const resultats = [];
let curseur = 0;
await Promise.all(
  Array.from({ length: Math.min(CONCURRENCE, urls.length) }, async () => {
    while (curseur < urls.length) {
      const url = urls[curseur++];
      resultats.push({ url, contextes: refs.get(url), ...(await tester(url)) });
    }
  })
);
resultats.sort((a, b) => a.url.localeCompare(b.url));

const refusees = resultats.filter((r) => classer(r) === 'refusees');
const morts = resultats.filter((r) => classer(r) === 'morts');
const incertains = resultats.filter((r) => classer(r) === 'incertains');
const repondent = resultats.filter((r) => classer(r) === 'ok');
const redirigees = repondent.filter((r) => r.finale && r.finale !== r.url);
const blocage = resultats.length > 3 && repondent.length === 0;

if (JSON_OUT) {
  console.log(JSON.stringify({ total: resultats.length, morts, refusees, incertains, redirigees, blocage }, null, 2));
} else {
  console.log(`\nProgrammes 2027 — contrôle des liens\n`);
  console.log(`  ${String(resultats.length).padStart(4)}  URL distinctes contrôlées`);
  console.log(`  ${String(repondent.length).padStart(4)}  répondent`);
  console.log(`  ${String(refusees.length).padStart(4)}  refusent la CI (à vérifier à la main)`);
  console.log(`  ${String(morts.length).padStart(4)}  liens invalides (HTTP 4xx)`);
  console.log(`  ${String(incertains.length).padStart(4)}  incertains après tentatives`);
  if (refusees.length) {
    console.log(`\n⚠ ${refusees.length} refus, sans doute anti-robots : ouvrir chaque lien dans un navigateur.`);
    console.log(`  S'il s'affiche, rien à faire ; sinon, traiter comme un lien mort (charte, règle 1).`);
    for (const r of refusees) console.log(`  · ${r.url}\n      ${r.erreur ? 'connexion coupée : ' + r.erreur : 'code HTTP ' + r.status}\n      ${r.contextes.join(', ')}`);
  }
  if (redirigees.length) {
    console.log(`\n→ ${redirigees.length} redirection(s), à vérifier sans urgence :`);
    for (const r of redirigees) console.log(`  · ${r.url}\n      → ${r.finale}\n      ${r.contextes.join(', ')}`);
  }
  if (incertains.length) {
    console.log(`\n⚠ ${incertains.length} source(s) à revérifier après erreurs temporaires :`);
    for (const r of incertains) console.log(`  · ${r.url}\n      ${r.erreur || 'HTTP ' + r.status} (${r.tentatives} tentatives)\n      ${r.contextes.join(', ')}`);
  }
  if (blocage) console.error('\n✖ Aucune source accessible : contrôle non concluant (réseau ou serveurs indisponibles).');
  if (morts.length) {
    console.error(`\n✖ ${morts.length} lien(s) mort(s) :`);
    for (const r of morts) {
      console.error(`  · ${r.url}`);
      console.error(`      ${r.erreur ? 'injoignable : ' + r.erreur : 'code HTTP ' + r.status}`);
      console.error(`      ${r.contextes.join(', ')}`);
    }
    console.error('\nCharte, règle 1 : une source qui disparaît doit être remplacée ou l\'entrée retirée.\n');
  } else {
    console.log('\n✔ Aucun lien HTTP 4xx invalide confirmé. Les refus et incertains restent à vérifier.\n');
  }
}

process.exit(blocage ? 2 : morts.length ? 1 : 0);

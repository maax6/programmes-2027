#!/usr/bin/env node
/** Construit l'artefact Pages à partir d'un seul checkout, sans accès réseau. */
import { cpSync, mkdirSync, rmSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chargerPropositions } from './propositions.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(root, '_site');
for (const args of [['scripts/validate.mjs'], ['scripts/build-propositions.mjs'], ['scripts/build-propositions.mjs', '--check']]) {
  execFileSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
}
rmSync(site, { recursive: true, force: true });
mkdirSync(join(site, 'data'), { recursive: true });
for (const path of ['index.html', '.nojekyll', 'assets']) {
  cpSync(join(root, path), join(site, path), { recursive: true });
}
// Ne publier que les fichiers réellement chargés par le front.
for (const file of ['meta', 'themes', 'candidats', 'propositions', 'clivages']) {
  cpSync(join(root, 'data', file + '.json'), join(site, 'data', file + '.json'));
}
const bytes = readFileSync(join(site, 'data', 'propositions.json'));
const { propositions } = chargerPropositions(root);
if (!bytes.equals(Buffer.from(JSON.stringify(propositions, null, 2) + '\n'))) {
  throw new Error('Agrégat publié différent des sources');
}
console.log(`✔ Site : ${propositions.length} propositions, sha256 ${createHash('sha256').update(bytes).digest('hex')}`);

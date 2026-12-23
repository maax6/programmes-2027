/** Lecture commune de la source de vérité, sans effet de bord. */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export function chargerPropositions(root) {
  const dir = join(root, 'data', 'propositions');
  const lire = (f) => JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const index = lire('_index.json');
  if (!Array.isArray(index) || index.some((n) => typeof n !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(n))) {
    throw new Error('data/propositions/_index.json : tableau d’identifiants de candidats attendu');
  }
  if (new Set(index).size !== index.length) throw new Error('data/propositions/_index.json : candidat dupliqué');
  const fichiers = readdirSync(dir).filter((f) => f.endsWith('.json') && f !== '_index.json');
  for (const f of fichiers) {
    if (!index.includes(f.slice(0, -5))) throw new Error(`data/propositions/${f} : absent de _index.json`);
  }
  const propositions = index.flatMap((nom) => {
    const lot = lire(`${nom}.json`);
    if (!Array.isArray(lot)) throw new Error(`data/propositions/${nom}.json : tableau attendu`);
    for (const p of lot) {
      if (!p || p.candidat !== nom) throw new Error(`data/propositions/${nom}.json : candidat incohérent pour ${p?.id ?? '?'}`);
    }
    return lot;
  });
  return { index, propositions };
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chargerPropositions } from './propositions.mjs';
import { tester, classer } from './link-check-lib.mjs';

test('le corpus ne dépend pas d’un agrégat périmé et contrôle l’index', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'propositions-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, 'data', 'propositions');
  mkdirSync(dir, { recursive: true });
  const put = (f, data) => writeFileSync(join(dir, f), JSON.stringify(data));
  put('_index.json', ['a', 'b']);
  put('a.json', [{ id: 'a1', candidat: 'a' }]);
  put('b.json', [{ id: 'b1', candidat: 'b' }]);
  writeFileSync(join(root, 'data', 'propositions.json'), '[]');
  assert.deepEqual(chargerPropositions(root).propositions.map((p) => p.id), ['a1', 'b1']);
  put('_index.json', ['a']);
  assert.throws(() => chargerPropositions(root), /absent de _index/);
  put('_index.json', ['a', 'b', 'b']);
  assert.throws(() => chargerPropositions(root), /dupliqué/);
  put('_index.json', ['a', 'b']);
  put('b.json', [{ id: 'b1', candidat: 'a' }]);
  assert.throws(() => chargerPropositions(root), /incohérent/);
});

const url = 'https://example.test/';
const response = (status) => ({ status, url, body: null });
const options = (fetchImpl) => ({ fetchImpl, attendre: async () => {} });

test('un timeout transitoire est retenté puis accepté si le site répond', async () => {
  let calls = 0;
  const r = await tester(url, options(async () => {
    if (++calls === 1) throw Object.assign(new Error('fetch failed'), { cause: { code: 'ETIMEDOUT' } });
    return response(200);
  }));
  assert.equal(calls, 2);
  assert.equal(classer(r), 'ok');
});

test('un 404 HEAD doit être confirmé par GET', async () => {
  const methods = [];
  const r = await tester(url, options(async (_, { method }) => {
    methods.push(method);
    return response(method === 'HEAD' ? 404 : 200);
  }));
  assert.deepEqual(methods, ['HEAD', 'GET']);
  assert.equal(classer(r), 'ok');
  assert.equal(classer(await tester(url, options(async () => response(404)))), 'morts');
});

test('403, 429 et 5xx restent distincts des liens invalides', async () => {
  for (const [status, cat] of [[403, 'refusees'], [429, 'refusees'], [503, 'incertains']]) {
    const r = await tester(url, options(async () => response(status)));
    assert.equal(classer(r), cat);
    if (status !== 403) assert.equal(r.tentatives, 3);
  }
  assert.equal(classer({ status: 0, code: 'ENOTFOUND' }), 'incertains');
});

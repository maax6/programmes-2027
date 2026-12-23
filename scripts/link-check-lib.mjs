/** Les erreurs transitoires n'établissent pas la disparition d'une source. */
const CODES_REFUS = new Set([401, 403, 429]);
const ERREURS_REFUS = new Set(['ECONNRESET', 'UND_ERR_SOCKET', 'EPIPE']);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function classer(r) {
  if (CODES_REFUS.has(r.status) || (r.status === 0 && ERREURS_REFUS.has(r.code))) return 'refusees';
  if (r.status >= 200 && r.status < 400) return 'ok';
  if (r.status >= 400 && r.status < 500 && r.status !== 408) return 'morts';
  return 'incertains'; // timeout, DNS, HTTP 408/5xx, etc.
}

export async function tester(url, { fetchImpl = fetch, attendre = sleep, timeout = 20_000, tentatives = 3 } = {}) {
  const essai = async (method) => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeout);
    try {
      const r = await fetchImpl(url, {
        method, redirect: 'follow', signal: ctrl.signal,
        headers: { 'user-agent': 'programmes-2027-linkcheck/1.0 (+https://github.com/maax6/programmes-2027)', accept: '*/*' }
      });
      // Ne pas télécharger le corps pour un simple test d'existence.
      const result = { status: r.status, finale: r.url };
      if (r.body) await r.body.cancel().catch(() => {});
      return result;
    } catch (e) {
      const code = e.cause?.code || '';
      return { status: 0, code, erreur: e.name === 'AbortError' ? 'délai dépassé' : (code ? `${e.message} (${code})` : e.message) };
    } finally {
      clearTimeout(t);
    }
  };
  let r;
  for (let i = 0; i < tentatives; i++) {
    r = await essai('HEAD');
    // Confirmer les réponses négatives par GET avant de les interpréter.
    if (r.status >= 400 && r.status !== 429) r = await essai('GET');
    if (classer(r) !== 'incertains' && r.status !== 429) return { ...r, tentatives: i + 1 };
    if (i + 1 < tentatives) await attendre(1000 * (2 ** i));
  }
  return { ...r, tentatives };
}

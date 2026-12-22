/** Calls fn until it succeeds, waiting waits[i] ms after each failure; throws the last error. */
export async function retry(fn, waits = [500, 2000, 5000]) {
  for (let i = 0; ; i += 1) {
    try { return await fn(); } catch (e) {
      if (i >= waits.length) throw e;
      await new Promise((r) => { setTimeout(r, waits[i]); });
    }
  }
}

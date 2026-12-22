import { test } from 'node:test';
import assert from 'node:assert/strict';
import { retry } from '../src/lib/retry.js';

test('a call that fails once is tried again', async () => {
  let n = 0;
  assert.equal(await retry(async () => { n += 1; if (n < 2) throw new Error('400'); return 'ok'; }, [1, 1]), 'ok');
  assert.equal(n, 2);
});

test('a call that keeps failing throws its last error', async () => {
  let n = 0;
  await assert.rejects(retry(async () => { n += 1; throw new Error(`try ${n}`); }, [1, 1]), /try 3/);
});

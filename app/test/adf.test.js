import test from 'node:test';
import assert from 'node:assert/strict';
import { textToAdf } from '../src/backend/jira.js';

test('a reply becomes ADF paragraphs with its line breaks, and the work item key stays plain text', () => {
  const doc = textToAdf('Hello,\n\nOur vehicle TW-0412 was stopped.\r\nIt could not continue.\n\n\nYour reference is AVR2-1.\n');
  assert.equal(doc.type, 'doc');
  assert.equal(doc.content.length, 3, 'blank lines separate paragraphs; extra blank lines add nothing');
  assert.deepEqual(doc.content[1].content.map((n) => n.type), ['text', 'hardBreak', 'text']);
  assert.deepEqual(doc.content[2].content, [{ type: 'text', text: 'Your reference is AVR2-1.' }]);
  assert.equal(JSON.stringify(doc).includes('inlineCard'), false);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { deskFilingsHref } from '../src/lib/links.js';

test('the Filings page in another project links to the same page in the desk', () => {
  const here = 'https://example.atlassian.net/jira/servicedesk/projects/SDL/queues/apps/app-id/env-id';
  assert.equal(deskFilingsHref(here, 'SDL', 'AVR2'), '/jira/servicedesk/projects/AVR2/queues/apps/app-id/env-id');
});

test('without a usable address it links to the desk queues', () => {
  assert.equal(deskFilingsHref(undefined, 'SDL', 'AVR2'), '/jira/servicedesk/projects/AVR2/queues');
  assert.equal(deskFilingsHref('not a url', 'SDL', 'AVR2'), '/jira/servicedesk/projects/AVR2/queues');
  assert.equal(deskFilingsHref('https://example.atlassian.net/jira/your-work', 'SDL', 'AVR2'), '/jira/servicedesk/projects/AVR2/queues');
});

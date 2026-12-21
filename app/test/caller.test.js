import test from 'node:test';
import assert from 'node:assert/strict';
import { callSurface, contextKeys } from '../src/lib/caller.js';

test('Rovo chat, Rovo in a work item and an MCP client are told apart by the payload context', () => {
  assert.equal(callSurface({ context: { agentId: 'a', accountId: 'b', cloudId: 'c', moduleKey: 'm', userAccess: {} } }), 'rovo-chat');
  assert.equal(callSurface({ context: { jira: { issueKey: 'AVR-1' }, agentId: 'a', accountId: 'b', cloudId: 'c' } }), 'rovo-in-jira');
  assert.equal(callSurface({ context: { cloudId: 'c', moduleKey: 'm', userAccess: {} } }), 'mcp');
  assert.equal(callSurface({ issueKey: 'AVR-1' }), 'no-context');
  assert.equal(callSurface(undefined), 'no-context');
});

test('the log gets the context key names only, never their values', () => {
  assert.equal(contextKeys({ context: { moduleKey: 'm', cloudId: 'not-for-the-log' } }), 'cloudId,moduleKey');
  assert.equal(contextKeys({ issueKey: 'AVR-1' }), '');
});

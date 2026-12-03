import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sourceAccessLabel } from '../web/source-access.mjs';

test('reader access labels distinguish delivery modes without inferring source rights', () => {
  assert.equal(sourceAccessLabel('included').label, 'Included');
  assert.match(sourceAccessLabel('included').help, /server/);
  assert.match(sourceAccessLabel('included').help, /does not download/);
  assert.equal(sourceAccessLabel('online').label, 'Loads online');
  assert.match(sourceAccessLabel('online').help, /only when you choose/);
  assert.match(sourceAccessLabel('online').help, /availability/);
  assert.equal(sourceAccessLabel('publisher').label, 'Open publisher site');
  assert.match(sourceAccessLabel('publisher').help, /does not fetch the work into the reader/);
  for (const unverified of [undefined, null, true, {}, ['online'], 'https://suttacentral.net/mn10', 'CC BY', 'dt:MN/MN10', '__proto__', 'ONLINE']) {
    assert.equal(sourceAccessLabel(unverified).label, 'Access not verified');
  }
  assert.equal(Object.isFrozen(sourceAccessLabel('online')), true);
  assert.throws(() => { sourceAccessLabel('online').label = 'Included'; }, TypeError);
  assert.deepEqual(Object.keys(sourceAccessLabel('publisher')).sort(), ['help', 'label']);
});

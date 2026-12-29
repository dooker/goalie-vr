import test from 'node:test';
import assert from 'node:assert/strict';
import { section } from '../tools/release.mjs';
test('release notes are this version\'s part of the changelog', () => {
  const log = '# Changelog\n\nIntro.\n\n## 1.10.0, 2027-01-02\n\n- New\n  more\n\n## 1.1.0 (preview), 2027-01-01\n\n- Old\n';
  assert.deepEqual(section(log, '1.10.0'), { first: true, preview: false, text: '- New\n  more' });
  assert.deepEqual(section(log, '1.1.0'), { first: false, preview: true, text: '- Old' }); assert.equal(section(log, '1.1'), null);
});

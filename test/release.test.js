import test from 'node:test';
import assert from 'node:assert/strict';
import { section, notes } from '../tools/release.mjs';
test('release notes are this version\'s part of the changelog', () => {
  const log = '# Changelog\n\nIntro.\n\n## 1.10.0, 2027-01-02\n\n- New\n  more\n\n## 1.1.0 (preview), 2027-01-01\n\n- Old\n';
  assert.deepEqual(section(log, '1.10.0'), { first: true, preview: false, text: '- New\n  more', before: '1.1.0' });
  assert.deepEqual(section(log, '1.1.0'), { first: false, preview: true, text: '- Old', before: null }); assert.equal(section(log, '1.1'), null);
  assert.match(notes(section(log, '1.10.0'), '1.10.0'), /^- New[^]*compare\/v1\.1\.0\.\.\.v1\.10\.0/); assert.ok(!notes(section(log, '1.1.0'), '1.1.0').includes('compare'));
});

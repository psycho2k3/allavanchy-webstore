import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { getPasswordChecks, validateName, validatePassword } from './accountValidation.js';

// The browser rules are a copy of the server rules. If they drift apart, the
// form would accept passwords the API rejects (or the other way round).
const stripModuleLines = (source) =>
  source
    .split('\n')
    .filter((line) => !/^(\/\/ (Keep in sync|Copy of)|module\.exports = \{|export \{)/.test(line))
    .join('\n');

describe('client account validation', () => {
  it('matches the server copy', () => {
    const clientSource = readFileSync(fileURLToPath(new URL('./accountValidation.js', import.meta.url)), 'utf8');
    const serverSource = readFileSync(
      fileURLToPath(new URL('../../../server/src/utils/accountValidation.js', import.meta.url)),
      'utf8',
    );

    assert.equal(stripModuleLines(clientSource), stripModuleLines(serverSource));
  });

  it('rejects names made of numbers', () => {
    assert.equal(validateName('12345'), 'Name must not contain numbers');
    assert.equal(validateName('Thandi Mokoena'), '');
  });

  it('flags weak passwords and accepts strong ones', () => {
    const context = { name: 'Thandi Mokoena', email: 'thandi@example.com' };

    assert.deepEqual(validatePassword('Kx7#mPq2!vL', context), []);
    assert.ok(validatePassword('aaa111', context).length > 0);
    assert.equal(getPasswordChecks('', context).every((check) => !check.passed), true);
  });
});

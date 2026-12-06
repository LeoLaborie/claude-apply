import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveWorkAuthorization } from '../../src/lib/work-authorization.mjs';

const profile = {
  nationality: 'Indian',
  work_authorizations: {
    India: {
      authorized: true,
      requires_sponsorship: false,
    },
  },
};

test('Indian job: confirms authorization without sponsorship', () => {
  const result = resolveWorkAuthorization(profile, 'Bengaluru, India');

  assert.equal(result.status, 'resolved');
  assert.equal(result.authorizedToWork, true);
  assert.equal(result.requiresSponsorship, false);
});

test('UK job: requires sponsorship when no UK authorization exists', () => {
  const result = resolveWorkAuthorization(profile, 'London, United Kingdom');

  assert.equal(result.status, 'resolved');
  assert.equal(result.authorizedToWork, false);
  assert.equal(result.requiresSponsorship, true);
});

test('Ambiguous multiple-country location requires manual review', () => {
  const result = resolveWorkAuthorization(
    profile,
    'London, UK / Berlin, Germany'
  );

  assert.equal(result.status, 'manual_review');
});

test('Unidentified remote location requires manual review', () => {
  const result = resolveWorkAuthorization(profile, 'Remote');

  assert.equal(result.status, 'manual_review');
});

test('Explicit country authorization takes precedence', () => {
  const candidate = {
    ...profile,
    work_authorizations: {
      ...profile.work_authorizations,
      Germany: {
        authorized: true,
        requires_sponsorship: false,
      },
    },
  };

  const result = resolveWorkAuthorization(candidate, 'Berlin, Germany');

  assert.equal(result.status, 'resolved');
  assert.equal(result.authorizedToWork, true);
  assert.equal(result.requiresSponsorship, false);
});

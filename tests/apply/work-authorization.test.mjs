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
  const result = resolveWorkAuthorization(profile, 'London, UK / Berlin, Germany');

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
test('Recognized country outside the original alias list requires sponsorship', () => {
  const result = resolveWorkAuthorization({ nationality: 'Indian' }, 'Reykjavik, Iceland');

  assert.equal(result.status, 'resolved');
  assert.equal(result.country, 'Iceland');
  assert.equal(result.authorizedToWork, false);
  assert.equal(result.requiresSponsorship, true);
});

test('Null profile requires manual review instead of crashing', () => {
  const result = resolveWorkAuthorization(null, 'London, United Kingdom');

  assert.equal(result.status, 'manual_review');
});

test('Incomplete country authorization requires manual review', () => {
  const candidate = {
    ...profile,
    work_authorizations: {
      India: {
        authorized: true,
      },
    },
  };

  const result = resolveWorkAuthorization(candidate, 'Bengaluru, India');

  assert.equal(result.status, 'manual_review');
});
test('Contradictory authorization requires manual review', () => {
  const candidate = {
    ...profile,
    work_authorizations: {
      India: {
        authorized: true,
        requires_sponsorship: true,
      },
    },
  };

  const result = resolveWorkAuthorization(candidate, 'Bengaluru, India');

  assert.equal(result.status, 'manual_review');
});

test('Invalid work_authorizations array requires manual review', () => {
  const candidate = {
    ...profile,
    work_authorizations: [],
  };

  const result = resolveWorkAuthorization(candidate, 'Bengaluru, India');

  assert.equal(result.status, 'manual_review');
});

test('Location mentioning multiple countries requires manual review', () => {
  const result = resolveWorkAuthorization(profile, 'Remote role, India office, Germany team');

  assert.equal(result.status, 'manual_review');
});

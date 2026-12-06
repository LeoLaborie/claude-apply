import test from 'node:test';
import assert from 'node:assert/strict';
import { detectJobCountry } from '../../src/lib/country-detection.mjs';

test('Detects India from an Indian city and country', () => {
  const result = detectJobCountry('Bengaluru, India');

  assert.equal(result.status, 'resolved');
  assert.equal(result.country, 'India');
  assert.equal(result.countryCode, 'IN');
});

test('Detects USA alias', () => {
  const result = detectJobCountry('Remote, USA');

  assert.equal(result.status, 'resolved');
  assert.equal(result.countryCode, 'US');
});

test('Detects UK alias', () => {
  const result = detectJobCountry('London, UK');

  assert.equal(result.status, 'resolved');
  assert.equal(result.countryCode, 'GB');
});

test('Detects UAE alias', () => {
  const result = detectJobCountry('Dubai, UAE');

  assert.equal(result.status, 'resolved');
  assert.equal(result.countryCode, 'AE');
});

test('Detects countries outside the original alias list', () => {
  const result = detectJobCountry('Reykjavik, Iceland');

  assert.equal(result.status, 'resolved');
  assert.equal(result.countryCode, 'IS');
});

test('Multiple countries require manual review', () => {
  const result = detectJobCountry('India / Germany');

  assert.equal(result.status, 'manual_review');
});

test('Remote without a country requires manual review', () => {
  const result = detectJobCountry('Remote');

  assert.equal(result.status, 'manual_review');
});

test('Empty location requires manual review', () => {
  const result = detectJobCountry('');

  assert.equal(result.status, 'manual_review');
});

test('Unrecognized location requires manual review', () => {
  const result = detectJobCountry('Somewhere in the world');

  assert.equal(result.status, 'manual_review');
});
test('Does not mistake ordinary words for country names', () => {
  const result = detectJobCountry('Remote in the world');

  assert.equal(result.status, 'manual_review');
});

test('Recognizes a country after a remote location prefix', () => {
  const result = detectJobCountry('Remote - India');

  assert.equal(result.status, 'resolved');
  assert.equal(result.countryCode, 'IN');
});

test('Recognizes a country in a comma-separated location', () => {
  const result = detectJobCountry('London, United Kingdom');

  assert.equal(result.status, 'resolved');
  assert.equal(result.countryCode, 'GB');
});

test('Does not resolve a location mentioning two countries', () => {
  const result = detectJobCountry('Remote - India / Germany');

  assert.equal(result.status, 'manual_review');
});

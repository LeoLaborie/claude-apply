import countries from 'i18n-iso-countries';
import en from 'i18n-iso-countries/langs/en.json' with { type: 'json' };

countries.registerLocale(en);

const COUNTRY_ALIASES = {
  india: 'IN',
  bharat: 'IN',
  usa: 'US',
  'united states': 'US',
  'united states of america': 'US',
  'u.s.': 'US',
  uk: 'GB',
  britain: 'GB',
  'great britain': 'GB',
  'united kingdom': 'GB',
  uae: 'AE',
  'united arab emirates': 'AE',
  germany: 'DE',
  france: 'FR',
  canada: 'CA',
  australia: 'AU',
  japan: 'JP',
  singapore: 'SG',
};

const COUNTRY_NAMES = countries.getNames('en');

export function detectJobCountry(jobLocation) {
  if (typeof jobLocation !== 'string' || !jobLocation.trim()) {
    return {
      status: 'manual_review',
      reason: 'Missing or invalid job location',
    };
  }

  const input = jobLocation.toLowerCase().trim();

  const matches = [];

  for (const [code, name] of Object.entries(COUNTRY_NAMES)) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`(^|[^a-z])${escaped}($|[^a-z])`, 'i');

    if (pattern.test(input)) {
      matches.push(code);
    }
  }

  for (const [alias, code] of Object.entries(COUNTRY_ALIASES)) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`(^|[^a-z])${escaped}($|[^a-z])`, 'i');

    if (pattern.test(input)) {
      matches.push(code);
    }
  }

  const uniqueMatches = [...new Set(matches)];

  if (uniqueMatches.length === 0) {
    return {
      status: 'manual_review',
      reason: 'No supported country detected',
    };
  }

  if (uniqueMatches.length > 1) {
    return {
      status: 'manual_review',
      reason: 'Multiple countries detected',
    };
  }

  const countryCode = uniqueMatches[0];

  return {
    status: 'resolved',
    country: countries.getName(countryCode, 'en'),
    countryCode,
  };
}


const COUNTRY_ALIASES = {
  india: 'India',
  'united states': 'United States',
  'united states of america': 'United States',
  usa: 'United States',
  'u.s.': 'United States',
  'united kingdom': 'United Kingdom',    
  uk: 'United Kingdom',
  britain: 'United Kingdom',
  germany: 'Germany',
  france: 'France',
  canada: 'Canada',
  australia: 'Australia',
  japan: 'Japan',
  singapore: 'Singapore',
  ireland: 'Ireland',
  netherlands: 'Netherlands',
  sweden: 'Sweden',
  switzerland: 'Switzerland',
  poland: 'Poland',
  'south korea': 'South Korea',
  'new zealand': 'New Zealand',
  uae: 'United Arab Emirates',
  'united arab emirates': 'United Arab Emirates',
};

function normalizeCountry(value) {
  if (typeof value !== 'string' || !value.trim()) return null;

  const input = value.toLowerCase().trim();
  const matches = Object.entries(COUNTRY_ALIASES)
    .filter(([alias]) => {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(^|[^a-z])${escaped}($|[^a-z])`, 'i').test(input);
    })
    .map(([, country]) => country);

  const unique = [...new Set(matches)];
  return unique.length === 1 ? unique[0] : null;
}

export function resolveWorkAuthorization(profile, jobLocation) {
  const country = normalizeCountry(jobLocation);

  if (!country) {
    return {
      status: 'manual_review',
      reason: 'Unable to identify one unambiguous job country',
    };
  }

  const authorization = profile.work_authorizations?.[country];

  // Explicit country-specific authorization takes precedence.
  if (authorization) {
    return {
      status: 'resolved',
      country,
      authorizedToWork: authorization.authorized,
      requiresSponsorship: authorization.requires_sponsorship,
    };
  }

  // Your confirmed Indian work authorization.
  if (country === 'India' && profile.nationality === 'Indian') {
    return {
      status: 'resolved',
      country,
      authorizedToWork: true,
      requiresSponsorship: false,
    };
  }

  // No independent authorization is established for this country.
  return {
    status: 'resolved',
    country,
    authorizedToWork: false,
    requiresSponsorship: true,
  };
}

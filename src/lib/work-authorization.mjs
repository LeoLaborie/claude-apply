import { detectJobCountry } from './country-detection.mjs';

export function resolveWorkAuthorization(profile, jobLocation) {
  // 1. Validate candidate profile.
  if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
    return {
      status: 'manual_review',
      reason: 'Invalid or missing candidate profile',
    };
  }

  // 2. Identify the job country.
  const countryResult = detectJobCountry(jobLocation);

  if (countryResult.status !== 'resolved') {
    return {
      status: 'manual_review',
      reason: countryResult.reason,
    };
  }

  const country = countryResult.country;

  // 3. Validate the country authorization configuration.
  if (
    profile.work_authorizations !== undefined &&
    (!profile.work_authorizations ||
      typeof profile.work_authorizations !== 'object' ||
      Array.isArray(profile.work_authorizations))
  ) {
    return {
      status: 'manual_review',
      reason: 'Invalid work authorization configuration',
    };
  }

  // 4. Check explicit country-specific authorization.
  const authorization = profile.work_authorizations?.[country];

  if (authorization !== undefined) {
    if (
      !authorization ||
      typeof authorization !== 'object' ||
      Array.isArray(authorization) ||
      typeof authorization.authorized !== 'boolean' ||
      typeof authorization.requires_sponsorship !== 'boolean' ||
      (authorization.authorized === true && authorization.requires_sponsorship === true)
    ) {
      return {
        status: 'manual_review',
        reason: 'Incomplete or invalid country authorization',
      };
    }

    return {
      status: 'resolved',
      country,
      authorizedToWork: authorization.authorized,
      requiresSponsorship: authorization.requires_sponsorship,
    };
  }

  // 5. Confirmed Indian work authorization.
  if (country === 'India' && profile.nationality === 'Indian') {
    return {
      status: 'resolved',
      country,
      authorizedToWork: true,
      requiresSponsorship: false,
    };
  }

  // 6. No independent authorization established.
  return {
    status: 'resolved',
    country,
    authorizedToWork: false,
    requiresSponsorship: true,
  };
}

export const REQUIRED_FIELDS = [
  'first_name',
  'last_name',
  'email',
  'phone',
  'linkedin_url',
  'github_url',
  'city',
  'country',
  'school',
  'degree',
  'graduation_year',
  'work_authorization',
  'requires_sponsorship',
  'availability_start',
  'cv_path',
  'auto_apply_min_score',
];

const OPTIONAL_FIELDS = [
  'date_of_birth',
  'nationality',
  'website_url',
  'postal_code',
  'current_year',
  'languages',
  'education',
  'experiences',
  'gender',
  'ethnicity',
  'veteran_status',
  'disability_status',
  'blacklist_companies',
  'min_start_date',
  'transcript_path',
  'portfolio_path',
  'other_document_path',
  'internship_duration_months',
  'job_type',
  'auto_generate_cover_letter',
  'work_authorizations',
];

function validateEducationEntry(e, i) {
  const errs = [];
  if (!e || typeof e !== 'object') return [`education[${i}] must be an object`];
  for (const k of ['school', 'degree', 'start']) {
    if (!e[k]) errs.push(`education[${i}].${k} is required`);
  }
  return errs;
}

function validateExperienceEntry(e, i) {
  const errs = [];
  if (!e || typeof e !== 'object') return [`experiences[${i}] must be an object`];
  for (const k of ['company', 'title', 'start']) {
    if (!e[k]) errs.push(`experiences[${i}].${k} is required`);
  }
  return errs;
}

export function validateProfile(profile) {
  const errors = [];

  if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
    return { ok: false, errors: ['profile must be an object'] };
  }

  if (profile.work_authorizations !== undefined) {
    if (
      !profile.work_authorizations ||
      typeof profile.work_authorizations !== 'object' ||
      Array.isArray(profile.work_authorizations)
    ) {
      errors.push('work_authorizations must be an object');
    } else {
      for (const [country, authorization] of Object.entries(
        profile.work_authorizations
      )) {
        if (!country.trim()) {
          errors.push('work_authorizations country must not be empty');
          continue;
        }

        if (
          !authorization ||
          typeof authorization !== 'object' ||
          Array.isArray(authorization)
        ) {
          errors.push(`work_authorizations.${country} must be an object`);
          continue;
        }

        if (typeof authorization.authorized !== 'boolean') {
          errors.push(
            `work_authorizations.${country}.authorized must be a boolean`
          );
        }

        if (typeof authorization.requires_sponsorship !== 'boolean') {
          errors.push(
            `work_authorizations.${country}.requires_sponsorship must be a boolean`
          );
        }

        if (
          authorization.authorized === true &&
          authorization.requires_sponsorship === true
        ) {
          errors.push(
            `work_authorizations.${country} cannot be authorized and require sponsorship simultaneously`
          );
        }
      }
    }
  }
  for (const f of REQUIRED_FIELDS) {
    if (profile[f] === undefined || profile[f] === null || profile[f] === '') {
      errors.push(`missing required field: ${f}`);
    }
  }
  if (profile.job_type === 'internship' || profile.job_type === 'apprenticeship') {
    if (!profile.internship_duration_months) {
      errors.push(
        'missing required field: internship_duration_months (required for internship/apprenticeship)'
      );
    }
  }
  if (
    profile.internship_duration_months !== undefined &&
    profile.internship_duration_months !== null
  ) {
    if (
      typeof profile.internship_duration_months !== 'number' ||
      profile.internship_duration_months < 1
    ) {
      errors.push('internship_duration_months must be a positive number');
    }
  }
  if (profile.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(profile.email)) {
    errors.push('email format invalid');
  }
  if (
    profile.auto_apply_min_score !== undefined &&
    (typeof profile.auto_apply_min_score !== 'number' ||
      profile.auto_apply_min_score < 0 ||
      profile.auto_apply_min_score > 10)
  ) {
    errors.push('auto_apply_min_score must be a number between 0 and 10');
  }
  if (profile.education !== undefined) {
    if (!Array.isArray(profile.education)) {
      errors.push('education must be an array');
    } else {
      profile.education.forEach((e, i) => errors.push(...validateEducationEntry(e, i)));
    }
  }
  if (profile.experiences !== undefined) {
    if (!Array.isArray(profile.experiences)) {
      errors.push('experiences must be an array');
    } else {
      profile.experiences.forEach((e, i) => errors.push(...validateExperienceEntry(e, i)));
    }
  }
  if (profile.blacklist_companies !== undefined) {
    if (!Array.isArray(profile.blacklist_companies)) {
      errors.push('blacklist_companies must be an array of strings');
    } else {
      profile.blacklist_companies.forEach((c, i) => {
        if (typeof c !== 'string' || c.trim() === '') {
          errors.push(`blacklist_companies[${i}] must be a non-empty string`);
        }
      });
    }
  }
  if (profile.min_start_date !== undefined) {
    if (
      typeof profile.min_start_date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(profile.min_start_date)
    ) {
      errors.push('min_start_date must be a YYYY-MM-DD string');
    }
  }
  const known = new Set([...REQUIRED_FIELDS, ...OPTIONAL_FIELDS]);
  for (const k of Object.keys(profile)) {
    if (!known.has(k)) errors.push(`unknown field: ${k}`);
  }
  return { ok: errors.length === 0, errors };
}

import {
  hasValidationErrors,
  validateInquiryForm,
  type InquiryFormValues,
  type InquiryRole,
  type InquiryValidationErrors,
} from './editorialLogic.ts';

export type InquiryStatus = 'new' | 'reviewed' | 'archived';

export const ALLOWED_INQUIRY_ROLES: readonly InquiryRole[] = ['creator', 'brand'];
export const ALLOWED_INQUIRY_STATUSES: readonly InquiryStatus[] = ['new', 'reviewed', 'archived'];

export const DEFAULT_ADMIN_EMAIL = 'pathakdeepanshu88@gmail.com';

export interface ParsedInquiryInput {
  role: InquiryRole;
  fullName: string;
  email: string;
  handleOrCompany: string;
  message: string;
}

export type ParseInquiryResult =
  | { ok: true; data: ParsedInquiryInput }
  | { ok: false; error: string; fields?: InquiryValidationErrors };

const MAX_LENGTHS = {
  fullName: 120,
  email: 254,
  handleOrCompany: 200,
  message: 4000,
} as const;

export function parseInquiryPayload(raw: unknown): ParseInquiryResult {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Invalid request payload.' };
  }

  const record = raw as Record<string, unknown>;
  const role = record['role'];
  const fullName = record['fullName'];
  const email = record['email'];
  const handleOrCompany = record['handleOrCompany'];
  const message = record['message'];

  if (typeof role !== 'string' || !ALLOWED_INQUIRY_ROLES.includes(role as InquiryRole)) {
    return {
      ok: false,
      error: 'Please select whether you are inquiring as a creator or a brand.',
    };
  }

  if (
    typeof fullName !== 'string' ||
    typeof email !== 'string' ||
    typeof handleOrCompany !== 'string' ||
    typeof message !== 'string'
  ) {
    return { ok: false, error: 'All inquiry fields must be text values.' };
  }

  const normalized: InquiryFormValues = {
    role: role as InquiryRole,
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    handleOrCompany: handleOrCompany.trim(),
    message: message.trim(),
  };

  const fields = validateInquiryForm(normalized);

  if (!fields.fullName && normalized.fullName.length > MAX_LENGTHS.fullName) {
    fields.fullName = `Full name must be ${MAX_LENGTHS.fullName} characters or fewer.`;
  }
  if (!fields.email && normalized.email.length > MAX_LENGTHS.email) {
    fields.email = `Email address must be ${MAX_LENGTHS.email} characters or fewer.`;
  }
  if (
    !fields.handleOrCompany &&
    normalized.handleOrCompany.length > MAX_LENGTHS.handleOrCompany
  ) {
    fields.handleOrCompany = `This field must be ${MAX_LENGTHS.handleOrCompany} characters or fewer.`;
  }
  if (!fields.message && normalized.message.length > MAX_LENGTHS.message) {
    fields.message = `Brief must be ${MAX_LENGTHS.message} characters or fewer.`;
  }

  if (hasValidationErrors(fields)) {
    return {
      ok: false,
      error: 'Please review the highlighted fields and try again.',
      fields,
    };
  }

  return {
    ok: true,
    data: normalized,
  };
}

export function parseInquiryStatus(raw: unknown): InquiryStatus | null {
  if (typeof raw !== 'string') {
    return null;
  }
  const normalized = raw.trim().toLowerCase();
  return ALLOWED_INQUIRY_STATUSES.includes(normalized as InquiryStatus)
    ? (normalized as InquiryStatus)
    : null;
}

export function parsePositiveIntId(raw: string | undefined): number | null {
  if (!raw || !/^\d+$/.test(raw)) {
    return null;
  }
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

export function formatInquiryReference(id: number): string {
  const safeId = Number.isFinite(id) && id > 0 ? Math.floor(id) : 0;
  return `OHM-${String(safeId).padStart(4, '0')}`;
}

export function isAdminEmail(
  email: string | undefined | null,
  configuredAdminEmail?: string
): boolean {
  if (!email) {
    return false;
  }
  const expected = (configuredAdminEmail?.trim() || DEFAULT_ADMIN_EMAIL).toLowerCase();
  return email.trim().toLowerCase() === expected;
}

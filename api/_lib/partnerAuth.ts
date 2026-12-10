import { createHash, timingSafeEqual } from 'node:crypto';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { isAdminEmail } from '../../src/utils/inquiryApi';

export interface VercelRequestHeaders {
  [key: string]: string | string[] | undefined;
}

export interface PartnerAuthResult {
  ok: boolean;
  status: number;
  error?: string;
}

function sha256Buffer(value: string): Buffer {
  return createHash('sha256').update(value, 'utf8').digest();
}

export function verifyPartnerKey(
  providedKey: string | undefined | null,
  expectedKey: string | undefined | null
): boolean {
  const provided = typeof providedKey === 'string' ? providedKey.trim() : '';
  const expected = typeof expectedKey === 'string' ? expectedKey.trim() : '';
  if (!provided || !expected) {
    return false;
  }
  return timingSafeEqual(sha256Buffer(provided), sha256Buffer(expected));
}

function getHeaderValue(headers: VercelRequestHeaders, name: string): string | undefined {
  const direct = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(direct)) {
    return direct[0];
  }
  return typeof direct === 'string' ? direct : undefined;
}

async function verifyFirebaseBearerToken(token: string): Promise<PartnerAuthResult> {
  const projectId =
    process.env['FIREBASE_PROJECT_ID']?.trim() || process.env['VITE_FIREBASE_PROJECT_ID']?.trim();
  if (!projectId) {
    return {
      ok: false,
      status: 401,
      error: 'Unauthorized: Firebase verification is not configured on this server.',
    };
  }

  try {
    const app = getApps().length ? getApp() : initializeApp({ projectId });
    const decoded = await getAuth(app).verifyIdToken(token);
    const verified = decoded.email_verified === true;
    if (!verified || !isAdminEmail(decoded.email, process.env['ADMIN_EMAIL'])) {
      return {
        ok: false,
        status: 403,
        error: 'Forbidden: Partner desk access required.',
      };
    }
    return { ok: true, status: 200 };
  } catch (error) {
    console.error('Vercel Firebase ID token verification failed:', error);
    return {
      ok: false,
      status: 401,
      error: 'Unauthorized: Invalid token.',
    };
  }
}

export async function verifyPartnerRequest(
  headers: VercelRequestHeaders
): Promise<PartnerAuthResult> {
  const partnerKeyHeader = getHeaderValue(headers, 'x-partner-key');
  const configuredPartnerKey = process.env['PARTNER_ACCESS_KEY']?.trim();

  if (partnerKeyHeader !== undefined) {
    if (!configuredPartnerKey) {
      return {
        ok: false,
        status: 503,
        error:
          'Partner access key is not configured yet. Add PARTNER_ACCESS_KEY in your Vercel Environment Variables.',
      };
    }
    if (verifyPartnerKey(partnerKeyHeader, configuredPartnerKey)) {
      return { ok: true, status: 200 };
    }
    return {
      ok: false,
      status: 401,
      error: 'Invalid partner access key.',
    };
  }

  const authHeader = getHeaderValue(headers, 'authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return { ok: false, status: 401, error: 'Unauthorized: Empty token.' };
    }
    return verifyFirebaseBearerToken(token);
  }

  return {
    ok: false,
    status: 401,
    error: 'Unauthorized: Partner credentials required.',
  };
}

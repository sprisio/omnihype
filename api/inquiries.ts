import { createHash, timingSafeEqual } from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

type InquiryRole = 'creator' | 'brand';
type InquiryStatus = 'new' | 'reviewed' | 'archived';

interface VercelRequest {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
}

interface VercelResponse {
  setHeader(name: string, value: string): void;
  status(code: number): VercelResponse;
  json(body: unknown): void;
}

interface SupabaseInquiryRow {
  id: number;
  role: InquiryRole;
  full_name: string;
  email: string;
  handle_or_company: string;
  message: string;
  status: InquiryStatus;
  created_at: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatReference(id: number): string {
  const safeId = Number.isFinite(id) && id > 0 ? Math.floor(id) : 0;
  return `OHM-${String(safeId).padStart(4, '0')}`;
}

function getHeaderValue(
  headers: Record<string, string | string[] | undefined>,
  name: string
): string | undefined {
  const direct = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(direct)) {
    return direct[0];
  }
  return typeof direct === 'string' ? direct : undefined;
}

function sha256(value: string): Buffer {
  return createHash('sha256').update(value, 'utf8').digest();
}

function verifyPartnerKey(providedKey: string | undefined, expectedKey: string | undefined): boolean {
  const provided = typeof providedKey === 'string' ? providedKey.trim() : '';
  const expected = typeof expectedKey === 'string' ? expectedKey.trim() : '';
  if (!provided || !expected) {
    return false;
  }
  return timingSafeEqual(sha256(provided), sha256(expected));
}

function parseBody(raw: unknown): unknown {
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
  return raw;
}

function parseInquiryPayload(raw: unknown):
  | {
      ok: true;
      data: {
        role: InquiryRole;
        fullName: string;
        email: string;
        handleOrCompany: string;
        message: string;
      };
    }
  | { ok: false; error: string; fields?: Record<string, string> } {
  const body = parseBody(raw);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Invalid request payload.' };
  }

  const record = body as Record<string, unknown>;
  const role = record['role'];
  const fullName = record['fullName'];
  const email = record['email'];
  const handleOrCompany = record['handleOrCompany'];
  const message = record['message'];

  if (role !== 'creator' && role !== 'brand') {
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

  const normalized: {
    role: InquiryRole;
    fullName: string;
    email: string;
    handleOrCompany: string;
    message: string;
  } = {
    role,
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    handleOrCompany: handleOrCompany.trim(),
    message: message.trim(),
  };

  const fields: Record<string, string> = {};
  if (normalized.fullName.length < 2) {
    fields['fullName'] = 'Please enter your full name.';
  } else if (normalized.fullName.length > 120) {
    fields['fullName'] = 'Full name must be 120 characters or fewer.';
  }

  if (!EMAIL_PATTERN.test(normalized.email)) {
    fields['email'] = 'Please enter a valid email address.';
  } else if (normalized.email.length > 254) {
    fields['email'] = 'Email address must be 254 characters or fewer.';
  }

  if (normalized.handleOrCompany.length < 2) {
    fields['handleOrCompany'] =
      role === 'creator'
        ? 'Please share your primary handle or channel.'
        : 'Please enter your brand or agency name.';
  } else if (normalized.handleOrCompany.length > 200) {
    fields['handleOrCompany'] = 'This field must be 200 characters or fewer.';
  }

  if (normalized.message.length < 10) {
    fields['message'] = 'Please share a brief overview (at least 10 characters).';
  } else if (normalized.message.length > 4000) {
    fields['message'] = 'Brief must be 4000 characters or fewer.';
  }

  if (Object.keys(fields).length > 0) {
    return {
      ok: false,
      error: 'Please review the highlighted fields and try again.',
      fields,
    };
  }

  return { ok: true, data: normalized };
}

function getSupabaseClient(): { client?: SupabaseClient; configError?: string } {
  const url = process.env['SUPABASE_URL']?.trim();
  const serviceRoleKey = process.env['SUPABASE_SERVICE_ROLE_KEY']?.trim();

  if (!url || !serviceRoleKey) {
    return {
      configError:
        'Database is not configured yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables and redeploy.',
    };
  }

  if (!url.startsWith('https://')) {
    return {
      configError:
        'SUPABASE_URL must be your full https:// Supabase Project URL. Update it in Vercel Environment Variables and redeploy.',
    };
  }

  return {
    client: createClient(url, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }),
  };
}

function classifySupabaseError(error: { code?: string; message?: string } | null): {
  status: number;
  message: string;
} {
  const code = error?.code ?? '';
  const msg = (error?.message ?? '').toLowerCase();

  if (code === '42P01' || code === 'PGRST205' || msg.includes('could not find the table')) {
    return {
      status: 503,
      message:
        'The inquiries table does not exist in Supabase yet. Run the CREATE TABLE SQL in Supabase SQL Editor.',
    };
  }

  if (
    code === 'PGRST301' ||
    msg.includes('invalid api key') ||
    msg.includes('jwt') ||
    msg.includes('unauthorized')
  ) {
    return {
      status: 503,
      message:
        'Supabase rejected the API key. Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel and redeploy.',
    };
  }

  return {
    status: 500,
    message: 'Unable to complete your request right now. Please try again shortly.',
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method === 'POST') {
    const parsed = parseInquiryPayload(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error, fields: parsed.fields });
      return;
    }

    const { client, configError } = getSupabaseClient();
    if (!client || configError) {
      res.status(503).json({ error: configError ?? 'Database not configured.' });
      return;
    }

    const { data, error } = await client
      .from('inquiries')
      .insert({
        role: parsed.data.role,
        full_name: parsed.data.fullName,
        email: parsed.data.email,
        handle_or_company: parsed.data.handleOrCompany,
        message: parsed.data.message,
        status: 'new',
      })
      .select('id, role, full_name, email, handle_or_company, message, status, created_at')
      .single();

    if (error || !data) {
      console.error('Supabase inquiry insert failed:', error);
      const classified = classifySupabaseError(error);
      res.status(classified.status).json({ error: classified.message });
      return;
    }

    const row = data as SupabaseInquiryRow;
    res.status(201).json({
      inquiry: {
        id: row.id,
        reference: formatReference(row.id),
        role: row.role,
        fullName: row.full_name,
        email: row.email,
        handleOrCompany: row.handle_or_company,
        createdAt: row.created_at,
      },
    });
    return;
  }

  if (req.method === 'GET') {
    const expectedKey = process.env['PARTNER_ACCESS_KEY']?.trim();
    const providedKey = getHeaderValue(req.headers, 'x-partner-key');

    if (!expectedKey) {
      res.status(503).json({
        error:
          'PARTNER_ACCESS_KEY is not available in this deployment yet. Add it in Vercel Environment Variables (Production & Preview) and redeploy.',
      });
      return;
    }

    if (!verifyPartnerKey(providedKey, expectedKey)) {
      res.status(401).json({ error: 'Invalid partner access key.' });
      return;
    }

    const { client, configError } = getSupabaseClient();
    if (!client || configError) {
      res.status(503).json({ error: configError ?? 'Database not configured.' });
      return;
    }

    const { data, error } = await client
      .from('inquiries')
      .select('id, role, full_name, email, handle_or_company, message, status, created_at')
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(100);

    if (error || !data) {
      console.error('Supabase inquiry list failed:', error);
      const classified = classifySupabaseError(error);
      res.status(classified.status).json({ error: classified.message });
      return;
    }

    const rows = data as SupabaseInquiryRow[];
    res.status(200).json({
      inquiries: rows.map((row) => ({
        id: row.id,
        reference: formatReference(row.id),
        role: row.role,
        fullName: row.full_name,
        email: row.email,
        handleOrCompany: row.handle_or_company,
        message: row.message,
        status: row.status,
        createdAt: row.created_at,
      })),
    });
    return;
  }

  res.setHeader('Allow', 'GET, POST');
  res.status(405).json({ error: 'Method not allowed.' });
}

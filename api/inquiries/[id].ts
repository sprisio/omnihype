import { createHash, timingSafeEqual } from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

type InquiryStatus = 'new' | 'reviewed' | 'archived';

interface VercelRequest {
  method?: string;
  url?: string;
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
  headers: Record<string, string | string[] | undefined>;
}

interface VercelResponse {
  setHeader(name: string, value: string): void;
  status(code: number): VercelResponse;
  json(body: unknown): void;
}

const ALLOWED_STATUSES: readonly InquiryStatus[] = ['new', 'reviewed', 'archived'];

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

function extractInquiryId(req: VercelRequest): number | null {
  const rawQueryId = req.query?.['id'];
  let candidate = Array.isArray(rawQueryId) ? rawQueryId[0] : rawQueryId;

  if (!candidate && typeof req.url === 'string') {
    const cleanPath = req.url.split('?')[0] ?? '';
    const segments = cleanPath.split('/').filter(Boolean);
    candidate = segments[segments.length - 1];
  }

  if (!candidate || !/^\d+$/.test(candidate)) {
    return null;
  }

  const parsed = Number.parseInt(candidate, 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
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

function getSupabaseClient(): { client?: SupabaseClient; configError?: string } {
  const url = process.env['SUPABASE_URL']?.trim();
  const serviceRoleKey = process.env['SUPABASE_SERVICE_ROLE_KEY']?.trim();

  if (!url || !serviceRoleKey) {
    return {
      configError:
        'Database is not configured yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables and redeploy.',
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

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'PATCH') {
    res.setHeader('Allow', 'PATCH');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const expectedKey = process.env['PARTNER_ACCESS_KEY']?.trim();
  const providedKey = getHeaderValue(req.headers, 'x-partner-key');

  if (!expectedKey) {
    res.status(503).json({
      error:
        'PARTNER_ACCESS_KEY is not available in this deployment yet. Add it in Vercel Environment Variables and redeploy.',
    });
    return;
  }

  if (!verifyPartnerKey(providedKey, expectedKey)) {
    res.status(401).json({ error: 'Invalid partner access key.' });
    return;
  }

  const id = extractInquiryId(req);
  if (id === null) {
    res.status(400).json({ error: 'Invalid inquiry identifier.' });
    return;
  }

  const body = parseBody(req.body);
  const rawStatus =
    body && typeof body === 'object' ? (body as Record<string, unknown>)['status'] : null;
  const normalizedStatus = typeof rawStatus === 'string' ? rawStatus.trim().toLowerCase() : '';

  if (!ALLOWED_STATUSES.includes(normalizedStatus as InquiryStatus)) {
    res.status(400).json({ error: 'Invalid inquiry status.' });
    return;
  }

  const { client, configError } = getSupabaseClient();
  if (!client || configError) {
    res.status(503).json({ error: configError ?? 'Database not configured.' });
    return;
  }

  const { data, error } = await client
    .from('inquiries')
    .update({ status: normalizedStatus })
    .eq('id', id)
    .select('id, status')
    .maybeSingle();

  if (error) {
    console.error('Supabase inquiry status update failed:', error);
    res.status(500).json({ error: 'Unable to update inquiry status right now.' });
    return;
  }

  if (!data) {
    res.status(404).json({ error: 'Inquiry not found.' });
    return;
  }

  const updated = data as { id: number; status: InquiryStatus };
  res.status(200).json({
    inquiry: {
      id: updated.id,
      reference: formatReference(updated.id),
      status: updated.status,
    },
  });
}

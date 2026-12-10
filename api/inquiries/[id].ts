import { parseInquiryStatus, parsePositiveIntId } from '../../src/utils/inquiryApi';
import { verifyPartnerRequest, type VercelRequestHeaders } from '../_lib/partnerAuth';
import { StoreConfigurationError, updateSupabaseInquiryStatus } from '../_lib/supabaseStore';

interface VercelRequest {
  method?: string;
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
  headers: VercelRequestHeaders;
}

interface VercelResponse {
  setHeader(name: string, value: string): void;
  status(code: number): VercelResponse;
  json(body: unknown): void;
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'PATCH') {
    res.setHeader('Allow', 'PATCH');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const authResult = await verifyPartnerRequest(req.headers);
  if (!authResult.ok) {
    res.status(authResult.status).json({ error: authResult.error ?? 'Unauthorized.' });
    return;
  }

  const rawId = req.query?.['id'];
  const idParam = Array.isArray(rawId) ? rawId[0] : rawId;
  const id = parsePositiveIntId(idParam);
  if (id === null) {
    res.status(400).json({ error: 'Invalid inquiry identifier.' });
    return;
  }

  const status = parseInquiryStatus(
    req.body && typeof req.body === 'object'
      ? (req.body as Record<string, unknown>)['status']
      : null
  );
  if (!status) {
    res.status(400).json({ error: 'Invalid inquiry status.' });
    return;
  }

  try {
    const updated = await updateSupabaseInquiryStatus(id, status);
    if (!updated) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }

    res.status(200).json({ inquiry: updated });
  } catch (error: unknown) {
    if (error instanceof StoreConfigurationError) {
      res.status(503).json({ error: error.message });
      return;
    }
    const message =
      error instanceof Error ? error.message : 'Unable to update inquiry status right now.';
    res.status(500).json({ error: message });
  }
}

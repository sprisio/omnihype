import { parseInquiryPayload } from '../src/utils/inquiryApi';
import { verifyPartnerRequest, type VercelRequestHeaders } from './_lib/partnerAuth';
import {
  createSupabaseInquiry,
  listSupabaseInquiries,
  StoreConfigurationError,
} from './_lib/supabaseStore';

interface VercelRequest {
  method?: string;
  body?: unknown;
  headers: VercelRequestHeaders;
}

interface VercelResponse {
  setHeader(name: string, value: string): void;
  status(code: number): VercelResponse;
  json(body: unknown): void;
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method === 'POST') {
    const parsed = parseInquiryPayload(req.body);
    if (!parsed.ok) {
      res.status(400).json({
        error: parsed.error,
        fields: parsed.fields,
      });
      return;
    }

    try {
      const saved = await createSupabaseInquiry(parsed.data);
      res.status(201).json({
        inquiry: {
          id: saved.id,
          reference: saved.reference,
          role: saved.role,
          fullName: saved.fullName,
          email: saved.email,
          handleOrCompany: saved.handleOrCompany,
          createdAt: saved.createdAt,
        },
      });
    } catch (error: unknown) {
      if (error instanceof StoreConfigurationError) {
        res.status(503).json({ error: error.message });
        return;
      }
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to save your inquiry right now. Please try again shortly.';
      res.status(500).json({ error: message });
    }
    return;
  }

  if (req.method === 'GET') {
    const authResult = await verifyPartnerRequest(req.headers);
    if (!authResult.ok) {
      res.status(authResult.status).json({ error: authResult.error ?? 'Unauthorized.' });
      return;
    }

    try {
      const inquiries = await listSupabaseInquiries(100);
      res.status(200).json({ inquiries });
    } catch (error: unknown) {
      if (error instanceof StoreConfigurationError) {
        res.status(503).json({ error: error.message });
        return;
      }
      const message =
        error instanceof Error ? error.message : 'Unable to load inquiries right now.';
      res.status(500).json({ error: message });
    }
    return;
  }

  res.setHeader('Allow', 'GET, POST');
  res.status(405).json({ error: 'Method not allowed.' });
}

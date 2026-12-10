import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { createInquiry, listInquiries, updateInquiryStatus } from './src/db/inquiries.ts';
import { getOrCreateUser } from './src/db/users.ts';
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  formatInquiryReference,
  parseInquiryPayload,
  parseInquiryStatus,
  parsePositiveIntId,
} from './src/utils/inquiryApi.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env['PORT']) || 3000;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;

const submissionTimestamps = new Map<string, number[]>();

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (submissionTimestamps.get(clientKey) ?? []).filter(
    (timestamp) => timestamp > windowStart
  );

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    submissionTimestamps.set(clientKey, recent);
    return true;
  }

  recent.push(now);
  submissionTimestamps.set(clientKey, recent);

  if (submissionTimestamps.size > 1000) {
    for (const [key, timestamps] of submissionTimestamps.entries()) {
      const active = timestamps.filter((timestamp) => timestamp > windowStart);
      if (active.length === 0) {
        submissionTimestamps.delete(key);
      } else {
        submissionTimestamps.set(key, active);
      }
    }
  }

  return false;
}

async function startServer() {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.post('/api/inquiries', optionalAuth, async (req: AuthRequest, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'Too many inquiries submitted recently. Please wait a few minutes and try again.',
      });
      return;
    }

    const parsed = parseInquiryPayload(req.body);
    if (!parsed.ok) {
      res.status(400).json({
        error: parsed.error,
        fields: parsed.fields,
      });
      return;
    }

    try {
      let submittedByUserId: number | null = null;
      if (req.user?.uid && req.user.email) {
        const syncedUser = await getOrCreateUser(req.user.uid, req.user.email);
        submittedByUserId = syncedUser?.id ?? null;
      }

      const saved = await createInquiry(parsed.data, submittedByUserId);

      res.status(201).json({
        inquiry: {
          id: saved.id,
          reference: formatInquiryReference(saved.id),
          role: saved.role,
          fullName: saved.fullName,
          email: saved.email,
          handleOrCompany: saved.handleOrCompany,
          createdAt: saved.createdAt,
        },
      });
    } catch (error: unknown) {
      console.error('Failed to persist inquiry:', error);
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to save your inquiry right now. Please try again shortly.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/inquiries', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      await getOrCreateUser(uid, email);

      const rows = await listInquiries(100);
      res.json({
        inquiries: rows.map((row) => ({
          id: row.id,
          reference: formatInquiryReference(row.id),
          role: row.role,
          fullName: row.fullName,
          email: row.email,
          handleOrCompany: row.handleOrCompany,
          message: row.message,
          status: row.status,
          createdAt: row.createdAt,
        })),
      });
    } catch (error: unknown) {
      console.error('Failed to load inquiries:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to load inquiries right now.';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/inquiries/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params['id']);
    if (id === null) {
      res.status(400).json({ error: 'Invalid inquiry identifier.' });
      return;
    }

    const status = parseInquiryStatus(
      req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>)['status'] : null
    );
    if (!status) {
      res.status(400).json({ error: 'Invalid inquiry status.' });
      return;
    }

    try {
      const updated = await updateInquiryStatus(id, status);
      if (!updated) {
        res.status(404).json({ error: 'Inquiry not found.' });
        return;
      }

      res.json({
        inquiry: {
          id: updated.id,
          reference: formatInquiryReference(updated.id),
          status: updated.status,
        },
      });
    } catch (error: unknown) {
      console.error('Failed to update inquiry status:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to update inquiry status right now.';
      res.status(500).json({ error: message });
    }
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (process.env['NODE_ENV'] !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Omnihype Media server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Fatal server startup error:', error);
  process.exit(1);
});

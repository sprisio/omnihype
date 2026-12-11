import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { getAdminAuth } from '../lib/firebase-admin.ts';
import { isAdminEmail } from '../utils/inquiryApi.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty token' });
    return;
  }

  try {
    const adminAuth = await getAdminAuth();
    if (!adminAuth) {
      res.status(503).json({ error: 'Partner authentication is not configured yet.' });
      return;
    }
    req.user = await adminAuth.verifyIdToken(token);
    next();
    return;
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid token' });
    return;
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next();
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    next();
    return;
  }

  try {
    const adminAuth = await getAdminAuth();
    if (adminAuth) {
      req.user = await adminAuth.verifyIdToken(token);
    }
  } catch {
    // Public endpoint: ignore invalid optional tokens without leaking details
  }
  next();
};

export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  const email = req.user?.email;
  const verified = req.user?.email_verified === true;
  if (!verified || !isAdminEmail(email, process.env['ADMIN_EMAIL'])) {
    res.status(403).json({ error: 'Forbidden: Partner desk access required.' });
    return;
  }
  next();
};

import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';

let cachedAuthPromise: Promise<Auth | null> | null = null;

async function resolveAdminAuth(): Promise<Auth | null> {
  let projectId: string | undefined;

  try {
    const configPath = '../../firebase-applet-config.json';
    const mod = (await import(configPath, { with: { type: 'json' } })) as {
      default?: { projectId?: string };
    };
    if (mod.default?.projectId) {
      projectId = mod.default.projectId;
    }
  } catch {
    // Config file may be absent before OAuth setup completes or in external environments
  }

  if (!projectId) {
    projectId =
      process.env['FIREBASE_PROJECT_ID']?.trim() ||
      process.env['VITE_FIREBASE_PROJECT_ID']?.trim() ||
      undefined;
  }

  if (!projectId) {
    return null;
  }

  const adminApp = getApps().length ? getApp() : initializeApp({ projectId });
  return getAuth(adminApp);
}

export function getAdminAuth(): Promise<Auth | null> {
  if (!cachedAuthPromise) {
    cachedAuthPromise = resolveAdminAuth();
  }
  return cachedAuthPromise;
}

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import { Loader2, LogOut, RefreshCw, X } from 'lucide-react';
import {
  auth,
  authFetch,
  isFirebaseConfigured,
  logOut,
  signInWithGoogle,
} from '../lib/firebase';
import type { InquiryRole } from '../utils/editorialLogic';
import type { InquiryStatus } from '../utils/inquiryApi';

interface SavedInquiryItem {
  id: number;
  reference: string;
  role: InquiryRole;
  fullName: string;
  email: string;
  handleOrCompany: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

interface AdminInquiriesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STATUS_OPTIONS: readonly InquiryStatus[] = ['new', 'reviewed', 'archived'];

export function AdminInquiriesModal({ isOpen, onClose }: AdminInquiriesModalProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [partnerKeyInput, setPartnerKeyInput] = useState('');
  const [partnerKey, setPartnerKey] = useState<string | null>(null);
  const [inquiries, setInquiries] = useState<SavedInquiryItem[]>([]);
  const [filter, setFilter] = useState<'all' | InquiryRole>('all');
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState(false);

  const isAuthenticated = isFirebaseConfigured ? Boolean(user) : Boolean(partnerKey);

  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const authorizedRequest = useCallback(
    async (input: string, init: RequestInit = {}, explicitPartnerKey?: string): Promise<Response> => {
      if (isFirebaseConfigured) {
        return authFetch(input, init);
      }

      const activeKey = explicitPartnerKey ?? partnerKey;
      if (!activeKey) {
        throw new Error('Partner access key required.');
      }

      const headers = new Headers(init.headers);
      headers.set('X-Partner-Key', activeKey);
      if (typeof init.body === 'string' && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(input, { ...init, headers });
    },
    [partnerKey]
  );

  const fetchInquiries = useCallback(
    async (explicitPartnerKey?: string): Promise<boolean> => {
      if (isFirebaseConfigured && !auth?.currentUser) {
        return false;
      }
      if (!isFirebaseConfigured && !(explicitPartnerKey ?? partnerKey)) {
        return false;
      }

      setLoading(true);
      setError(null);
      setForbidden(false);
      try {
        const response = await authorizedRequest('/api/inquiries', {}, explicitPartnerKey);
        const payload = (await response.json().catch(() => null)) as {
          inquiries?: SavedInquiryItem[];
          error?: string;
        } | null;

        if (response.status === 403 && isFirebaseConfigured) {
          setForbidden(true);
          setInquiries([]);
          return false;
        }

        if (!response.ok) {
          setError(payload?.error ?? 'Unable to load inquiries right now.');
          return false;
        }

        setInquiries(payload?.inquiries ?? []);
        return true;
      } catch {
        setError('Unable to reach the representation desk right now.');
        return false;
      } finally {
        setLoading(false);
      }
    },
    [authorizedRequest, partnerKey]
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      if (isOpen && partnerKey) {
        void fetchInquiries();
      }
      return;
    }

    if (isOpen && user) {
      void fetchInquiries();
    } else if (!user) {
      setInquiries([]);
      setForbidden(false);
      setError(null);
    }
  }, [isOpen, user, partnerKey, fetchInquiries]);

  const handleSignIn = async () => {
    setError(null);
    try {
      await signInWithGoogle();
    } catch {
      setError('Sign-in was cancelled or could not be completed.');
    }
  };

  const handlePartnerKeySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = partnerKeyInput.trim();
    if (!trimmed) {
      setError('Enter your partner access key to continue.');
      return;
    }

    const ok = await fetchInquiries(trimmed);
    if (ok) {
      setPartnerKey(trimmed);
      setPartnerKeyInput('');
    }
  };

  const handleSignOut = async () => {
    if (isFirebaseConfigured) {
      await logOut();
    }
    setPartnerKey(null);
    setPartnerKeyInput('');
    setInquiries([]);
    setForbidden(false);
    setError(null);
  };

  const handleStatusChange = async (id: number, status: InquiryStatus) => {
    setUpdatingId(id);
    setError(null);
    try {
      const response = await authorizedRequest(`/api/inquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(payload?.error ?? 'Unable to update inquiry status.');
        return;
      }

      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
    } catch {
      setError('Unable to update inquiry status right now.');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredInquiries =
    filter === 'all' ? inquiries : inquiries.filter((item) => item.role === filter);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="partner-desk-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[780px] bg-[#111111] border border-[#2A2A2A] text-white shadow-[0_30px_90px_rgba(0,0,0,0.9)] max-h-[88vh] flex flex-col overflow-hidden"
          >
            <div className="h-1 w-full bg-[#C81E25] shrink-0" aria-hidden="true" />

            <div className="p-6 sm:p-8 border-b border-[#2A2A2A] flex items-start justify-between gap-4 shrink-0">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C81E25]">
                  OMNIHYPE PARTNER DESK
                </p>
                <h2
                  id="partner-desk-title"
                  className="mt-2 font-display uppercase text-[30px] sm:text-[36px] leading-[0.95] tracking-[-0.01em] text-white"
                >
                  INCOMING INQUIRIES.
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/65 hover:text-white transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close partner desk"
                  className="inline-flex items-center justify-center w-10 h-10 -mr-2 text-white/60 hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C81E25]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto overscroll-contain flex-1">
              {!authReady ? (
                <div className="py-12 flex items-center justify-center text-white/60 gap-2 text-[14px]">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading partner access...</span>
                </div>
              ) : !isAuthenticated ? (
                isFirebaseConfigured ? (
                  <div className="py-8 space-y-6">
                    <p className="text-[15px] leading-relaxed text-white/75 max-w-[46ch]">
                      Sign in with your authorized Omnihype Media partner account to review incoming
                      creator applications and brand briefs.
                    </p>
                    {error && (
                      <p role="alert" className="text-[13px] text-[#FF8A8E]">
                        {error}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleSignIn()}
                      className="rounded-full border border-white bg-white px-7 py-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-black hover:bg-[#C81E25] hover:border-[#C81E25] hover:text-white transition-colors duration-200 cursor-pointer"
                    >
                      Sign In with Google
                    </button>
                  </div>
                ) : (
                  <form onSubmit={(e) => void handlePartnerKeySubmit(e)} className="py-4 space-y-5 max-w-[440px]">
                    <p className="text-[15px] leading-relaxed text-white/75">
                      Enter your Omnihype Media partner access key to view incoming creator
                      applications and brand briefs.
                    </p>

                    {error && (
                      <div
                        role="alert"
                        className="border border-[#C81E25]/60 bg-[#C81E25]/12 px-4 py-3 text-[13px] text-[#FF8A8E]"
                      >
                        {error}
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="partner-access-key"
                        className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75"
                      >
                        Partner Access Key
                      </label>
                      <input
                        id="partner-access-key"
                        type="password"
                        autoComplete="current-password"
                        disabled={loading}
                        value={partnerKeyInput}
                        onChange={(e) => {
                          setPartnerKeyInput(e.target.value);
                          setError(null);
                        }}
                        placeholder="Enter access key"
                        className="mt-2 w-full bg-[#181818] border border-[#2A2A2A] px-4 py-3 text-[14px] text-white placeholder:text-white/35 focus:border-white focus:outline-none transition-colors disabled:opacity-60"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-white bg-white px-7 py-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-black hover:bg-[#C81E25] hover:border-[#C81E25] hover:text-white transition-colors duration-200 cursor-pointer disabled:opacity-60"
                    >
                      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>{loading ? 'Unlocking...' : 'Unlock Partner Desk'}</span>
                    </button>
                  </form>
                )
              ) : forbidden && user ? (
                <div className="py-8 space-y-4">
                  <p className="text-[15px] text-white/85">
                    Signed in as <span className="font-semibold text-white">{user.email}</span>.
                  </p>
                  <p className="text-[14px] text-white/60">
                    This inbox is restricted to authorized Omnihype Media representation partners.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="inline-flex border border-[#2A2A2A] bg-[#181818] p-1">
                      {(
                        [
                          { id: 'all', label: `All (${inquiries.length})` },
                          {
                            id: 'creator',
                            label: `Creators (${inquiries.filter((i) => i.role === 'creator').length})`,
                          },
                          {
                            id: 'brand',
                            label: `Brands (${inquiries.filter((i) => i.role === 'brand').length})`,
                          },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setFilter(tab.id)}
                          className={`px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                            filter === tab.id
                              ? 'bg-white text-black'
                              : 'text-white/65 hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => void fetchInquiries()}
                      disabled={loading}
                      className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/70 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="border border-[#C81E25]/60 bg-[#C81E25]/12 px-4 py-3 text-[13px] text-[#FF8A8E]"
                    >
                      {error}
                    </div>
                  )}

                  {loading && inquiries.length === 0 ? (
                    <div className="py-12 flex items-center justify-center text-white/60 gap-2 text-[14px]">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Loading inquiries...</span>
                    </div>
                  ) : filteredInquiries.length === 0 ? (
                    <div className="py-12 text-center border border-[#2A2A2A] bg-[#161616]">
                      <p className="text-[14px] text-white/65">No inquiries recorded yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredInquiries.map((item) => (
                        <article
                          key={item.id}
                          className="border border-[#2A2A2A] bg-[#161616] p-5 space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.14em]">
                                <span className="text-[#C81E25]">{item.reference}</span>
                                <span className="text-white/35">|</span>
                                <span className="text-white/70">
                                  {item.role === 'creator' ? 'Creator / Influencer' : 'Brand'}
                                </span>
                              </div>
                              <h3 className="mt-1.5 text-[16px] font-semibold text-white">
                                {item.fullName}{' '}
                                <span className="font-normal text-white/60">
                                  — {item.handleOrCompany}
                                </span>
                              </h3>
                              <a
                                href={`mailto:${item.email}`}
                                className="text-[13px] text-white/70 hover:text-[#C81E25] transition-colors"
                              >
                                {item.email}
                              </a>
                            </div>

                            <div className="flex items-center gap-1.5">
                              {STATUS_OPTIONS.map((statusOption) => (
                                <button
                                  key={statusOption}
                                  type="button"
                                  disabled={updatingId === item.id}
                                  onClick={() => void handleStatusChange(item.id, statusOption)}
                                  className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] border transition-colors cursor-pointer disabled:opacity-50 ${
                                    item.status === statusOption
                                      ? 'border-white bg-white text-black'
                                      : 'border-[#2A2A2A] text-white/60 hover:text-white hover:border-white/40'
                                  }`}
                                >
                                  {statusOption}
                                </button>
                              ))}
                            </div>
                          </div>

                          <p className="text-[14px] leading-relaxed text-white/80 whitespace-pre-wrap">
                            {item.message}
                          </p>

                          <p className="text-[11px] text-white/40">
                            Received {new Date(item.createdAt).toLocaleString()}
                          </p>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

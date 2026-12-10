import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, X } from 'lucide-react';
import {
  hasValidationErrors,
  validateInquiryForm,
  type InquiryFormValues,
  type InquiryRole,
  type InquiryValidationErrors,
} from '../utils/editorialLogic';

interface InquiryModalProps {
  isOpen: boolean;
  initialRole: InquiryRole;
  onClose: () => void;
}

const INITIAL_FORM_VALUES: InquiryFormValues = {
  role: 'creator',
  fullName: '',
  email: '',
  handleOrCompany: '',
  message: '',
};

export function InquiryModal({ isOpen, initialRole, onClose }: InquiryModalProps) {
  const [values, setValues] = useState<InquiryFormValues>({
    ...INITIAL_FORM_VALUES,
    role: initialRole,
  });
  const [errors, setErrors] = useState<InquiryValidationErrors>({});
  const [submittedRecord, setSubmittedRecord] = useState<InquiryFormValues | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setValues((prev) => ({ ...prev, role: initialRole }));
      setErrors((prev) => ({ ...prev, handleOrCompany: undefined }));
    }
  }, [isOpen, initialRole]);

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

    const timer = window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 60);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(timer);
    };
  }, [isOpen, onClose]);

  const handleRoleChange = (role: InquiryRole) => {
    setValues((prev) => ({ ...prev, role }));
    setErrors((prev) => ({ ...prev, handleOrCompany: undefined }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateInquiryForm(values);
    setErrors(validationErrors);
    if (hasValidationErrors(validationErrors)) {
      return;
    }
    setSubmittedRecord({ ...values });
  };

  const handleResetAndClose = () => {
    setSubmittedRecord(null);
    setValues({ ...INITIAL_FORM_VALUES, role: initialRole });
    setErrors({});
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inquiry-modal-title"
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
            className="relative z-10 w-full max-w-[560px] bg-[#111111] border border-[#2A2A2A] text-white shadow-[0_30px_90px_rgba(0,0,0,0.9)] max-h-[90vh] overflow-y-auto overscroll-contain"
          >
            <div className="h-1 w-full bg-[#C81E25]" aria-hidden="true" />

            <div className="p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C81E25]">
                    JOIN OMNIHYPE MEDIA
                  </p>
                  <h2
                    id="inquiry-modal-title"
                    className="mt-2 font-display uppercase text-[32px] sm:text-[38px] leading-[0.95] tracking-[-0.01em] text-white"
                  >
                    {submittedRecord ? 'INQUIRY RECEIVED.' : 'START THE CONVERSATION.'}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close inquiry dialog"
                  className="inline-flex items-center justify-center w-10 h-10 -mr-2 -mt-1 text-white/60 hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C81E25]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {submittedRecord ? (
                <div className="mt-8 space-y-6" data-testid="inquiry-confirmation">
                  <div className="flex items-center gap-3 text-white">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#C81E25] text-white shrink-0">
                      <Check className="w-4 h-4" />
                    </span>
                    <p className="text-[15px] leading-relaxed text-white/90">
                      Thank you, <span className="font-semibold text-white">{submittedRecord.fullName}</span>. Our representation desk has logged your{' '}
                      {submittedRecord.role === 'creator' ? 'creator / influencer application' : 'brand brief'} for{' '}
                      <span className="font-semibold text-white">{submittedRecord.handleOrCompany}</span>.
                    </p>
                  </div>

                  <p className="text-[13.5px] leading-relaxed text-white/65">
                    A senior partner will follow up at{' '}
                    <span className="text-white/90">{submittedRecord.email}</span> within two business days.
                  </p>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleResetAndClose}
                      className="rounded-full border border-white px-7 py-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-white hover:bg-white hover:text-black transition-colors duration-200 cursor-pointer"
                    >
                      Return to Site
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                  <div
                    role="tablist"
                    aria-label="Join us category"
                    className="grid grid-cols-2 border border-[#2A2A2A] bg-[#181818] p-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={values.role === 'creator'}
                      onClick={() => handleRoleChange('creator')}
                      className={`py-2.5 px-2 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                        values.role === 'creator'
                          ? 'bg-white text-black'
                          : 'text-white/70 hover:text-white'
                      }`}
                    >
                      As Creator / Influencer
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={values.role === 'brand'}
                      onClick={() => handleRoleChange('brand')}
                      className={`py-2.5 px-2 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                        values.role === 'brand'
                          ? 'bg-white text-black'
                          : 'text-white/70 hover:text-white'
                      }`}
                    >
                      As Brand
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-name"
                      className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75"
                    >
                      Full Name
                    </label>
                    <input
                      ref={nameInputRef}
                      id="inquiry-name"
                      name="fullName"
                      type="text"
                      value={values.fullName}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, fullName: e.target.value }));
                        setErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                      placeholder="Jordan Mercer"
                      aria-invalid={Boolean(errors.fullName)}
                      className="mt-2 w-full bg-[#181818] border border-[#2A2A2A] px-4 py-3 text-[14px] text-white placeholder:text-white/35 focus:border-white focus:outline-none transition-colors"
                    />
                    {errors.fullName && (
                      <p role="alert" className="mt-1.5 text-[12px] text-[#FF6B70]">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-email"
                      className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75"
                    >
                      Email Address
                    </label>
                    <input
                      id="inquiry-email"
                      name="email"
                      type="email"
                      value={values.email}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, email: e.target.value }));
                        setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="jordan@studio.com"
                      aria-invalid={Boolean(errors.email)}
                      className="mt-2 w-full bg-[#181818] border border-[#2A2A2A] px-4 py-3 text-[14px] text-white placeholder:text-white/35 focus:border-white focus:outline-none transition-colors"
                    />
                    {errors.email && (
                      <p role="alert" className="mt-1.5 text-[12px] text-[#FF6B70]">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-handle"
                      className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75"
                    >
                      {values.role === 'creator'
                        ? 'Primary Handle or Channel'
                        : 'Brand or Agency Name'}
                    </label>
                    <input
                      id="inquiry-handle"
                      name="handleOrCompany"
                      type="text"
                      value={values.handleOrCompany}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, handleOrCompany: e.target.value }));
                        setErrors((prev) => ({ ...prev, handleOrCompany: undefined }));
                      }}
                      placeholder={
                        values.role === 'creator' ? '@handle or youtube.com/@channel' : 'Maison Valeur'
                      }
                      aria-invalid={Boolean(errors.handleOrCompany)}
                      className="mt-2 w-full bg-[#181818] border border-[#2A2A2A] px-4 py-3 text-[14px] text-white placeholder:text-white/35 focus:border-white focus:outline-none transition-colors"
                    />
                    {errors.handleOrCompany && (
                      <p role="alert" className="mt-1.5 text-[12px] text-[#FF6B70]">
                        {errors.handleOrCompany}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-message"
                      className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75"
                    >
                      {values.role === 'creator'
                        ? 'Career Goals & Audience Overview'
                        : 'Campaign Scope & Timeline'}
                    </label>
                    <textarea
                      id="inquiry-message"
                      name="message"
                      rows={3}
                      value={values.message}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, message: e.target.value }));
                        setErrors((prev) => ({ ...prev, message: undefined }));
                      }}
                      placeholder={
                        values.role === 'creator'
                          ? 'Tell us about your primary platforms, audience, and next chapter.'
                          : 'Share target markets, launch window, and desired talent profile.'
                      }
                      aria-invalid={Boolean(errors.message)}
                      className="mt-2 w-full bg-[#181818] border border-[#2A2A2A] px-4 py-3 text-[14px] text-white placeholder:text-white/35 focus:border-white focus:outline-none transition-colors resize-none"
                    />
                    {errors.message && (
                      <p role="alert" className="mt-1.5 text-[12px] text-[#FF6B70]">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-4">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-white/65 hover:text-white transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-full border border-white bg-white px-7 py-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-black hover:bg-[#C81E25] hover:border-[#C81E25] hover:text-white transition-colors duration-200 cursor-pointer"
                    >
                      Submit Inquiry
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export interface PolaroidSlide {
  id: string;
  src: string;
  alt: string;
  caption: string;
  location?: string;
  role?: InquiryRole;
  frameBgClass?: string;
  imageClassName?: string;
}

export interface PolaroidPair {
  primary: PolaroidSlide;
  secondary: PolaroidSlide;
}

export type InquiryRole = 'creator' | 'brand';

export interface InquiryFormValues {
  role: InquiryRole;
  fullName: string;
  email: string;
  handleOrCompany: string;
  message: string;
}

export interface InquiryValidationErrors {
  fullName?: string;
  email?: string;
  handleOrCompany?: string;
  message?: string;
}

/**
 * Advances the Polaroid gallery index cleanly with wrap-around.
 */
export function getNextCycleIndex(currentIndex: number, totalSlides: number): number {
  if (totalSlides <= 0) {
    return 0;
  }
  const normalized = ((currentIndex % totalSlides) + totalSlides) % totalSlides;
  return (normalized + 1) % totalSlides;
}

/**
 * Returns two distinct slides for the overlapping Polaroid pair so the
 * back and front frames never display the exact same photograph simultaneously.
 */
export function getActivePolaroidPair(
  slides: readonly PolaroidSlide[],
  cycleIndex: number
): PolaroidPair | null {
  if (slides.length === 0) {
    return null;
  }

  const normalized = ((cycleIndex % slides.length) + slides.length) % slides.length;
  const primary = slides[normalized];
  const secondaryOffset = slides.length > 1 ? Math.max(1, Math.floor(slides.length / 2)) : 0;
  const secondary = slides[(normalized + secondaryOffset) % slides.length];

  return { primary, secondary };
}

/**
 * Maps a paragraph's normalized viewport scroll progress [0..1]
 * (0 = entering bottom, 0.5 = centered in viewport, 1 = exiting top)
 * to a smooth illumination factor between minOpacity (#525252 visual weight) and 1.0 (#FFFFFF).
 */
export function calculateParagraphIllumination(
  progress: number,
  minOpacity = 0.28,
  maxOpacity = 1
): number {
  const clamped = Math.max(0, Math.min(1, progress));
  const distanceFromCenter = Math.abs(clamped - 0.5) * 2; // 0 at center, 1 at edges
  // Distinct center spotlight that drops smoothly toward muted #525252 outside the active reading band
  const focus = Math.max(0, Math.pow(1 - distanceFromCenter, 1.45));
  const result = minOpacity + (maxOpacity - minOpacity) * focus;
  return Number(result.toFixed(4));
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Validates the Omnihype Media inquiry form without silently substituting defaults.
 */
export function validateInquiryForm(values: InquiryFormValues): InquiryValidationErrors {
  const errors: InquiryValidationErrors = {};

  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  if (!values.email.trim()) {
    errors.email = 'Please enter an email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.handleOrCompany.trim()) {
    errors.handleOrCompany =
      values.role === 'creator'
        ? 'Please share your primary social handle or channel URL.'
        : 'Please enter your brand or agency name.';
  }

  if (!values.message.trim() || values.message.trim().length < 15) {
    errors.message = 'Please include a short brief (at least 15 characters).';
  }

  return errors;
}

export function hasValidationErrors(errors: InquiryValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

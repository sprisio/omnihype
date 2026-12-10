export interface LetterMagnifyState {
  scale: number;
  y: number;
  color: string;
}

const DEFAULT_COLOR = '#0D1117';
const ACTIVE_CRIMSON = '#C81E25';

/**
 * Computes per-letter magnifying scale, lift, and crimson highlight based on cursor hover index.
 * The hovered letter magnifies and turns crimson; immediate neighbors receive a subtle magnetic lift.
 */
export function getLetterMagnifyState(
  letterIndex: number,
  hoveredIndex: number | null,
  reducedMotion = false
): LetterMagnifyState {
  const baseColor = letterIndex === 0 ? ACTIVE_CRIMSON : DEFAULT_COLOR;

  if (hoveredIndex === null) {
    return { scale: 1, y: 0, color: baseColor };
  }

  const distance = Math.abs(letterIndex - hoveredIndex);

  if (distance === 0) {
    return {
      scale: reducedMotion ? 1 : 1.32,
      y: reducedMotion ? 0 : -2,
      color: ACTIVE_CRIMSON,
    };
  }

  if (distance === 1) {
    return {
      scale: reducedMotion ? 1 : 1.1,
      y: reducedMotion ? 0 : -0.5,
      color: baseColor,
    };
  }

  return { scale: 1, y: 0, color: baseColor };
}

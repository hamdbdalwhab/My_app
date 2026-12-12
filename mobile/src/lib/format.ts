/**
 * Wrap numbers that sit inside Arabic sentences with invisible LTR marks so
 * percentages keep their "12%" reading order instead of flipping to "%12".
 */
export function ltrNumber(value: string | number) {
  return `\u200E${value}\u200E`;
}

export function formatPercent(value: number) {
  return ltrNumber(`${value}%`);
}

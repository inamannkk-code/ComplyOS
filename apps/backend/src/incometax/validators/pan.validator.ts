/**
 * Validates the structure and length of the Indian PAN number.
 * Returns true if valid, false otherwise.
 */
export function isValidPan(pan: string): boolean {
  const normalized = pan.trim().toUpperCase();
  const regex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  return regex.test(normalized);
}

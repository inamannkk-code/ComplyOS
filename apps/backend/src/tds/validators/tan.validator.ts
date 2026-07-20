/**
 * Validates the structure and length of the Indian TAN number.
 * Returns true if valid, false otherwise.
 */
export function isValidTan(tan: string): boolean {
  const normalized = tan.trim().toUpperCase();
  const regex = /^[A-Z]{4}[0-9]{5}[A-Z]{1}$/;
  return regex.test(normalized);
}

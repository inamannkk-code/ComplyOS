/**
 * Validates the structure and length of the Indian GSTIN number.
 * Returns true if valid, false otherwise.
 */
export function isValidGstin(gstin: string): boolean {
  const normalized = gstin.trim().toUpperCase();
  const regex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return regex.test(normalized);
}

/**
 * Validates the structure and length of the Indian CIN number.
 * Returns true if valid, false otherwise.
 */
export function isValidCin(cin: string): boolean {
  const normalized = cin.trim().toUpperCase();
  const regex = /^[UL]{1}[0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/;
  return regex.test(normalized);
}

/**
 * Validates the structure and length of the Director Identification Number (DIN).
 * Returns true if valid, false otherwise.
 */
export function isValidDin(din: string): boolean {
  const normalized = din.trim();
  const regex = /^[0-9]{8}$/;
  return regex.test(normalized);
}

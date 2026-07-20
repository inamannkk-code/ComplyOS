/**
 * Validates whether the given string is a correctly formatted email address.
 */
export function isValidEmail(email: string): boolean {
  if (!email) return false;
  const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return regex.test(email);
}

/**
 * Validates international E.164 phone formats (e.g. +919876543210).
 */
export function isValidMobile(phone: string): boolean {
  if (!phone) return false;
  const regex = /^\+[1-9]\d{1,14}$/;
  return regex.test(phone);
}

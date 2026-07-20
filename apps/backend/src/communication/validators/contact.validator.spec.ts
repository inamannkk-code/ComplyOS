import { isValidEmail, isValidMobile } from './contact.validator';

describe('ContactValidator', () => {
  it('should return true for valid email formats', () => {
    expect(isValidEmail('ca@complyos.com')).toBe(true);
    expect(isValidEmail('partner.office@complyos.in')).toBe(true);
  });

  it('should return false for invalid email formats', () => {
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('plainaddress')).toBe(false);
    expect(isValidEmail('@missingusername.com')).toBe(false);
  });

  it('should return true for valid international mobile formats', () => {
    expect(isValidMobile('+919876543210')).toBe(true);
    expect(isValidMobile('+12025550143')).toBe(true);
  });

  it('should return false for invalid mobile formats', () => {
    expect(isValidMobile('')).toBe(false);
    expect(isValidMobile('9876543210')).toBe(false);
    expect(isValidMobile('+012345')).toBe(false);
  });
});

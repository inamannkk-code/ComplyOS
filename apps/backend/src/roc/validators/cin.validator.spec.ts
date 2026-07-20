import { isValidCin, isValidDin } from './cin.validator';

describe('CinValidator', () => {
  it('should return true for valid Indian CIN numbers', () => {
    expect(isValidCin('L01234MH2012PLC123456')).toBe(true);
    expect(isValidCin(' u01234mh2012plc123456 ')).toBe(true);
  });

  it('should return false for invalid formats or lengths', () => {
    expect(isValidCin('')).toBe(false);
    expect(isValidCin('L01234MH2012PLC12345')).toBe(false);
    expect(isValidCin('123456789012345678901')).toBe(false);
  });

  it('should return true for valid Director DIN numbers', () => {
    expect(isValidDin('12345678')).toBe(true);
    expect(isValidDin(' 12345678 ')).toBe(true);
  });

  it('should return false for invalid Director DIN numbers', () => {
    expect(isValidDin('')).toBe(false);
    expect(isValidDin('1234567')).toBe(false);
    expect(isValidDin('123456789')).toBe(false);
    expect(isValidDin('ABCDEFGH')).toBe(false);
  });
});

import { isValidTan } from './tan.validator';

describe('TanValidator', () => {
  it('should return true for valid Indian TAN numbers', () => {
    expect(isValidTan('ABCD12345E')).toBe(true);
    expect(isValidTan(' abcd12345e ')).toBe(true);
  });

  it('should return false for invalid formats or lengths', () => {
    expect(isValidTan('')).toBe(false);
    expect(isValidTan('ABCD12345')).toBe(false);
    expect(isValidTan('ABCD12345EF')).toBe(false);
    expect(isValidTan('1234567890')).toBe(false);
  });
});

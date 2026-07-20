import { isValidPan } from './pan.validator';

describe('PanValidator', () => {
  it('should return true for valid Indian PAN numbers', () => {
    expect(isValidPan('ABCDE1234F')).toBe(true);
    expect(isValidPan(' abcde1234f ')).toBe(true);
  });

  it('should return false for invalid formats or lengths', () => {
    expect(isValidPan('')).toBe(false);
    expect(isValidPan('ABCDE1234')).toBe(false);
    expect(isValidPan('ABCDE1234FG')).toBe(false);
    expect(isValidPan('1234567890')).toBe(false);
  });
});

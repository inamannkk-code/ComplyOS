import { isValidGstin } from './gstin.validator';

describe('GstinValidator', () => {
  it('should return true for valid Indian GSTIN numbers', () => {
    expect(isValidGstin('27AAAAA1111A1Z1')).toBe(true);
    expect(isValidGstin(' 27AAAAA1111A1Z1 ')).toBe(true);
    expect(isValidGstin('27aaaaa1111a1z1')).toBe(true);
  });

  it('should return false for invalid formats or lengths', () => {
    expect(isValidGstin('')).toBe(false);
    expect(isValidGstin('ABC')).toBe(false);
    expect(isValidGstin('27AAAAA1111A1Z')).toBe(false);
    expect(isValidGstin('27AAAAA1111A1Z11')).toBe(false);
    expect(isValidGstin('123456789012345')).toBe(false);
  });
});

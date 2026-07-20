import {
  IsPanConstraint,
  IsGstinConstraint,
  IsCinConstraint,
  IsTanConstraint,
} from './tax-id.validator';

describe('TaxIdValidators', () => {
  describe('IsPanConstraint', () => {
    const validator = new IsPanConstraint();

    it('should validate standard PAN codes correctly', () => {
      expect(validator.validate('ABCDE1234F')).toBe(true);
      expect(validator.validate('abcde1234f')).toBe(false);
      expect(validator.validate(12345)).toBe(false);
    });

    it('should return correct default error message', () => {
      expect(validator.defaultMessage()).toContain('Invalid PAN format');
    });
  });

  describe('IsGstinConstraint', () => {
    const validator = new IsGstinConstraint();

    it('should validate standard GSTIN codes correctly', () => {
      expect(validator.validate('22AAAAA0000A1Z5')).toBe(true);
      expect(validator.validate('invalidgstin')).toBe(false);
    });

    it('should return correct default error message', () => {
      expect(validator.defaultMessage()).toContain('Invalid GSTIN format');
    });
  });

  describe('IsCinConstraint', () => {
    const validator = new IsCinConstraint();

    it('should validate corporate CIN codes correctly', () => {
      expect(validator.validate('L01234MH2012PLC123456')).toBe(true);
      expect(validator.validate('invalidcin')).toBe(false);
    });

    it('should return correct default error message', () => {
      expect(validator.defaultMessage()).toContain('Invalid CIN format');
    });
  });

  describe('IsTanConstraint', () => {
    const validator = new IsTanConstraint();

    it('should validate TAN codes correctly', () => {
      expect(validator.validate('ABCD12345E')).toBe(true);
      expect(validator.validate('invalidtan')).toBe(false);
    });

    it('should return correct default error message', () => {
      expect(validator.defaultMessage()).toContain('Invalid TAN format');
    });
  });
});

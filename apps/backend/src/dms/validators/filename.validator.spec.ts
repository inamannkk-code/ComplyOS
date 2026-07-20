import { isValidFilename } from './filename.validator';

describe('FilenameValidator', () => {
  it('should return true for valid safe filenames', () => {
    expect(isValidFilename('report.pdf')).toBe(true);
    expect(isValidFilename('tax_computation_2026.xlsx')).toBe(true);
  });

  it('should return false for traversal attempts or forbidden symbols', () => {
    expect(isValidFilename('')).toBe(false);
    expect(isValidFilename('.')).toBe(false);
    expect(isValidFilename('..')).toBe(false);
    expect(isValidFilename('report/pdf')).toBe(false);
    expect(isValidFilename('report\\pdf')).toBe(false);
    expect(isValidFilename('report<pdf')).toBe(false);
    expect(isValidFilename('a'.repeat(256))).toBe(false);
  });
});

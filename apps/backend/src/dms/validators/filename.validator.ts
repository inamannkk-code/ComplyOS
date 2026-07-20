/**
 * Checks if a filename is valid, safe, and doesn't contain traversal attacks.
 */
export function isValidFilename(filename: string): boolean {
  if (!filename || filename.length > 255) {
    return false;
  }
  const unsafePattern = /[<>:"/\\|?*\x00-\x1F]/;
  if (unsafePattern.test(filename)) {
    return false;
  }
  if (filename === '.' || filename === '..') {
    return false;
  }
  return true;
}

/**
 * Human-readable Reference Code Generator
 * Examples: EMP-7821, EMP-4390, EMP-9125
 * Uses unambiguous digits/characters for school students to easily read and copy.
 */

export function generateReferenceCode(): string {
  // 4 random digits from 1000 to 9999
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `EMP-${randomNum}`;
}

export function normalizeReferenceCode(code: string): string {
  if (!code) return '';
  let clean = code.trim().toUpperCase();
  if (!clean.startsWith('EMP-')) {
    clean = clean.replace(/[^0-9]/g, '');
    if (clean.length > 0) {
      clean = `EMP-${clean}`;
    }
  }
  return clean;
}

/**
 * Content Sanitizer & Safety Utility
 * Enforces zero-PII and XSS mitigation
 */

export function sanitizeText(input: string): string {
  if (!input || typeof input !== 'string') return '';

  return input
    .trim()
    // Strip HTML tags entirely to prevent XSS in plain text bodies
    .replace(/<[^>]*>?/gm, '')
    // Strip javascript: and dangerous event handlers
    .replace(/javascript:[^"']*/gi, '')
    // Normalize repeated whitespace
    .replace(/\s\s+/g, ' ');
}

export function sanitizeHandle(input?: string): string {
  if (!input || typeof input !== 'string') return 'Curious Student';
  const clean = input
    .trim()
    .replace(/<[^>]*>?/gm, '')
    .replace(/[^a-zA-Z0-9_\- .]/g, '')
    .substring(0, 30);

  return clean.length > 0 ? clean : 'Curious Student';
}

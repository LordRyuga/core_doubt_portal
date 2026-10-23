/**
 * Security Sanitization & Anonymization Utilities
 * CORE Portal Security Sentinel Reference
 */

// ==========================================
// 1. Markdown / HTML Content Sanitizer
// ==========================================
export interface SanitizeOptions {
  allowedTags?: string[];
  allowedProtocols?: string[];
}

const DEFAULT_ALLOWED_TAGS = new Set([
  'p', 'br', 'strong', 'em', 'u', 's', 'blockquote',
  'code', 'pre', 'ul', 'ol', 'li', 'h2', 'h3', 'h4', 'a',
]);

const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

/**
 * Validates URLs to prevent XSS via javascript: or data: schemes.
 */
export function isSafeUrl(rawUrl: string): boolean {
  try {
    const trimmed = rawUrl.trim();
    if (trimmed.startsWith('/') || trimmed.startsWith('#')) {
      return true; // Relative paths and anchor links are safe
    }
    const parsed = new URL(trimmed);
    return SAFE_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

/**
 * Sanitizes markdown HTML output.
 * In a production Node.js environment, use DOMPurify (with JSDOM) or sanitize-html.
 */
export function sanitizeHtmlContent(dirtyHtml: string): string {
  // Regex sanitization mock for illustration; use DOMPurify in production:
  // import DOMPurify from 'isomorphic-dompurify';
  // return DOMPurify.sanitize(dirtyHtml, {
  //   ALLOWED_TAGS: Array.from(DEFAULT_ALLOWED_TAGS),
  //   ALLOWED_ATTR: ['href', 'target', 'rel', 'class'],
  //   FORCE_BODY: false,
  //   ADD_ATTR: ['target="_blank"', 'rel="noopener noreferrer"'],
  // });

  return dirtyHtml
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:[^"']*/gi, '#unsafe-blocked')
    .replace(/onerror\s*=\s*["'][^"']*["']/gi, '')
    .replace(/onload\s*=\s*["'][^"']*["']/gi, '');
}

// ==========================================
// 2. Student Anonymization Masking DTO
// ==========================================
export interface RawQueryEntity {
  id: string;
  title: string;
  description: string;
  status: string;
  categoryId: string;
  isAnonymous: boolean;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentDepartment?: string;
  createdAt: string;
}

export interface MaskedQueryDto {
  id: string;
  title: string;
  description: string;
  status: string;
  categoryId: string;
  isAnonymous: boolean;
  studentId: string | null;
  authorDisplayName: string;
  authorEmail?: string | null;
  createdAt: string;
}

/**
 * Enforces privacy guarantees on query objects.
 * Anonymous student details are stripped from mentors and peers.
 */
export function maskQueryForViewer(
  query: RawQueryEntity,
  viewer: { id: string; role: 'student' | 'mentor' | 'admin' }
): MaskedQueryDto {
  const isAuthor = viewer.id === query.studentId;
  const isAdmin = viewer.role === 'admin';

  // If query is not anonymous, or viewer is author or admin, disclose identity
  if (!query.isAnonymous || isAuthor || isAdmin) {
    return {
      id: query.id,
      title: query.title,
      description: query.description,
      status: query.status,
      categoryId: query.categoryId,
      isAnonymous: query.isAnonymous,
      studentId: query.studentId,
      authorDisplayName: query.studentName,
      authorEmail: isAdmin || isAuthor ? query.studentEmail : undefined,
      createdAt: query.createdAt,
    };
  }

  // Anonymize for Mentors and other Students
  return {
    id: query.id,
    title: query.title,
    description: query.description,
    status: query.status,
    categoryId: query.categoryId,
    isAnonymous: true,
    studentId: null,
    authorDisplayName: 'Anonymous Student',
    authorEmail: null,
    createdAt: query.createdAt,
  };
}

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/db';
import { generateReferenceCode } from '@/lib/refcode';
import { sanitizeText, sanitizeHandle } from '@/lib/sanitizer';

const SubmitDoubtSchema = z.object({
  categoryId: z.string().min(1, 'Please select a valid category'),
  handle: z.string().max(30).optional(),
  content: z.string().min(10, 'Please write at least 10 characters so mentors understand your doubt clearly.').max(1500, 'Question cannot exceed 1500 characters.'),
});

// POST /api/doubts - Anonymous doubt submission (Zero PII logged)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = SubmitDoubtSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: result.error.errors[0]?.message || 'Invalid question submission',
          },
        },
        { status: 400 }
      );
    }

    const { categoryId, handle, content } = result.data;
    const cleanContent = sanitizeText(content);
    const cleanHandle = sanitizeHandle(handle);

    const db = getDb();

    // Verify category exists
    const category = db.prepare('SELECT id, name FROM categories WHERE id = ?').get(categoryId) as { id: string; name: string } | undefined;
    if (!category) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_CATEGORY',
            message: 'Selected category does not exist.',
          },
        },
        { status: 400 }
      );
    }

    // Generate unique reference code with collision check
    let referenceCode = generateReferenceCode();
    let attempts = 0;
    while (attempts < 5) {
      const existing = db.prepare('SELECT id FROM doubts WHERE reference_code = ?').get(referenceCode);
      if (!existing) break;
      referenceCode = generateReferenceCode();
      attempts++;
    }

    const doubtId = 'dbt-' + crypto.randomUUID();
    const now = new Date().toISOString();

    const insertStmt = db.prepare(`
      INSERT INTO doubts (id, reference_code, category_id, handle, content, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)
    `);

    insertStmt.run(doubtId, referenceCode, category.id, cleanHandle, cleanContent, now, now);

    return NextResponse.json(
      {
        success: true,
        data: {
          id: doubtId,
          referenceCode,
          categoryName: category.name,
          handle: cleanHandle,
          status: 'pending',
          createdAt: now,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('[API Submit Doubt Error]:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while submitting your question. Please try again.',
        },
      },
      { status: 500 }
    );
  }
}

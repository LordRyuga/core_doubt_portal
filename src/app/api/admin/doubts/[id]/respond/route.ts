import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromCookies } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { sanitizeText } from '@/lib/sanitizer';

const RespondSchema = z.object({
  content: z.string().min(5, 'Response must be at least 5 characters long.'),
  status: z.enum(['answered', 'clarification_needed']),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSessionFromCookies(req.headers.get('cookie'));
    if (!session || (session.role !== 'mentor' && session.role !== 'admin')) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Only authorized mentors and admins can post responses.',
          },
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const result = RespondSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: result.error.errors[0]?.message || 'Invalid response data',
          },
        },
        { status: 400 }
      );
    }

    const { content, status } = result.data;
    const cleanContent = sanitizeText(content);
    const doubtId = params.id;
    const db = getDb();

    // Verify doubt exists
    const doubt = db.prepare('SELECT id, reference_code FROM doubts WHERE id = ?').get(doubtId) as any;
    if (!doubt) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Doubt not found.',
          },
        },
        { status: 404 }
      );
    }

    const now = new Date().toISOString();

    const updateAndRespond = db.transaction(() => {
      // 1. Update doubt status
      db.prepare(`
        UPDATE doubts 
        SET status = ?, updated_at = ? 
        WHERE id = ?
      `).run(status, now, doubtId);

      // 2. Insert or replace response
      const existingResp = db.prepare('SELECT id FROM responses WHERE doubt_id = ?').get(doubtId) as any;
      if (existingResp) {
        db.prepare(`
          UPDATE responses 
          SET mentor_id = ?, content = ?, updated_at = ?
          WHERE id = ?
        `).run(session.userId, cleanContent, now, existingResp.id);
      } else {
        const responseId = 'resp-' + crypto.randomUUID();
        db.prepare(`
          INSERT INTO responses (id, doubt_id, mentor_id, content, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(responseId, doubtId, session.userId, cleanContent, now, now);
      }
    });

    updateAndRespond();

    return NextResponse.json({
      success: true,
      data: {
        doubtId,
        status,
        mentor: session.displayName,
        updatedAt: now,
      },
    });
  } catch (error: any) {
    console.error('[Respond Doubt API Error]:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'Failed to record mentor response.',
        },
      },
      { status: 500 }
    );
  }
}

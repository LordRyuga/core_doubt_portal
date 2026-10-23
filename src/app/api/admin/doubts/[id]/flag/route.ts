import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromCookies } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function PATCH(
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
            message: 'Only authorized mentors and admins can moderate content.',
          },
        },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const newStatus = body.status === 'pending' ? 'pending' : 'flagged';
    const doubtId = params.id;
    const db = getDb();

    const result = db.prepare(`
      UPDATE doubts 
      SET status = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(newStatus, doubtId);

    if (result.changes === 0) {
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

    return NextResponse.json({
      success: true,
      data: {
        id: doubtId,
        status: newStatus,
      },
    });
  } catch (error: any) {
    console.error('[Flag Doubt API Error]:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'Failed to update moderation state.',
        },
      },
      { status: 500 }
    );
  }
}

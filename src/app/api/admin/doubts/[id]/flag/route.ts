import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromCookies } from '@/lib/auth';
import { repository } from '@/lib/repository';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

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
    const nextStatus = body.status === 'pending' ? 'pending' : 'flagged';
    const doubtId = params.id;

    await repository.toggleFlagDoubt(doubtId, nextStatus);

    return NextResponse.json({
      success: true,
      data: {
        id: doubtId,
        status: nextStatus,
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

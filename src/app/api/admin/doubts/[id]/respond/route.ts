import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromCookies } from '@/lib/auth';
import { repository } from '@/lib/repository';
import { sanitizeText } from '@/lib/sanitizer';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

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

    await repository.respondToDoubt({
      doubtId,
      content: cleanContent,
      status,
      mentorId: session.userId,
    });

    return NextResponse.json({
      success: true,
      data: {
        doubtId,
        status,
        mentor: session.displayName,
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

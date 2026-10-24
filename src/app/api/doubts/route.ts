import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { repository } from '@/lib/repository';
import { generateReferenceCode } from '@/lib/refcode';
import { sanitizeText, sanitizeHandle } from '@/lib/sanitizer';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

const SubmitDoubtSchema = z.object({
  categoryId: z.string().min(1, 'Please select a valid category'),
  handle: z.string().max(30).optional(),
  content: z.string().min(10, 'Please write at least 10 characters so mentors understand your doubt clearly.').max(1500, 'Question cannot exceed 1500 characters.'),
});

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

    const referenceCode = generateReferenceCode();
    const doubtId = 'dbt-' + crypto.randomUUID();

    const createdDoubt = await repository.createDoubt({
      id: doubtId,
      referenceCode,
      categoryId,
      handle: cleanHandle,
      content: cleanContent,
    });

    return NextResponse.json(
      {
        success: true,
        data: createdDoubt,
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

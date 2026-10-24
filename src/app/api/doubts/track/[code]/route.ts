import { NextRequest, NextResponse } from 'next/server';
import { repository } from '@/lib/repository';
import { normalizeReferenceCode } from '@/lib/refcode';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

export async function GET(
  req: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const rawCode = params.code;
    const cleanCode = normalizeReferenceCode(rawCode);

    if (!cleanCode) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_CODE',
            message: 'Please provide a valid reference code in format EMP-XXXX.',
          },
        },
        { status: 400 }
      );
    }

    const row = await repository.getDoubtByReferenceCode(cleanCode);

    if (!row) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: `No doubt found matching reference code "${cleanCode}". Please double check your code or screenshot!`,
          },
        },
        { status: 404 }
      );
    }

    if (row.status === 'flagged') {
      return NextResponse.json({
        success: true,
        data: {
          reference_code: row.reference_code,
          category_name: row.category_name,
          handle: row.handle,
          content: row.content,
          status: 'flagged',
          status_display: 'Closed / Inappropriate',
          created_at: row.created_at,
          response: null,
          note: 'This submission was closed by our community moderation team in accordance with outreach guidelines.',
        },
      });
    }

    let statusDisplay = 'Under Review';
    if (row.status === 'answered') statusDisplay = 'Answered';
    if (row.status === 'clarification_needed') statusDisplay = 'Needs Clarification';

    return NextResponse.json(
      {
        success: true,
        data: {
          id: row.id,
          reference_code: row.reference_code,
          handle: row.handle,
          content: row.content,
          category_name: row.category_name,
          status: row.status,
          status_display: statusDisplay,
          created_at: row.created_at,
          updated_at: row.updated_at,
          response: row.response,
        },
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        },
      }
    );
  } catch (error: any) {
    console.error('[Track Doubt API Error]:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An error occurred while tracking this doubt.',
        },
      },
      { status: 500 }
    );
  }
}

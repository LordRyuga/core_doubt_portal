import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { normalizeReferenceCode } from '@/lib/refcode';

export const dynamic = 'force-dynamic';

// GET /api/doubts/track/[code] - Public status tracking by Reference Code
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

    const db = getDb();

    // Query doubt with joined category and response
    const query = `
      SELECT 
        d.id,
        d.reference_code,
        d.handle,
        d.content,
        d.status,
        d.created_at,
        d.updated_at,
        c.name AS category_name,
        r.content AS response_content,
        r.created_at AS response_created_at,
        u.display_name AS mentor_name
      FROM doubts d
      JOIN categories c ON d.category_id = c.id
      LEFT JOIN responses r ON d.id = r.doubt_id
      LEFT JOIN users u ON r.mentor_id = u.id
      WHERE d.reference_code = ? COLLATE NOCASE
    `;

    const row = db.prepare(query).get(cleanCode) as any;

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

    // If flagged by moderators, present a polite neutral status without revealing internal details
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

    const responseObj = row.response_content
      ? {
          content: row.response_content,
          mentor_name: row.mentor_name || 'Community Outreach Mentor',
          created_at: row.response_created_at,
        }
      : null;

    let statusDisplay = 'Under Review';
    if (row.status === 'answered') statusDisplay = 'Answered';
    if (row.status === 'clarification_needed') statusDisplay = 'Needs Clarification';

    return NextResponse.json({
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
        response: responseObj,
      },
    });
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

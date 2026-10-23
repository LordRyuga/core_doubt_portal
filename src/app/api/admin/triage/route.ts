import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromCookies } from '@/lib/auth';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromCookies(req.headers.get('cookie'));
    if (!session || (session.role !== 'mentor' && session.role !== 'admin')) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Access restricted to Community Outreach Mentors and Admins.',
          },
        },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get('status') || 'all';
    const categoryFilter = searchParams.get('category');
    const searchFilter = searchParams.get('q');

    const db = getDb();

    let query = `
      SELECT 
        d.id,
        d.reference_code,
        d.handle,
        d.content,
        d.status,
        d.category_id,
        d.created_at,
        d.updated_at,
        c.name AS category_name,
        r.id AS response_id,
        r.content AS response_content,
        r.created_at AS response_created_at,
        u.display_name AS mentor_name
      FROM doubts d
      JOIN categories c ON d.category_id = c.id
      LEFT JOIN responses r ON d.id = r.doubt_id
      LEFT JOIN users u ON r.mentor_id = u.id
      WHERE 1=1
    `;

    const params: any[] = [];

    if (statusFilter !== 'all') {
      query += ` AND d.status = ?`;
      params.push(statusFilter);
    }

    if (categoryFilter && categoryFilter !== 'all') {
      query += ` AND (c.slug = ? OR c.id = ?)`;
      params.push(categoryFilter, categoryFilter);
    }

    if (searchFilter && searchFilter.trim().length > 0) {
      query += ` AND (d.content LIKE ? OR d.reference_code LIKE ? OR d.handle LIKE ?)`;
      const term = `%${searchFilter.trim()}%`;
      params.push(term, term, term);
    }

    query += ` ORDER BY d.created_at DESC`;

    const rows = db.prepare(query).all(...params) as any[];

    // Also get quick stats counts for tabs
    const counts = db.prepare(`
      SELECT 
        count(*) as total,
        sum(case when status = 'pending' then 1 else 0 end) as pending,
        sum(case when status = 'answered' then 1 else 0 end) as answered,
        sum(case when status = 'clarification_needed' then 1 else 0 end) as clarification_needed,
        sum(case when status = 'flagged' then 1 else 0 end) as flagged
      FROM doubts
    `).get() as any;

    const formatted = rows.map((r) => ({
      id: r.id,
      reference_code: r.reference_code,
      handle: r.handle,
      content: r.content,
      status: r.status,
      category_id: r.category_id,
      category_name: r.category_name,
      created_at: r.created_at,
      updated_at: r.updated_at,
      response: r.response_content
        ? {
            id: r.response_id,
            content: r.response_content,
            mentor_name: r.mentor_name || 'Mentor',
            created_at: r.response_created_at,
          }
        : null,
    }));

    return NextResponse.json({
      success: true,
      data: {
        doubts: formatted,
        counts: {
          total: counts.total || 0,
          pending: counts.pending || 0,
          answered: counts.answered || 0,
          clarification_needed: counts.clarification_needed || 0,
          flagged: counts.flagged || 0,
        },
      },
    });
  } catch (error: any) {
    console.error('[Admin Triage API Error]:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'Failed to retrieve triage doubts.',
        },
      },
      { status: 500 }
    );
  }
}

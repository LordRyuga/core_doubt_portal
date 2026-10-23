import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/faqs - Public FAQ Knowledge Base (Only answered, approved queries)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryFilter = searchParams.get('category');
    const searchFilter = searchParams.get('q');

    const db = getDb();

    // Fetch active categories
    const categories = db.prepare('SELECT id, name, slug, description FROM categories ORDER BY sort_order ASC').all();

    let query = `
      SELECT 
        d.id,
        d.reference_code,
        d.handle,
        d.content,
        d.category_id,
        d.created_at,
        c.name AS category_name,
        c.slug AS category_slug,
        r.content AS response_content,
        r.created_at AS response_created_at,
        u.display_name AS mentor_name
      FROM doubts d
      JOIN categories c ON d.category_id = c.id
      JOIN responses r ON d.id = r.doubt_id
      LEFT JOIN users u ON r.mentor_id = u.id
      WHERE d.status = 'answered'
    `;

    const params: any[] = [];

    if (categoryFilter && categoryFilter !== 'all') {
      query += ` AND (c.slug = ? OR c.id = ?)`;
      params.push(categoryFilter, categoryFilter);
    }

    if (searchFilter && searchFilter.trim().length > 0) {
      query += ` AND (d.content LIKE ? OR r.content LIKE ? OR c.name LIKE ?)`;
      const term = `%${searchFilter.trim()}%`;
      params.push(term, term, term);
    }

    query += ` ORDER BY d.created_at DESC LIMIT 50`;

    const rows = db.prepare(query).all(...params) as any[];

    const formattedFaqs = rows.map((r) => ({
      id: r.id,
      reference_code: r.reference_code,
      handle: r.handle,
      question: r.content,
      category_id: r.category_id,
      category_name: r.category_name,
      category_slug: r.category_slug,
      created_at: r.created_at,
      response: {
        content: r.response_content,
        mentor_name: r.mentor_name || 'Community Mentor',
        created_at: r.response_created_at,
      },
    }));

    return NextResponse.json({
      success: true,
      data: {
        faqs: formattedFaqs,
        categories,
        total: formattedFaqs.length,
      },
    });
  } catch (error: any) {
    console.error('[Public FAQs API Error]:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'Failed to retrieve knowledge base questions.',
        },
      },
      { status: 500 }
    );
  }
}

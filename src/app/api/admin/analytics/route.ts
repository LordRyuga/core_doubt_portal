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

    const db = getDb();

    // 1. Overall Counts
    const statusCounts = db.prepare(`
      SELECT 
        count(*) as total,
        sum(case when status = 'pending' then 1 else 0 end) as pending,
        sum(case when status = 'answered' then 1 else 0 end) as answered,
        sum(case when status = 'clarification_needed' then 1 else 0 end) as clarification_needed,
        sum(case when status = 'flagged' then 1 else 0 end) as flagged
      FROM doubts
    `).get() as any;

    const total = statusCounts.total || 0;
    const answered = statusCounts.answered || 0;
    const pending = statusCounts.pending || 0;
    const clarification = statusCounts.clarification_needed || 0;
    const flagged = statusCounts.flagged || 0;

    const resolutionRate = total > 0 ? Math.round((answered / total) * 100) : 0;

    // 2. Average Turnaround Time (in minutes and hours)
    // Calculate difference between doubt creation and response creation for answered queries
    const turnaround = db.prepare(`
      SELECT 
        avg((julianday(r.created_at) - julianday(d.created_at)) * 24 * 60) as avg_minutes
      FROM responses r
      JOIN doubts d ON r.doubt_id = d.id
      WHERE d.status = 'answered'
    `).get() as any;

    const avgTurnaroundMinutes = turnaround?.avg_minutes ? Math.round(turnaround.avg_minutes) : 0;

    // 3. Category Distribution
    const catDistribution = db.prepare(`
      SELECT 
        c.id as category_id,
        c.name as category_name,
        count(d.id) as count
      FROM categories c
      LEFT JOIN doubts d ON c.id = d.category_id
      GROUP BY c.id, c.name
      ORDER BY count DESC
    `).all() as any[];

    const categoryStats = catDistribution.map((c) => ({
      category_id: c.category_id,
      category_name: c.category_name,
      count: c.count,
      percentage: total > 0 ? Math.round((c.count / total) * 100) : 0,
    }));

    return NextResponse.json({
      success: true,
      data: {
        totalQueries: total,
        pendingQueries: pending,
        answeredQueries: answered,
        clarificationQueries: clarification,
        flaggedQueries: flagged,
        resolutionRate,
        avgTurnaroundMinutes,
        avgTurnaroundHours: (avgTurnaroundMinutes / 60).toFixed(1),
        categoryDistribution: categoryStats,
      },
    });
  } catch (error: any) {
    console.error('[Admin Analytics API Error]:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'Failed to retrieve analytics metrics.',
        },
      },
      { status: 500 }
    );
  }
}

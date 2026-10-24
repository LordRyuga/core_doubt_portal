import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromCookies } from '@/lib/auth';
import { repository } from '@/lib/repository';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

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

    const data = await repository.getTriageDoubts({
      status: statusFilter,
      category: categoryFilter,
      search: searchFilter,
    });

    return NextResponse.json(
      {
        success: true,
        data,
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

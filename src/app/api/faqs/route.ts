import { NextRequest, NextResponse } from 'next/server';
import { repository } from '@/lib/repository';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryFilter = searchParams.get('category');
    const searchFilter = searchParams.get('q');

    const [faqs, categories] = await Promise.all([
      repository.getFaqs({ category: categoryFilter, search: searchFilter }),
      repository.getCategories(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        faqs,
        categories,
        total: faqs.length,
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

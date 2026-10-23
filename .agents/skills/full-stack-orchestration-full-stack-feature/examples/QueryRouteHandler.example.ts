import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// ==========================================
// 1. Zod Request DTO Schemas
// ==========================================
export const CreateQuerySchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200, 'Title cannot exceed 200 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  categoryId: z.string().uuid('Invalid category identifier'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  isAnonymous: z.boolean().default(false),
});

export type CreateQueryInput = z.infer<typeof CreateQuerySchema>;

// ==========================================
// 2. Role Authorization Middleware Helper
// ==========================================
export interface AuthUser {
  id: string;
  role: 'student' | 'mentor' | 'admin';
  email: string;
}

export async function authenticateRequest(req: NextRequest): Promise<AuthUser | null> {
  // Extract token from Authorization header or session cookie
  const authHeader = req.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  // In production, verify JWT via Supabase Auth / jose
  // Stub for illustration:
  return {
    id: 'user_123',
    role: 'student',
    email: 'student@example.edu',
  };
}

export function authorizeRole(user: AuthUser, allowedRoles: ('student' | 'mentor' | 'admin')[]) {
  return allowedRoles.includes(user.role);
}

// ==========================================
// 3. Domain Service & Data Access (DAL)
// ==========================================
export async function createQueryService(input: CreateQueryInput, user: AuthUser) {
  // Invariant: Student identity is recorded for audit, but masked in client reads if isAnonymous
  const newRecord = {
    id: crypto.randomUUID(),
    title: input.title,
    description: input.description,
    categoryId: input.categoryId,
    priority: input.priority,
    isAnonymous: input.isAnonymous,
    studentId: user.id,
    status: 'pending' as const,
    createdAt: new Date().toISOString(),
  };

  // Perform database insert via Supabase client (DAL)
  // const { data, error } = await supabase.from('queries').insert(newRecord).select().single();

  return newRecord;
}

// ==========================================
// 4. REST Route Handler (API Controller)
// ==========================================
export async function POST(req: NextRequest) {
  try {
    // A. Authenticate
    const user = await authenticateRequest(req);
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication is required to submit a query.',
          },
        },
        { status: 401 }
      );
    }

    // B. Authorize (Students and Admins can create queries)
    if (!authorizeRole(user, ['student', 'admin'])) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'FORBIDDEN_ROLE',
            message: 'Mentors cannot submit student queries.',
          },
        },
        { status: 403 }
      );
    }

    // C. Validate Request Body
    const jsonBody = await req.json();
    const parseResult = CreateQuerySchema.safeParse(jsonBody);

    if (!parseResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_FAILED',
            message: 'Invalid query payload.',
            details: parseResult.error.errors.map((err) => ({
              field: err.path.join('.'),
              issue: err.message,
            })),
          },
        },
        { status: 400 }
      );
    }

    // D. Call Domain Service
    const createdQuery = await createQueryService(parseResult.data, user);

    // E. Return Standardized Success Envelope
    return NextResponse.json(
      {
        success: true,
        data: createdQuery,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('[API Route Handler Error]:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'An unexpected error occurred while processing the request.',
        },
      },
      { status: 500 }
    );
  }
}

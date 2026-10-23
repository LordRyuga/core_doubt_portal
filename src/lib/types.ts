// Project EMPOWER - Core Type Definitions & RBAC Models

export type DoubtStatus = 'pending' | 'answered' | 'clarification_needed' | 'flagged';
export type UserRole = 'mentor' | 'admin';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName?: string;
  sort_order: number;
}

export interface Doubt {
  id: string;
  reference_code: string;
  category_id: string;
  category_name?: string;
  handle: string;
  content: string;
  status: DoubtStatus;
  created_at: string;
  updated_at: string;
}

export interface MentorResponse {
  id: string;
  doubt_id: string;
  mentor_id: string;
  mentor_name: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface DoubtWithResponse extends Doubt {
  response?: MentorResponse | null;
}

export interface User {
  id: string;
  username: string;
  display_name: string;
  role: UserRole;
  created_at: string;
}

export interface AuthSession {
  userId: string;
  username: string;
  displayName: string;
  role: UserRole;
}

export interface AnalyticsMetrics {
  totalQueries: number;
  pendingQueries: number;
  answeredQueries: number;
  clarificationQueries: number;
  flaggedQueries: number;
  resolutionRate: number; // percentage (0 - 100)
  avgTurnaroundMinutes: number; // average response time in minutes
  categoryDistribution: {
    category_id: string;
    category_name: string;
    count: number;
    percentage: number;
  }[];
}

// Standardized API Envelope
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  meta?: {
    page?: number;
    pageSize?: number;
    total?: number;
    hasNext?: boolean;
    [key: string]: any;
  };
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

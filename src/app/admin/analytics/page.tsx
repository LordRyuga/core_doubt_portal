'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  HelpCircle,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';

export default function AnalyticsDashboardPage() {
  const router = useRouter();
  const [metrics, setMetrics] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchMetrics = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/analytics', {
        cache: 'no-store',
      });
      if (res.status === 401 || res.status === 403) {
        router.push('/admin/login');
        return;
      }
      const json = await res.json();
      if (json.success && json.data) {
        setMetrics(json.data);
      }
    } catch (err) {
      console.error('Failed to load metrics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      <div className="pb-4 border-b border-border space-y-2">
        <Link
          href="/admin"
          className="min-h-touch inline-flex items-center gap-1.5 px-2 -ml-2 rounded-lg text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Triage Queue</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">
            Community Outreach Analytics
          </h1>
          <span className="font-mono text-xs px-2 py-0.5 rounded border border-border text-muted-foreground">
            CSC-399
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="p-12 text-center bg-card rounded-xl border border-border">
          <span className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin inline-block mb-2" />
          <p className="text-xs text-muted-foreground">Aggregating outreach metrics...</p>
        </div>
      ) : !metrics ? (
        <div className="p-8 text-center bg-card rounded-xl border border-border text-sm text-destructive">
          Failed to load metrics. Please refresh.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Key Metric Highlights Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-card rounded-xl border border-border p-3.5 sm:p-4 min-w-0 space-y-1">
              <div className="text-xs font-semibold text-muted-foreground flex items-center justify-between gap-1">
                <span className="truncate">Total Queries</span>
                <HelpCircle className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              </div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-foreground tabular-nums">
                {metrics.totalQueries}
              </div>
              <div className="text-xs text-muted-foreground">Anonymous submissions</div>
            </div>

            <div className="bg-card rounded-xl border border-border p-3.5 sm:p-4 min-w-0 space-y-1">
              <div className="text-xs font-semibold text-muted-foreground flex items-center justify-between gap-1">
                <span className="truncate">Resolution Rate</span>
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              </div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-primary tabular-nums">
                {metrics.resolutionRate}%
              </div>
              <div className="text-xs text-muted-foreground tabular-nums">
                {metrics.answeredQueries} resolved
              </div>
            </div>

            <div className="bg-card rounded-xl border border-border p-3.5 sm:p-4 min-w-0 space-y-1">
              <div className="text-xs font-semibold text-muted-foreground flex items-center justify-between gap-1">
                <span className="truncate">Avg. Turnaround</span>
                <Clock className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
              </div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-foreground tabular-nums">
                {metrics.avgTurnaroundHours}h
              </div>
              <div className="text-xs text-muted-foreground tabular-nums">
                ~{metrics.avgTurnaroundMinutes} mins average
              </div>
            </div>

            <div className="bg-card rounded-xl border border-border p-3.5 sm:p-4 min-w-0 space-y-1">
              <div className="text-xs font-semibold text-muted-foreground flex items-center justify-between gap-1">
                <span className="truncate">Awaiting Review</span>
                <AlertCircle className="w-4 h-4 text-muted-foreground shrink-0" aria-hidden="true" />
              </div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-foreground tabular-nums">
                {metrics.pendingQueries}
              </div>
              <div className="text-xs text-muted-foreground">In pending queue</div>
            </div>
          </div>

          {/* Category Distribution Breakdown */}
          <div className="bg-card rounded-xl border border-border p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-foreground">
                  Student Interest by Topic
                </h2>
                <p className="text-xs text-muted-foreground">
                  Where students have the most curiosity and questions
                </p>
              </div>
              <TrendingUp className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
            </div>

            <div className="space-y-3.5 pt-2">
              {metrics.categoryDistribution.map((cat: any) => (
                <div key={cat.category_id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-foreground">
                    <span>{cat.category_name}</span>
                    <span className="font-mono text-muted-foreground tabular-nums">
                      {cat.count} doubts ({cat.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${Math.max(cat.percentage, 3)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Outreach Impact Summary */}
          <div className="p-5 rounded-r-xl bg-card border border-border border-l-[3px] border-l-primary flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-bold text-foreground">
                Zero-Barrier Student Engagement
              </div>
              <p className="text-xs text-muted-foreground max-w-xl leading-relaxed text-pretty-body">
                Because students do not need email addresses or phone numbers, doubts reflect genuine curiosities and concerns from school children across diverse backgrounds.
              </p>
            </div>
            <Link
              href="/admin"
              className="min-h-touch px-4 py-2 rounded-lg bg-primary text-primary-foreground font-semibold text-xs flex items-center shrink-0 hover:bg-primary/90 transition-colors"
            >
              <span>Go to Triage Queue</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

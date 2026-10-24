'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Clock,
  Sparkles,
  PieChart,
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
      {/* Navigation Header */}
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <div className="space-y-1">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Triage Queue</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <span>Community Outreach Analytics</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-bold">
              CSC-399
            </span>
          </h1>
        </div>
      </div>

      {isLoading ? (
        <div className="p-12 text-center bg-card rounded-2xl border border-border">
          <span className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin inline-block mb-2" />
          <p className="text-xs text-muted-foreground">Aggregating outreach metrics...</p>
        </div>
      ) : !metrics ? (
        <div className="p-8 text-center bg-card rounded-2xl border border-border text-sm text-destructive">
          Failed to load metrics. Please refresh.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Key Metric Highlights Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {/* 1. Total Queries */}
            <div className="bg-card rounded-2xl border border-border p-4 shadow-sm space-y-1">
              <div className="text-xs font-semibold text-muted-foreground flex items-center justify-between">
                <span>Total Queries</span>
                <HelpCircle className="w-4 h-4 text-primary" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-foreground">
                {metrics.totalQueries}
              </div>
              <div className="text-[11px] text-muted-foreground">
                Anonymous submissions
              </div>
            </div>

            {/* 2. Resolution Rate */}
            <div className="bg-card rounded-2xl border border-border p-4 shadow-sm space-y-1">
              <div className="text-xs font-semibold text-muted-foreground flex items-center justify-between">
                <span>Resolution Rate</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
                {metrics.resolutionRate}%
              </div>
              <div className="text-[11px] text-muted-foreground">
                {metrics.answeredQueries} resolved questions
              </div>
            </div>

            {/* 3. Turnaround Time */}
            <div className="bg-card rounded-2xl border border-border p-4 shadow-sm space-y-1">
              <div className="text-xs font-semibold text-muted-foreground flex items-center justify-between">
                <span>Avg. Turnaround</span>
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-foreground">
                {metrics.avgTurnaroundHours}h
              </div>
              <div className="text-[11px] text-muted-foreground">
                ~{metrics.avgTurnaroundMinutes} mins average
              </div>
            </div>

            {/* 4. Awaiting Review */}
            <div className="bg-card rounded-2xl border border-border p-4 shadow-sm space-y-1">
              <div className="text-xs font-semibold text-muted-foreground flex items-center justify-between">
                <span>Awaiting Review</span>
                <AlertCircle className="w-4 h-4 text-blue-500" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400">
                {metrics.pendingQueries}
              </div>
              <div className="text-[11px] text-muted-foreground">
                In pending queue
              </div>
            </div>
          </div>

          {/* Category Distribution Breakdown */}
          <div className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-foreground">
                  Student Interest by Category
                </h2>
                <p className="text-xs text-muted-foreground">
                  Breakdown of where school students have the most curiosity and questions
                </p>
              </div>
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>

            <div className="space-y-3.5 pt-2">
              {metrics.categoryDistribution.map((cat: any) => (
                <div key={cat.category_id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-foreground">
                    <span>{cat.category_name}</span>
                    <span className="font-mono text-muted-foreground">
                      {cat.count} doubts ({cat.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-indigo-400 transition-all duration-500"
                      style={{ width: `${Math.max(cat.percentage, 4)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Outreach Impact Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-primary/10 via-indigo-500/10 to-transparent border border-primary/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-bold text-foreground flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-primary" />
                <span>Zero-Barrier Student Engagement</span>
              </div>
              <p className="text-xs text-muted-foreground max-w-xl leading-relaxed">
                Because students do not need email addresses or phone numbers, doubts reflect genuine curiosities and concerns from school children across diverse backgrounds.
              </p>
            </div>
            <Link
              href="/admin"
              className="min-h-touch px-4 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs flex items-center gap-1.5 shrink-0 hover:bg-primary/90"
            >
              <span>Go to Triage Queue</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import React from 'react';
import { Clock, CheckCircle2, AlertCircle, MessageSquare, ShieldAlert, Flag, RotateCcw } from 'lucide-react';

interface AdminTriageCardProps {
  doubt: {
    id: string;
    reference_code: string;
    handle: string;
    content: string;
    category_id: string;
    category_name: string;
    status: string;
    created_at: string;
    response?: {
      id: string;
      content: string;
      mentor_name: string;
      created_at: string;
    } | null;
  };
  onRespond: (doubt: any) => void;
  onToggleFlag: (id: string, currentStatus: string) => void;
}

export const AdminTriageCard: React.FC<AdminTriageCardProps> = ({
  doubt,
  onRespond,
  onToggleFlag,
}) => {
  const isFlagged = doubt.status === 'flagged';

  return (
    <article
      className={`bg-card rounded-2xl border p-4 sm:p-5 shadow-sm transition-all ${
        isFlagged ? 'border-destructive/30 bg-destructive/5' : 'border-border hover:border-primary/40'
      }`}
    >
      {/* Top Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-muted text-foreground border border-border">
            {doubt.reference_code}
          </span>
          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
            {doubt.category_name}
          </span>
          <span className="text-xs text-muted-foreground">
            From: <strong className="text-foreground">{doubt.handle}</strong>
          </span>
        </div>

        {/* Status Pill */}
        <div>
          {doubt.status === 'pending' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
              <Clock className="w-3 h-3" />
              <span>Pending</span>
            </span>
          )}
          {doubt.status === 'answered' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
              <CheckCircle2 className="w-3 h-3" />
              <span>Answered</span>
            </span>
          )}
          {doubt.status === 'clarification_needed' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
              <AlertCircle className="w-3 h-3" />
              <span>Clarification</span>
            </span>
          )}
          {doubt.status === 'flagged' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-destructive/10 text-destructive border border-destructive/20">
              <ShieldAlert className="w-3 h-3" />
              <span>Flagged / Hidden</span>
            </span>
          )}
        </div>
      </div>

      {/* Doubt Content */}
      <p className="text-sm sm:text-base font-medium text-foreground leading-relaxed mb-3">
        {doubt.content}
      </p>

      {/* Existing Response Preview (if present) */}
      {doubt.response && (
        <div className="mb-3 p-3 rounded-xl bg-muted/40 border border-border/60 text-xs sm:text-sm space-y-1">
          <div className="flex items-center justify-between font-semibold text-muted-foreground text-xs">
            <span>Answered by {doubt.response.mentor_name}:</span>
            <span>{new Date(doubt.response.created_at).toLocaleDateString()}</span>
          </div>
          <p className="text-foreground line-clamp-3 leading-relaxed">
            {doubt.response.content}
          </p>
        </div>
      )}

      {/* Footer Actions */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/50 text-xs text-muted-foreground">
        <span>Submitted: {new Date(doubt.created_at).toLocaleString()}</span>

        <div className="flex items-center gap-1.5">
          {/* Flag / Unflag button */}
          <button
            type="button"
            onClick={() => onToggleFlag(doubt.id, doubt.status)}
            className={`min-h-touch px-2.5 py-1.5 rounded-lg font-medium flex items-center gap-1 transition-colors ${
              isFlagged
                ? 'text-foreground hover:bg-muted'
                : 'text-destructive/80 hover:text-destructive hover:bg-destructive/10'
            }`}
            title={isFlagged ? 'Restore Doubt' : 'Flag Inappropriate'}
          >
            {isFlagged ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore</span>
              </>
            ) : (
              <>
                <Flag className="w-3.5 h-3.5" />
                <span>Flag</span>
              </>
            )}
          </button>

          {/* Respond / Edit button */}
          <button
            type="button"
            onClick={() => onRespond(doubt)}
            className="min-h-touch px-3.5 py-1.5 rounded-xl bg-primary text-primary-foreground font-bold flex items-center gap-1.5 shadow-sm hover:bg-primary/90 active:scale-95 transition-all"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{doubt.response ? 'Edit Response' : 'Respond'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};

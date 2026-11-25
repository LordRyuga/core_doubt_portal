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
  deferred?: boolean;
}

export const AdminTriageCard: React.FC<AdminTriageCardProps> = ({
  doubt,
  onRespond,
  onToggleFlag,
  deferred = false,
}) => {
  const isFlagged = doubt.status === 'flagged';

  return (
    <article
      className={`${deferred ? 'deferred-feed-item ' : ''}bg-card rounded-xl border p-4 sm:p-5 transition-colors ${
        isFlagged
          ? 'border-destructive/40 bg-destructive/5'
          : 'border-border hover:border-border-strong'
      }`}
    >
      {/* Top Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 flex-wrap text-xs">
          <span className="font-mono font-semibold px-2 py-0.5 rounded bg-background text-foreground border border-border">
            {doubt.reference_code}
          </span>
          <span className="px-2 py-0.5 rounded bg-muted text-foreground font-medium">
            {doubt.category_name}
          </span>
          <span className="text-muted-foreground">
            From <strong className="text-foreground font-semibold">{doubt.handle}</strong>
          </span>
        </div>

        {/* Status Pill */}
        <div>
          {doubt.status === 'pending' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/30">
              <Clock className="w-3 h-3" aria-hidden="true" />
              <span>Pending</span>
            </span>
          )}
          {doubt.status === 'answered' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-primary/10 text-primary border border-primary/30">
              <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
              <span>Answered</span>
            </span>
          )}
          {doubt.status === 'clarification_needed' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-accent/10 text-accent border border-accent/30">
              <AlertCircle className="w-3 h-3" aria-hidden="true" />
              <span>Clarification</span>
            </span>
          )}
          {doubt.status === 'flagged' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-destructive/10 text-destructive border border-destructive/30">
              <ShieldAlert className="w-3 h-3" aria-hidden="true" />
              <span>Flagged</span>
            </span>
          )}
        </div>
      </div>

      {/* Doubt Content */}
      <p className="text-sm sm:text-base font-medium text-foreground leading-relaxed mb-3 max-w-[65ch] text-pretty-body break-words min-w-0">
        {doubt.content}
      </p>

      {/* Existing Response Preview */}
      {doubt.response && (
        <div className="mb-3 border-l-2 border-primary bg-background rounded-r-lg p-3 text-xs sm:text-sm space-y-1 min-w-0">
          <div className="flex items-center justify-between gap-2 font-semibold text-muted-foreground text-xs">
            <span className="truncate">Answered by {doubt.response.mentor_name}</span>
            <span className="shrink-0">{new Date(doubt.response.created_at).toLocaleDateString()}</span>
          </div>
          <p className="text-foreground/90 line-clamp-3 leading-relaxed break-words">
            {doubt.response.content}
          </p>
        </div>
      )}

      {/* Footer Actions */}
      <div className="flex flex-col items-start sm:flex-row sm:items-center justify-between gap-2.5 pt-3 border-t border-border text-xs text-muted-foreground">
        <span>Submitted {new Date(doubt.created_at).toLocaleString()}</span>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            type="button"
            onClick={() => onToggleFlag(doubt.id, doubt.status)}
            className={`min-h-touch px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 border transition-colors ${
              isFlagged
                ? 'border-border bg-card text-foreground hover:bg-muted'
                : 'border-transparent text-destructive hover:bg-destructive/10'
            }`}
            title={isFlagged ? 'Restore Doubt' : 'Flag Inappropriate'}
          >
            {isFlagged ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restore</span>
              </>
            ) : (
              <>
                <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Flag</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onRespond(doubt)}
            className="min-h-touch px-3.5 py-1.5 rounded-lg bg-primary text-primary-foreground font-semibold flex items-center gap-1.5 hover:bg-primary/90 active:scale-[0.98] transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{doubt.response ? 'Edit Response' : 'Respond'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};

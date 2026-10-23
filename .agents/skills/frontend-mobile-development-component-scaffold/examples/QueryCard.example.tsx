import React from 'react';
import { MessageSquare, Clock, CheckCircle2, AlertCircle, MoreVertical } from 'lucide-react';

export type QueryStatus = 'pending' | 'in_review' | 'resolved' | 'closed';
export type QueryPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface QueryCardProps {
  id: string;
  title: string;
  categoryName: string;
  status: QueryStatus;
  priority: QueryPriority;
  isAnonymous: boolean;
  authorName?: string;
  createdAt: string;
  replyCount: number;
  onOpenDetails: (id: string) => void;
  onQuickAction?: (id: string, action: string) => void;
}

const statusConfig: Record<QueryStatus, { label: string; bg: string; text: string; icon: React.ElementType }> = {
  pending: { label: 'Pending', bg: 'bg-amber-500/10 dark:bg-amber-500/20', text: 'text-amber-700 dark:text-amber-300', icon: Clock },
  in_review: { label: 'In Review', bg: 'bg-blue-500/10 dark:bg-blue-500/20', text: 'text-blue-700 dark:text-blue-300', icon: MessageSquare },
  resolved: { label: 'Resolved', bg: 'bg-emerald-500/10 dark:bg-emerald-500/20', text: 'text-emerald-700 dark:text-emerald-300', icon: CheckCircle2 },
  closed: { label: 'Closed', bg: 'bg-zinc-500/10 dark:bg-zinc-500/20', text: 'text-zinc-700 dark:text-zinc-300', icon: AlertCircle },
};

export const QueryCard: React.FC<QueryCardProps> = ({
  id,
  title,
  categoryName,
  status,
  priority,
  isAnonymous,
  authorName,
  createdAt,
  replyCount,
  onOpenDetails,
  onQuickAction,
}) => {
  const currentStatus = statusConfig[status] || statusConfig.pending;
  const StatusIcon = currentStatus.icon;

  return (
    <article
      tabIndex={0}
      role="button"
      onClick={() => onOpenDetails(id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenDetails(id);
        }
      }}
      className="group relative flex flex-col justify-between w-full p-4 rounded-xl border border-border bg-card text-card-foreground shadow-sm transition-all duration-200 active:scale-[0.99] hover:shadow-md hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      {/* Top Header: Category Chip + Status Badge + Actions */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center flex-wrap gap-1.5">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground">
            {categoryName}
          </span>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${currentStatus.bg} ${currentStatus.text}`}
          >
            <StatusIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{currentStatus.label}</span>
          </span>
        </div>

        {/* Action button with accessible touch expansion (minimum 44x44px hitbox) */}
        {onQuickAction && (
          <button
            type="button"
            aria-label="Query options"
            onClick={(e) => {
              e.stopPropagation();
              onQuickAction(id, 'options');
            }}
            className="relative flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 text-muted-foreground hover:text-foreground active:scale-95 transition-colors focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
          >
            <MoreVertical className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Query Title */}
      <h3 className="text-base font-semibold text-foreground line-clamp-2 leading-snug tracking-tight mb-2 group-hover:text-primary transition-colors">
        {title}
      </h3>

      {/* Footer Meta: Author + Timestamp + Reply counter */}
      <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/50">
        <div className="flex items-center gap-2 truncate">
          <span className="truncate font-medium">
            {isAnonymous ? 'Anonymous Student' : authorName || 'Student'}
          </span>
          <span aria-hidden="true">•</span>
          <time dateTime={createdAt}>{createdAt}</time>
        </div>

        {/* Reply Badge with accessible touch size if clicked */}
        <div className="flex items-center gap-1 font-medium text-foreground/80 pl-2">
          <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{replyCount}</span>
        </div>
      </div>
    </article>
  );
};

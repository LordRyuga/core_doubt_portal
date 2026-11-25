'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Copy, Check, Camera, Search, Lock } from 'lucide-react';

interface SubmissionSuccessModalProps {
  referenceCode: string;
  categoryName: string;
  handle: string;
  onTrackNow: (code: string) => void;
  onAskAnother: () => void;
}

export const SubmissionSuccessModal: React.FC<SubmissionSuccessModalProps> = ({
  referenceCode,
  categoryName,
  handle,
  onTrackNow,
  onAskAnother,
}) => {
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referenceCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="closerequest"
      aria-labelledby="submission-success-title"
      onCancel={(e) => {
        e.preventDefault();
        onAskAnother();
      }}
      className="w-full max-w-md"
    >
      <div className="bg-card text-foreground rounded-xl border border-border p-6 shadow-lg text-center space-y-5 max-h-[90dvh] overflow-y-auto">
        <div className="mx-auto w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <h1
            id="submission-success-title"
            className="font-display text-2xl font-bold text-foreground tracking-tight"
          >
            Doubt received
          </h1>
          <p className="text-sm text-muted-foreground text-pretty-body">
            Thank you, <span className="font-semibold text-foreground">{handle}</span>. Your question in{' '}
            <span className="font-semibold text-foreground">{categoryName}</span> is now in the mentor queue.
          </p>
        </div>

        {/* Printed tracking slip */}
        <div className="p-4 rounded-lg bg-background border border-dashed border-border-strong space-y-2.5">
          <div className="text-xs font-semibold text-muted-foreground">
            Your tracking reference code
          </div>
          <div className="font-mono font-bold text-3xl sm:text-4xl tracking-wider text-primary select-all">
            {referenceCode}
          </div>

          <button
            type="button"
            autoFocus
            onClick={handleCopy}
            className={`w-full min-h-touch py-2.5 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              copied
                ? 'bg-foreground text-background'
                : 'bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.98]'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Reference Code Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy Reference Code</span>
              </>
            )}
          </button>

          <span role="status" aria-live="polite" className="visually-hidden">
            {copied ? `Copied ${referenceCode} to clipboard.` : ''}
          </span>
        </div>

        <div className="flex items-start gap-3 px-3.5 py-2.5 rounded-r-lg border-l-[3px] border-accent bg-muted/60 text-left">
          <Camera className="w-4 h-4 text-accent shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs text-foreground leading-relaxed">
            <strong className="font-semibold">Save or screenshot this code.</strong> Because we do not collect your phone or email, this code is the only way to read your mentor&apos;s reply later.
          </p>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={() => onTrackNow(referenceCode)}
            className="w-full min-h-touch py-3 px-4 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 font-semibold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
          >
            <Search className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>Track Status Now</span>
          </button>

          <button
            type="button"
            onClick={onAskAnother}
            className="w-full min-h-touch py-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            Ask Another Question
          </button>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
          <span>Zero-PII · No personal data or IP stored</span>
        </div>
      </div>
    </dialog>
  );
};

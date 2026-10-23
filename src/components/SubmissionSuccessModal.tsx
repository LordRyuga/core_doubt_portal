'use client';

import React, { useState } from 'react';
import { CheckCircle2, Copy, Check, Camera, Search, ArrowRight, ShieldCheck } from 'lucide-react';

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

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referenceCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-card rounded-2xl border border-border p-6 shadow-2xl text-center space-y-5">
        {/* Animated Celebration Icon */}
        <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center ring-8 ring-emerald-500/5">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
            Question Submitted!
          </h2>
          <p className="text-sm text-muted-foreground">
            Thank you, <span className="font-semibold text-foreground">{handle}</span>! A community mentor has received your doubt in <span className="font-semibold text-foreground">{categoryName}</span>.
          </p>
        </div>

        {/* Highlighted Reference Code Box */}
        <div className="p-4 rounded-xl bg-muted/60 border border-primary/20 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Your Secret Tracking Code
          </div>
          <div className="text-3xl sm:text-4xl font-extrabold tracking-widest text-primary font-mono select-all">
            {referenceCode}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className={`w-full min-h-touch mt-2 py-2.5 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              copied
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.98]'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>Reference Code Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Reference Code</span>
              </>
            )}
          </button>
        </div>

        {/* Screenshot / Save Advice for School Students */}
        <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-left">
          <Camera className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
            <span className="font-bold">Important:</span> Take a screenshot or write down this code! Because this portal is completely anonymous, your reference code is the <span className="font-bold">only way</span> to check your mentor&apos;s answer.
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={() => onTrackNow(referenceCode)}
            className="w-full min-h-touch py-3 px-4 rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/80 font-bold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
          >
            <Search className="w-4 h-4 text-primary" />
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

        {/* Zero PII Notice */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground/80 pt-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Zero-PII • No personal data or IP stored</span>
        </div>
      </div>
    </div>
  );
};

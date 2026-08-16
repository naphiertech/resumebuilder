import React from 'react';
import { AlertTriangle, ShieldAlert, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import { ResumeDocumentValidationResult } from '../../features/importer/types';
import { Button } from '../ui/Button';

interface ValidationWarningStepProps {
  validation: ResumeDocumentValidationResult;
  fileName: string;
  onProceed: () => void;
  onBack: () => void;
}

export const ValidationWarningStep: React.FC<ValidationWarningStepProps> = ({
  validation,
  fileName,
  onProceed,
  onBack,
}) => {
  const isVeryLow = validation.tier === 'low';

  const title = isVeryLow
    ? "This doesn't look like a resume"
    : 'This may not be a resume';

  const subtitle = isVeryLow
    ? "We couldn't find enough resume-related information in this document."
    : "We found some resume-like information, but we're not completely confident.";

  const positiveSignals = validation.detectedPositiveSignals || [];
  const negativeSignals = validation.detectedNegativeSignals || [];
  const warnings = validation.warnings || [];

  return (
    <div className="py-4 px-1 space-y-5 text-center">
      {/* Icon Badge */}
      <div
        className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto border ${
          isVeryLow
            ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 text-amber-600'
            : 'bg-orange-50 dark:bg-orange-950/40 border-orange-200 text-orange-600'
        }`}
      >
        {isVeryLow ? (
          <ShieldAlert className="w-7 h-7" />
        ) : (
          <AlertTriangle className="w-7 h-7" />
        )}
      </div>

      {/* Main Title & Subtitle */}
      <div className="space-y-1">
        <h3 className="serif-display text-2xl font-bold text-ink">
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto">
          {subtitle}
        </p>
        <p className="text-[11px] font-mono text-gray-400 truncate max-w-xs mx-auto pt-0.5">
          {fileName}
        </p>
      </div>

      {/* Confidence Score Bar */}
      <div className="max-w-md mx-auto p-3.5 bg-gray-50/80 dark:bg-gray-900/40 rounded-xl border border-gray-200/80 dark:border-gray-800 space-y-2 text-left">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-gray-500 dark:text-gray-400">
            Resume Confidence Score
          </span>
          <span
            className={`font-bold ${
              isVeryLow
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-orange-600 dark:text-orange-400'
            }`}
          >
            {validation.confidence}%
          </span>
        </div>

        <div className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              isVeryLow
                ? 'bg-amber-500'
                : 'bg-orange-500'
            }`}
            style={{ width: `${Math.max(5, validation.confidence)}%` }}
          />
        </div>
      </div>

      {/* Signals Breakdown */}
      <div className="max-w-md mx-auto text-left space-y-3">
        {/* Positive signals */}
        {positiveSignals.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">
              Detected Signals ({positiveSignals.length})
            </span>
            <div className="space-y-1">
              {positiveSignals.map((sig) => (
                <div
                  key={sig}
                  className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300 bg-background p-2 rounded-lg border border-gray-200/60 dark:border-gray-800"
                >
                  <CheckCircle className="w-3.5 h-3.5 text-green-600 shrink-0" />
                  <span className="truncate">{sig}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Negative signals / warnings */}
        {(negativeSignals.length > 0 || warnings.length > 0) && (
          <div className="space-y-1.5 pt-1">
            <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">
              Non-Resume Signals & Notes
            </span>
            <div className="space-y-1">
              {negativeSignals.map((sig) => (
                <div
                  key={sig}
                  className="flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300 bg-amber-50/60 dark:bg-amber-950/30 p-2 rounded-lg border border-amber-200/60 dark:border-amber-900/40"
                >
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span className="truncate">{sig}</span>
                </div>
              ))}
              {warnings.map((warn, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/50 p-2 rounded-lg border border-gray-200/60 dark:border-gray-800"
                >
                  <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span className="truncate">{warn}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-[11px] text-gray-400 pt-1">
          You can still import this document. All extracted text will be preserved in Universal Custom Sections for you to edit.
        </p>
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-gray-200/80 dark:border-gray-800 max-w-md mx-auto">
        <Button variant="ghost" size="sm" onClick={onBack}>
          ← Try Another File
        </Button>

        <Button variant="primary" size="md" onClick={onProceed}>
          {isVeryLow ? 'Import Anyway →' : 'Continue with Import →'}
        </Button>
      </div>
    </div>
  );
};

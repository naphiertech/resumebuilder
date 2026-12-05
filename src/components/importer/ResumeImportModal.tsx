import React, { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { UploadStep } from './UploadStep';
import { ParsingStep } from './ParsingStep';
import { ValidationWarningStep } from './ValidationWarningStep';
import { ReviewStep } from './ReviewStep';
import { parseResumeDocument } from '../../features/importer/resumeImporter';
import { ImportParseResult, ImportProgressState } from '../../features/importer/types';
import { useResumeStore } from '../../features/resume/store/resumeStore';
import { ResumeData } from '../../features/resume/types/resume';
import { usePresence } from '../ui/usePresence';

type ImportStep = 'upload' | 'parsing' | 'warning' | 'review' | 'error';

interface ResumeImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ResumeImportModal: React.FC<ResumeImportModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { isMounted, stateClassName } = usePresence(isOpen, 150);
  const [step, setStep] = useState<ImportStep>('upload');
  const [selectedFileName, setSelectedFileName] = useState('');
  const [parseResult, setParseResult] = useState<ImportParseResult | null>(null);
  const [progressState, setProgressState] = useState<ImportProgressState | undefined>(undefined);
  const [errorMessage, setErrorMessage] = useState('');

  const importResume = useResumeStore((state) => state.importResume);

  useEffect(() => {
    if (isOpen) {
      setStep('upload');
      setParseResult(null);
      setProgressState(undefined);
      setErrorMessage('');
      setSelectedFileName('');
    }
  }, [isOpen]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isMounted) return null;

  const handleFileSelected = async (file: File) => {
    setSelectedFileName(file.name);
    setStep('parsing');
    setErrorMessage('');
    setProgressState(undefined);

    try {
      const result = await parseResumeDocument(file, (progress) => {
        setProgressState(progress);
      });

      setParseResult(result);

      // Check document validation tier
      if (
        result.documentValidation &&
        (result.documentValidation.tier === 'uncertain' || result.documentValidation.tier === 'low')
      ) {
        setStep('warning');
      } else {
        setStep('review');
      }
    } catch (err: any) {
      console.error('Import error:', err);
      setErrorMessage(
        err.message || 'We could not extract enough information from this file.'
      );
      setStep('error');
    }
  };

  const handleConfirmImport = (finalData?: ResumeData) => {
    const dataToImport = finalData || parseResult?.resumeData;
    if (dataToImport) {
      const restoredTemplateId = parseResult?.isApplicationRestore
        ? parseResult.snapshotMetadata?.templateName
        : undefined;
      const restoredPaperSize = parseResult?.isApplicationRestore
        ? parseResult.snapshotMetadata?.paperSize
        : undefined;
      importResume(dataToImport, restoredTemplateId, restoredPaperSize);
      onClose();
      onSuccess?.();
    }
  };

  const handleBackToUpload = () => {
    setStep('upload');
    setParseResult(null);
    setProgressState(undefined);
    setErrorMessage('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-hidden">
      {/* Backdrop */}
      <div
        className={`t-backdrop ${stateClassName} fixed inset-0 bg-neutral-950/60 backdrop-blur-xs`}
        onClick={onClose}
      />

      {/* Modal Card */}
      <div
        className={`t-modal ${stateClassName} relative w-full max-w-xl max-h-[92vh] flex flex-col bg-background rounded-2xl border border-gray-200/90 dark:border-gray-700/80 shadow-2xl p-5 sm:p-7 z-10 overflow-hidden`}
        role="dialog"
        aria-modal="true"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 p-2 rounded-xl text-gray-400 hover:text-ink hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors z-20"
          title="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Step Content with cross-blur step transition */}
        <div key={step} className="t-step-panel flex-1 overflow-y-auto pr-0.5">
          {step === 'upload' && (
            <UploadStep onFileSelected={handleFileSelected} onCancel={onClose} />
          )}

          {step === 'parsing' && (
            <ParsingStep
              fileName={selectedFileName}
              progressState={progressState}
            />
          )}

          {step === 'warning' && parseResult?.documentValidation && (
            <ValidationWarningStep
              validation={parseResult.documentValidation}
              fileName={selectedFileName}
              onProceed={() => setStep('review')}
              onBack={handleBackToUpload}
            />
          )}

          {step === 'review' && parseResult && (
            <ReviewStep
              parseResult={parseResult}
              onConfirmImport={handleConfirmImport}
              onBack={handleBackToUpload}
            />
          )}

          {step === 'error' && (
            <div className="text-center py-8 space-y-5">
              <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 text-red-600 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="serif-display text-2xl font-bold text-ink">
                  Unable to import resume
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto">
                  {errorMessage}
                </p>
              </div>
              <div className="flex justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleBackToUpload}
                  className="px-4 py-2 rounded-xl bg-ink text-background text-xs font-semibold hover:opacity-90 transition-opacity"
                >
                  Try Another File
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

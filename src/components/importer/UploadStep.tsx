import React, { useState, useRef, DragEvent, ChangeEvent } from 'react';
import { UploadCloud, FileText, X, AlertCircle, FileCode, CheckCircle2 } from 'lucide-react';
import { validateResumeFile } from '../../features/importer/resumeImporter';
import { FileValidationResult } from '../../features/importer/types';
import { Button } from '../ui/Button';

interface UploadStepProps {
  onFileSelected: (file: File) => void;
  onCancel?: () => void;
}

export const UploadStep: React.FC<UploadStepProps> = ({ onFileSelected, onCancel }) => {
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validation, setValidation] = useState<FileValidationResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    const valResult = validateResumeFile(file);
    setValidation(valResult);
    if (valResult.isValid) {
      setSelectedFile(file);
    } else {
      setSelectedFile(null);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setValidation(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleProceed = () => {
    if (selectedFile && validation?.isValid) {
      onFileSelected(selectedFile);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Description */}
      <div className="text-center space-y-1.5">
        <h3 className="serif-display text-2xl font-bold text-ink">
          Import your existing resume
        </h3>
        <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
          Upload a PDF, DOCX, or .nresume file and we'll automatically turn it into an editable resume.
        </p>
      </div>

      {/* Upload Drag & Drop Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all duration-200 ${
          dragOver
            ? 'border-orange-500 bg-orange-50/50 dark:bg-orange-950/20'
            : selectedFile
            ? 'border-gray-300 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-800/40'
            : 'border-gray-200 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600 bg-background'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.nresume,.json,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/json"
          onChange={handleInputChange}
          className="hidden"
        />

        {!selectedFile ? (
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-950/50 border border-orange-200/80 flex items-center justify-center text-orange-600">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">
                Upload your resume
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                PDF, DOCX, or .nresume · Max 10 MB
              </p>
            </div>
            <button
              type="button"
              className="px-4 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-xs font-semibold text-ink transition-colors"
            >
              Choose File
            </button>
          </div>
        ) : (
          <div
            className="flex items-center justify-between p-3 rounded-xl bg-background border border-gray-200 dark:border-gray-700 shadow-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-orange-50 dark:bg-orange-950/40 border border-orange-200/60 flex items-center justify-center text-orange-600 shrink-0">
                {validation?.fileType === 'pdf' ? (
                  <FileText className="w-5 h-5" />
                ) : (
                  <FileCode className="w-5 h-5" />
                )}
              </div>
              <div className="text-left min-w-0">
                <p className="text-xs font-semibold text-ink truncate">
                  {selectedFile.name}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] font-mono text-gray-400">
                    {validation?.fileSizeFormatted}
                  </span>
                  <span className="text-[10px] uppercase font-mono font-bold text-orange-600 bg-orange-50 dark:bg-orange-950/50 px-1.5 py-0.2 rounded">
                    {validation?.fileType?.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRemoveFile}
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
              title="Remove selected file"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Validation Error Banner */}
      {validation && !validation.isValid && (
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>{validation.error}</p>
        </div>
      )}

      {/* Privacy Guarantee Note */}
      <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
        <CheckCircle2 className="w-3.5 h-3.5 text-green-600 shrink-0" />
        <span>100% Client-side processing — your resume never leaves your browser.</span>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-2">
        {onCancel ? (
          <Button variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        ) : (
          <div />
        )}
        <Button
          variant="primary"
          size="md"
          disabled={!selectedFile || !validation?.isValid}
          onClick={handleProceed}
        >
          Parse & Review Resume →
        </Button>
      </div>
    </div>
  );
};

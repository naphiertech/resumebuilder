import React, { useMemo, useState } from 'react';
import { pdf } from '@react-pdf/renderer';
import { saveAs } from 'file-saver';
import { FileText, FileCode, Download, Loader2, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { SuccessCheckIcon } from '../ui/MotionPrimitives';
import { useResumeStore } from '../../features/resume/store/resumeStore';
import { getTemplate } from '../../templates/registry';
import { PAPER_SIZE_LIST, getPaperSizeSpec } from '../../features/resume/utils/paperSize';
import { validateResumeData } from '../../features/resume/utils/validation';
import {
  createResumeSnapshot,
  embedResumeSnapshotInPdf,
  embedResumeSnapshotInDocx,
  exportNativeProjectFile,
} from '../../features/portability';

export const ExportModal: React.FC = () => {
  const {
    resumeData,
    activeTemplateId,
    theme,
    paperSize,
    setPaperSize,
    allowedWords,
    allowValidationWord,
    setActiveMobileTab,
    exportModalOpen,
    setExportModalOpen,
  } = useResumeStore();
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);
  const [isExportingNative, setIsExportingNative] = useState(false);
  const [lastExported, setLastExported] = useState<'pdf' | 'docx' | 'nresume' | null>(null);

  const template = getTemplate(activeTemplateId);
  const paperSpec = getPaperSizeSpec(paperSize);
  const validationSummary = useMemo(
    () => validateResumeData(resumeData, activeTemplateId, allowedWords),
    [resumeData, activeTemplateId, allowedWords]
  );
  const hasValidationErrors = !validationSummary.isValid;

  const jumpToSection = (sectionId: string) => {
    const domIdMap: Record<string, string> = {
      personal: 'section-personal-info',
      workExperience: 'section-work-experience',
      characterReferences: 'section-character-references',
    };
    const targetId = domIdMap[sectionId] || `section-${sectionId}`;
    setActiveMobileTab('editor');
    setExportModalOpen(false);
    window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  };

  const baseFilename = resumeData.personalInfo.fullName
    ? `${resumeData.personalInfo.fullName.trim().toLowerCase().replace(/[^a-z0-9]+/gi, '_')}_resume`
    : activeTemplateId === 'professional-standard'
    ? 'professional_resume'
    : 'developer_resume';

  const handleExportPdf = async () => {
    if (hasValidationErrors) return;
    try {
      setIsExportingPdf(true);
      setLastExported(null);
      const pdfDoc = template.generatePdfDocument(resumeData, { paperSize });
      const rawBlob = await pdf(pdfDoc).toBlob();

      // Create and embed canonical ResumeSnapshot
      const snapshot = await createResumeSnapshot(resumeData, {
        templateId: activeTemplateId,
        templateSettings: { paperSize },
        theme,
      });
      const finalPdfBlob = await embedResumeSnapshotInPdf(rawBlob, snapshot);

      saveAs(finalPdfBlob, `${baseFilename}.pdf`);
      setLastExported('pdf');
    } catch (err) {
      console.error('Failed to export PDF:', err);
      alert('An error occurred while generating the PDF document.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportDocx = async () => {
    if (hasValidationErrors) return;
    try {
      setIsExportingDocx(true);
      setLastExported(null);
      const rawBlob = await template.generateDocxDocument(resumeData, { paperSize });

      // Create and embed canonical ResumeSnapshot
      const snapshot = await createResumeSnapshot(resumeData, {
        templateId: activeTemplateId,
        templateSettings: { paperSize },
        theme,
      });
      const finalDocxBlob = await embedResumeSnapshotInDocx(rawBlob, snapshot);

      saveAs(finalDocxBlob, `${baseFilename}.docx`);
      setLastExported('docx');
    } catch (err) {
      console.error('Failed to export DOCX:', err);
      alert('An error occurred while generating the Word document.');
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handleExportNative = async () => {
    if (hasValidationErrors) return;
    try {
      setIsExportingNative(true);
      setLastExported(null);
      const blob = await exportNativeProjectFile(resumeData, {
        templateId: activeTemplateId,
        templateSettings: { paperSize },
        theme,
      });
      saveAs(blob, `${baseFilename}.nresume`);
      setLastExported('nresume');
    } catch (err) {
      console.error('Failed to export .nresume:', err);
      alert('An error occurred while generating the project file.');
    } finally {
      setIsExportingNative(false);
    }
  };

  return (
    <Modal
      isOpen={exportModalOpen}
      onClose={() => setExportModalOpen(false)}
      title="Export Resume"
      subtitle={`Format: ${template.name} — Choose paper size and file type`}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        {/* Paper Size Selector */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-gray-500 font-semibold">
              Paper Size
            </span>
            <span className="font-mono text-[10px] text-gray-500">
              {paperSpec.name} ({paperSpec.dimensionsLabel})
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {PAPER_SIZE_LIST.map((spec) => {
              const isSelected = spec.id === paperSpec.id;
              const tag =
                spec.id === 'a4' ? 'Default' : spec.id === 'long' ? 'PH Bond' : null;
              return (
                <button
                  key={spec.id}
                  type="button"
                  data-paper-size={spec.id}
                  aria-pressed={isSelected}
                  onClick={() => setPaperSize(spec.id)}
                  className={`text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-ink ring-1 ring-ink bg-ink/5 dark:bg-gray-100/80 text-ink'
                      : 'border-gray-200 hover:border-gray-400 bg-gray-50/50 dark:bg-gray-100/30 text-ink'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-semibold truncate">{spec.name}</span>
                    {tag && (
                      <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded bg-gray-200/70 text-gray-600 shrink-0">
                        {tag}
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-[10px] text-gray-500 mt-0.5">
                    {spec.dimensionsLabel}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {hasValidationErrors && (
          <div
            role="alert"
            className="p-3 rounded-xl border border-red-300 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 space-y-2"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-red-800 dark:text-red-300">
                  Fix {validationSummary.errorCount} validation{' '}
                  {validationSummary.errorCount === 1 ? 'issue' : 'issues'} before exporting
                </p>
                <p className="text-[11px] text-red-700/90 dark:text-red-300/80 mt-0.5">
                  Remove gibberish text or correct invalid numbers, emails, dates, and URLs.
                </p>
              </div>
            </div>
            <ul className="space-y-1 max-h-28 overflow-y-auto pr-1">
              {validationSummary.issues.slice(0, 6).map((issue, idx) => (
                <li key={`${issue.sectionId}-${issue.fieldId}-${idx}`} className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => jumpToSection(issue.sectionId)}
                    className="flex-1 min-w-0 text-left text-[11px] px-2 py-1 rounded bg-background/80 hover:bg-background border border-red-200/70 dark:border-red-900/50 text-ink flex items-center justify-between gap-2 transition-colors"
                  >
                    <span className="truncate">
                      <span className="font-semibold">{issue.sectionTitle}</span> · {issue.fieldLabel}:{' '}
                      <span className="text-red-600 dark:text-red-400">{issue.message}</span>
                    </span>
                    <span className="font-mono text-[9px] uppercase text-gray-500 shrink-0">Fix</span>
                  </button>
                  {issue.allowableWord && (
                    <button
                      type="button"
                      onClick={() => allowValidationWord(issue.allowableWord!)}
                      className="font-mono text-[9.5px] px-2 py-1 rounded border border-red-200 dark:border-red-900/60 bg-background hover:border-ink text-ink shrink-0 transition-colors"
                    >
                      Allow "{issue.allowableWord}"
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="space-y-3">
          {/* PDF Option Card */}
        <div
          aria-disabled={hasValidationErrors}
          onClick={!hasValidationErrors && !isExportingPdf && !isExportingDocx ? handleExportPdf : undefined}
          className={`t-card-hover group relative flex items-start gap-3.5 p-3.5 border border-gray-200 bg-gray-50/50 dark:bg-gray-100/40 rounded-xl ${
            hasValidationErrors
              ? 'opacity-50 pointer-events-none cursor-not-allowed'
              : 'hover:border-ink/70 dark:hover:border-neutral-400 cursor-pointer active:scale-[0.99]'
          }`}
        >
          <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 flex items-center justify-center shrink-0 border border-red-200/60 dark:border-red-900/40">
            <FileText className="w-5 h-5" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-ink">PDF Document</h4>
              <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded bg-gray-200/70 text-gray-600">
                .pdf
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
              Print-ready vector PDF formatted for {paperSpec.name} ({paperSpec.dimensionsLabel}) with selectable text and clickable links.
            </p>
          </div>

          <div className="shrink-0 self-center w-5 h-5 flex items-center justify-center">
            {isExportingPdf ? (
              <Loader2 className="w-4 h-4 text-gray-500 animate-spin" />
            ) : lastExported === 'pdf' ? (
              <SuccessCheckIcon active={true} className="w-4 h-4 text-green-600" />
            ) : (
              <Download className="w-4 h-4 text-gray-400 group-hover:text-ink transition-colors" />
            )}
          </div>
        </div>

        {/* DOCX Option Card */}
        <div
          aria-disabled={hasValidationErrors}
          onClick={!hasValidationErrors && !isExportingPdf && !isExportingDocx ? handleExportDocx : undefined}
          className={`t-card-hover group relative flex items-start gap-3.5 p-3.5 border border-gray-200 bg-gray-50/50 dark:bg-gray-100/40 rounded-xl ${
            hasValidationErrors
              ? 'opacity-50 pointer-events-none cursor-not-allowed'
              : 'hover:border-ink/70 dark:hover:border-neutral-400 cursor-pointer active:scale-[0.99]'
          }`}
        >
          <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-200/60 dark:border-blue-900/40">
            <FileCode className="w-5 h-5" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-ink">Microsoft Word</h4>
              <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded bg-gray-200/70 text-gray-600">
                .docx
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
              Native editable Word document ({paperSpec.name}) with real paragraphs, tab stops, bullet lists, and clickable links.
            </p>
          </div>

          <div className="shrink-0 self-center w-5 h-5 flex items-center justify-center">
            {isExportingDocx ? (
              <Loader2 className="w-4 h-4 text-gray-500 animate-spin" />
            ) : lastExported === 'docx' ? (
              <SuccessCheckIcon active={true} className="w-4 h-4 text-green-600" />
            ) : (
              <Download className="w-4 h-4 text-gray-400 group-hover:text-ink transition-colors" />
            )}
          </div>
        </div>

        {/* Native .nresume Backup Option Card */}
        <div
          aria-disabled={hasValidationErrors}
          onClick={!hasValidationErrors && !isExportingPdf && !isExportingDocx && !isExportingNative ? handleExportNative : undefined}
          className={`t-card-hover group relative flex items-start gap-3.5 p-3.5 border border-gray-200 bg-gray-50/50 dark:bg-gray-100/40 rounded-xl ${
            hasValidationErrors
              ? 'opacity-50 pointer-events-none cursor-not-allowed'
              : 'hover:border-ink/70 dark:hover:border-neutral-400 cursor-pointer active:scale-[0.99]'
          }`}
        >
          <div className="w-10 h-10 rounded-lg bg-orange-100 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 flex items-center justify-center shrink-0 border border-orange-200/60 dark:border-orange-900/40">
            <ShieldCheck className="w-5 h-5" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-ink">Native Project Backup</h4>
              <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded bg-orange-200/70 text-orange-800 font-bold">
                .nresume
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
              100% lossless project file preserving all custom sections, dates, and settings.
            </p>
          </div>

          <div className="shrink-0 self-center w-5 h-5 flex items-center justify-center">
            {isExportingNative ? (
              <Loader2 className="w-4 h-4 text-gray-500 animate-spin" />
            ) : lastExported === 'nresume' ? (
              <SuccessCheckIcon active={true} className="w-4 h-4 text-green-600" />
            ) : (
              <Download className="w-4 h-4 text-gray-400 group-hover:text-ink transition-colors" />
            )}
          </div>
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
          <ShieldCheck className="w-3.5 h-3.5 text-green-600 shrink-0" />
          <span>Includes embedded lossless recovery data</span>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setExportModalOpen(false)}>
          Close
        </Button>
      </div>
    </Modal>
  );
};

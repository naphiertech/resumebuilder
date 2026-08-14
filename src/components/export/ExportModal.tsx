import React, { useState } from 'react';
import { pdf } from '@react-pdf/renderer';
import { saveAs } from 'file-saver';
import { FileText, FileCode, Download, Loader2, Check } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useResumeStore } from '../../features/resume/store/resumeStore';
import { getTemplate } from '../../templates/registry';

export const ExportModal: React.FC = () => {
  const { resumeData, exportModalOpen, setExportModalOpen } = useResumeStore();
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);
  const [lastExported, setLastExported] = useState<'pdf' | 'docx' | null>(null);

  const template = getTemplate('developer');

  const baseFilename = resumeData.personalInfo.fullName
    ? `${resumeData.personalInfo.fullName.trim().toLowerCase().replace(/[^a-z0-9]+/gi, '_')}_resume`
    : 'developer_resume';

  const handleExportPdf = async () => {
    try {
      setIsExportingPdf(true);
      setLastExported(null);
      const pdfDoc = template.generatePdfDocument(resumeData);
      const blob = await pdf(pdfDoc).toBlob();
      saveAs(blob, `${baseFilename}.pdf`);
      setLastExported('pdf');
    } catch (err) {
      console.error('Failed to export PDF:', err);
      alert('An error occurred while generating the PDF document.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportDocx = async () => {
    try {
      setIsExportingDocx(true);
      setLastExported(null);
      const blob = await template.generateDocxDocument(resumeData);
      saveAs(blob, `${baseFilename}.docx`);
      setLastExported('docx');
    } catch (err) {
      console.error('Failed to export DOCX:', err);
      alert('An error occurred while generating the Word document.');
    } finally {
      setIsExportingDocx(false);
    }
  };

  return (
    <Modal
      isOpen={exportModalOpen}
      onClose={() => setExportModalOpen(false)}
      title="Export Resume"
      subtitle="Select your preferred format for download"
      maxWidth="max-w-md"
    >
      <div className="space-y-3">
        {/* PDF Option Card */}
        <div
          onClick={!isExportingPdf && !isExportingDocx ? handleExportPdf : undefined}
          className="group relative flex items-start gap-3.5 p-3.5 border border-gray-200 hover:border-ink/70 dark:hover:border-neutral-400 bg-gray-50/50 dark:bg-gray-100/40 rounded-xl cursor-pointer transition-all duration-150 active:scale-[0.99]"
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
              Print-ready vector PDF document matching the exact A4 layout with selectable text.
            </p>
          </div>

          <div className="shrink-0 self-center">
            {isExportingPdf ? (
              <Loader2 className="w-4 h-4 text-gray-500 animate-spin" />
            ) : lastExported === 'pdf' ? (
              <Check className="w-4 h-4 text-green-600" />
            ) : (
              <Download className="w-4 h-4 text-gray-400 group-hover:text-ink transition-colors" />
            )}
          </div>
        </div>

        {/* DOCX Option Card */}
        <div
          onClick={!isExportingPdf && !isExportingDocx ? handleExportDocx : undefined}
          className="group relative flex items-start gap-3.5 p-3.5 border border-gray-200 hover:border-ink/70 dark:hover:border-neutral-400 bg-gray-50/50 dark:bg-gray-100/40 rounded-xl cursor-pointer transition-all duration-150 active:scale-[0.99]"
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
              Native editable Word document with real paragraphs, tab stops, and bullet lists.
            </p>
          </div>

          <div className="shrink-0 self-center">
            {isExportingDocx ? (
              <Loader2 className="w-4 h-4 text-gray-500 animate-spin" />
            ) : lastExported === 'docx' ? (
              <Check className="w-4 h-4 text-green-600" />
            ) : (
              <Download className="w-4 h-4 text-gray-400 group-hover:text-ink transition-colors" />
            )}
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-gray-200 flex justify-end">
        <Button variant="ghost" size="sm" onClick={() => setExportModalOpen(false)}>
          Close
        </Button>
      </div>
    </Modal>
  );
};

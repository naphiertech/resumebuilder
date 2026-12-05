import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Sparkles, 
  ChevronDown, 
  ChevronRight, 
  Briefcase, 
  GraduationCap, 
  Code, 
  User, 
  ListChecks,
  HelpCircle,
  Check,
  FileText,
  Layers,
  Users,
  ShieldCheck
} from 'lucide-react';
import { ImportParseResult, NeedsReviewItem } from '../../features/importer/types';
import {
  ResumeData,
  EducationEntry,
  WorkExperienceEntry,
  ProjectEntry,
  ActivityEntry,
  CharacterReferenceEntry,
} from '../../features/resume/types/resume';
import { getTemplate } from '../../templates/registry';
import { Button } from '../ui/Button';

interface ReviewStepProps {
  parseResult: ImportParseResult;
  onConfirmImport: (finalData: ResumeData) => void;
  onBack: () => void;
}

export const ReviewStep: React.FC<ReviewStepProps> = ({
  parseResult,
  onConfirmImport,
  onBack,
}) => {
  const [stagedResumeData, setStagedResumeData] = useState<ResumeData>(
    JSON.parse(JSON.stringify(parseResult.resumeData))
  );
  const [reviewItems, setReviewItems] = useState<NeedsReviewItem[]>(
    parseResult.needsReviewItems || []
  );
  const [activeTab, setActiveTab] = useState<'structured' | 'source'>('structured');

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    needsReview: true,
    personal: true,
    workExperience: true,
    education: true,
    projects: true,
  });

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAction = (item: NeedsReviewItem, actionId: string) => {
    const updatedData: ResumeData = { ...stagedResumeData };

    if (actionId === 'keep_skill' || actionId === 'move_to_skills' || actionId === 'add_to_skills') {
      const currentSkills = updatedData.additional.technicalSkills || '';
      if (!currentSkills.includes(item.originalText)) {
        updatedData.additional.technicalSkills = currentSkills
          ? `${currentSkills}\n${item.originalText}`
          : item.originalText;
      }
    } else if (actionId === 'exclude') {
      const customSections = { ...(updatedData.customSections || {}) };
      for (const key of Object.keys(customSections)) {
        if (customSections[key].title === item.originalText) {
          delete customSections[key];
        }
      }
      updatedData.customSections = customSections;
    }

    setStagedResumeData(updatedData);

    setReviewItems((prev) =>
      prev.map((r) => (r.id === item.id ? { ...r, appliedActionId: actionId } : r))
    );
  };

  const unresolvedReviewCount = reviewItems.filter((r) => !r.appliedActionId).length;

  const coveragePercent = parseResult.coverageAudit
    ? Math.round(parseResult.coverageAudit.coverageRatio * 100)
    : 100;

  const renderSectionAccordion = (sectionId: string, index: number) => {
    // 1. Personal Information
    if (sectionId === 'personal') {
      const isExpanded = !!expandedSections.personal;
      const conf = parseResult.sectionConfidence.find((s) => s.sectionType === 'personal');
      return (
        <div key="sec-personal" className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-background">
          <button
            type="button"
            onClick={() => toggleSection('personal')}
            className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-gray-400">0{index + 1}</span>
              <User className="w-4 h-4 text-orange-600" />
              <span className="text-xs font-bold text-ink uppercase">Personal Information</span>
              <span className="text-[10px] font-mono text-green-600 bg-green-50 dark:bg-green-950/50 px-1.5 py-0.2 rounded font-semibold">
                ✓ {conf?.confidenceScore || 98}% Confidence
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-gray-400">
                {stagedResumeData.personalInfo.fullName || 'Name missing'}
              </span>
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              )}
            </div>
          </button>

          {isExpanded && (
            <div className="p-3 pt-0 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-600 dark:text-gray-400 grid grid-cols-1 sm:grid-cols-2 gap-2 bg-gray-50/50 dark:bg-gray-900/20">
              <div>
                <span className="text-[10px] font-mono text-gray-400 block">Full Name</span>
                <span className="font-medium text-ink">{stagedResumeData.personalInfo.fullName || '—'}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-gray-400 block">Email</span>
                <span className="font-medium text-ink">{stagedResumeData.personalInfo.email || '—'}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-gray-400 block">Phone</span>
                <span className="font-medium text-ink">{stagedResumeData.personalInfo.phone || '—'}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-gray-400 block">Location</span>
                <span className="font-medium text-ink">{stagedResumeData.personalInfo.location || '—'}</span>
              </div>
            </div>
          )}
        </div>
      );
    }

    // 2. Education
    if (sectionId === 'education') {
      const isExpanded = !!expandedSections.education;
      const conf = parseResult.sectionConfidence.find((s) => s.sectionType === 'education');
      return (
        <div key="sec-education" className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-background">
          <button
            type="button"
            onClick={() => toggleSection('education')}
            className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-gray-400">0{index + 1}</span>
              <GraduationCap className="w-4 h-4 text-orange-600" />
              <span className="text-xs font-bold text-ink uppercase">Education</span>
              <span className="text-[10px] font-mono text-green-600 bg-green-50 dark:bg-green-950/50 px-1.5 py-0.2 rounded font-semibold">
                ✓ {conf?.confidenceScore || 98}% Confidence
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">
                {stagedResumeData.education.length} {stagedResumeData.education.length === 1 ? 'entry' : 'entries'}
              </span>
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              )}
            </div>
          </button>

          {isExpanded && (
            <div className="p-3 pt-0 border-t border-gray-100 dark:border-gray-800 space-y-2 bg-gray-50/50 dark:bg-gray-900/20 text-xs">
              {stagedResumeData.education.map((edu: EducationEntry) => (
                <div key={edu.id} className="p-2 rounded-lg bg-background border border-gray-200/70">
                  <div className="flex justify-between items-baseline">
                    <p className="font-semibold text-ink">{edu.degree}</p>
                    <span className="text-[10px] font-mono text-gray-400">{edu.year || ''}</span>
                  </div>
                  <p className="text-[11px] text-gray-500">{edu.institution}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    // 3. Work Experience
    if (sectionId === 'workExperience') {
      const isExpanded = !!expandedSections.workExperience;
      const conf = parseResult.sectionConfidence.find((s) => s.sectionType === 'workExperience');
      return (
        <div key="sec-workExperience" className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-background">
          <button
            type="button"
            onClick={() => toggleSection('workExperience')}
            className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-gray-400">0{index + 1}</span>
              <Briefcase className="w-4 h-4 text-orange-600" />
              <span className="text-xs font-bold text-ink uppercase">Work Experience</span>
              <span className="text-[10px] font-mono text-green-600 bg-green-50 dark:bg-green-950/50 px-1.5 py-0.2 rounded font-semibold">
                ✓ {conf?.confidenceScore || 98}% Confidence
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">
                {stagedResumeData.workExperience.length} {stagedResumeData.workExperience.length === 1 ? 'position' : 'positions'}
              </span>
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              )}
            </div>
          </button>

          {isExpanded && (
            <div className="p-3 pt-0 border-t border-gray-100 dark:border-gray-800 space-y-2 bg-gray-50/50 dark:bg-gray-900/20 text-xs">
              {stagedResumeData.workExperience.map((work: WorkExperienceEntry) => (
                <div key={work.id} className="p-2 rounded-lg bg-background border border-gray-200/70">
                  <div className="flex justify-between items-start">
                    <p className="font-semibold text-ink">{work.position}</p>
                    <span className="text-[10px] font-mono text-gray-400">
                      {work.startDate || '—'} – {work.isCurrent ? 'Present' : work.endDate || '—'}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500">{work.company}</p>
                  <p className="text-[10px] text-gray-400 mt-1">
                    {work.highlights.filter(Boolean).length} bullet highlights extracted
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    // 4. Projects
    if (sectionId === 'projects') {
      const isExpanded = !!expandedSections.projects;
      const conf = parseResult.sectionConfidence.find((s) => s.sectionType === 'projects');
      return (
        <div key="sec-projects" className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-background">
          <button
            type="button"
            onClick={() => toggleSection('projects')}
            className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-gray-400">0{index + 1}</span>
              <Code className="w-4 h-4 text-orange-600" />
              <span className="text-xs font-bold text-ink uppercase">Projects</span>
              <span className="text-[10px] font-mono text-green-600 bg-green-50 dark:bg-green-950/50 px-1.5 py-0.2 rounded font-semibold">
                ✓ {conf?.confidenceScore || 98}% Confidence
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">
                {stagedResumeData.projects.length} {stagedResumeData.projects.length === 1 ? 'project' : 'projects'}
              </span>
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              )}
            </div>
          </button>

          {isExpanded && (
            <div className="p-3 pt-0 border-t border-gray-100 dark:border-gray-800 space-y-2 bg-gray-50/50 dark:bg-gray-900/20 text-xs">
              {stagedResumeData.projects.map((proj: ProjectEntry) => (
                <div key={proj.id} className="p-2 rounded-lg bg-background border border-gray-200/70">
                  <p className="font-semibold text-ink">{proj.name} {proj.type ? `(${proj.type})` : ''}</p>
                  <p className="text-[10px] text-gray-400">{proj.highlights.filter(Boolean).length} bullet highlights</p>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    // 5. Activities
    if (sectionId === 'activities') {
      const isExpanded = !!expandedSections.activities;
      return (
        <div key="sec-activities" className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-background">
          <button
            type="button"
            onClick={() => toggleSection('activities')}
            className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-gray-400">0{index + 1}</span>
              <ListChecks className="w-4 h-4 text-orange-600" />
              <span className="text-xs font-bold text-ink uppercase">Activities</span>
              <span className="text-[10px] font-mono text-green-600 bg-green-50 dark:bg-green-950/50 px-1.5 py-0.2 rounded font-semibold">
                ✓ High confidence
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">
                {stagedResumeData.activities.length} entries
              </span>
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              )}
            </div>
          </button>

          {isExpanded && (
            <div className="p-3 pt-0 border-t border-gray-100 dark:border-gray-800 space-y-2 bg-gray-50/50 dark:bg-gray-900/20 text-xs">
              {stagedResumeData.activities.map((act: ActivityEntry) => (
                <div key={act.id} className="p-2 rounded-lg bg-background border border-gray-200/70">
                  <p className="font-semibold text-ink">{act.role} — {act.organization}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    // 5b. Character References
    if (sectionId === 'characterReferences') {
      const refs = stagedResumeData.characterReferences || [];
      const isExpanded = !!expandedSections.characterReferences;
      return (
        <div key="sec-characterReferences" className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-background">
          <button
            type="button"
            onClick={() => toggleSection('characterReferences')}
            className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-gray-400">0{index + 1}</span>
              <Users className="w-4 h-4 text-orange-600" />
              <span className="text-xs font-bold text-ink uppercase">Character References</span>
              <span className="text-[10px] font-mono text-green-600 bg-green-50 dark:bg-green-950/50 px-1.5 py-0.2 rounded font-semibold">
                ✓ High confidence
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">
                {refs.length} {refs.length === 1 ? 'reference' : 'references'}
              </span>
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              )}
            </div>
          </button>

          {isExpanded && (
            <div className="p-3 pt-0 border-t border-gray-100 dark:border-gray-800 space-y-2 bg-gray-50/50 dark:bg-gray-900/20 text-xs">
              {refs.map((ref: CharacterReferenceEntry) => (
                <div key={ref.id} className="p-2 rounded-lg bg-background border border-gray-200/70">
                  <p className="font-semibold text-ink">{ref.fullName}</p>
                  <p className="text-[11px] text-gray-500">
                    {[ref.position, ref.company].filter(Boolean).join(', ')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    // 6. Custom Section (Technical Skills, Certifications, Achievements, Publications, etc.)
    const custom = stagedResumeData.customSections?.[sectionId];
    if (custom) {
      const isExpanded = !!expandedSections[custom.id];
      const countLabel = custom.title.toUpperCase().includes('SKILL') 
        ? `${custom.entries.length} categories` 
        : `${custom.entries.length} items`;

      return (
        <div key={custom.id} className="border border-orange-200 dark:border-orange-900/60 rounded-xl overflow-hidden bg-orange-50/30 dark:bg-orange-950/20">
          <button
            type="button"
            onClick={() => toggleSection(custom.id)}
            className="w-full flex items-center justify-between p-3 text-left hover:bg-orange-50/60 dark:hover:bg-orange-950/40 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-gray-400">0{index + 1}</span>
              <Sparkles className="w-4 h-4 text-orange-600" />
              <span className="text-xs font-bold text-orange-700 dark:text-orange-300 uppercase">
                {custom.title}
              </span>
              <span className="text-[10px] font-mono text-amber-600 bg-amber-50 dark:bg-amber-950/50 px-1.5 py-0.2 rounded font-semibold">
                ✓ Preserved Custom
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-orange-100/70 dark:bg-orange-900/40 text-orange-800 dark:text-orange-200">
                {countLabel}
              </span>
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-orange-600" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-orange-600" />
              )}
            </div>
          </button>

          {isExpanded && (
            <div className="p-3 pt-0 border-t border-orange-200/60 dark:border-orange-900/40 space-y-2 text-xs">
              {custom.entries.map((entry) => {
                const cat = entry.values.category ? String(entry.values.category) : '';
                const sk = entry.values.skills ? String(entry.values.skills) : '';
                const title = entry.values.title ? String(entry.values.title) : '';
                const date = entry.values.date ? String(entry.values.date) : '';

                return (
                  <div key={entry.id} className="p-2 rounded-lg bg-background border border-orange-200/70">
                    {cat && sk ? (
                      <div>
                        <p className="font-bold text-ink">{cat}</p>
                        <p className="text-[11px] text-gray-600 dark:text-gray-300 mt-0.5">{sk}</p>
                      </div>
                    ) : (
                      <div className="flex justify-between items-baseline">
                        <p className="font-semibold text-ink">{title}</p>
                        {date && <span className="text-[10px] font-mono text-gray-400">{date}</span>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="flex flex-col h-full max-h-[82vh] space-y-4">
      {/* Title & Description */}
      <div className="text-center space-y-1 shrink-0">
        <h3 className="serif-display text-2xl font-bold text-ink">
          Review Imported Resume
        </h3>
        <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
          Universal layout reconstructed and logical section sequence preserved.
        </p>
      </div>

      {/* Summary Scoreboard Bar: Four-Factor Confidence Model or Verified Lossless Banner */}
      {parseResult.isApplicationRestore ? (
        <div className="p-3.5 bg-green-50/90 dark:bg-green-950/40 rounded-xl border border-green-200 dark:border-green-800/80 space-y-2 shrink-0 text-left">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
              <span className="text-xs font-bold text-green-950 dark:text-green-100 uppercase tracking-wide">
                Naphix Resume Document Detected
              </span>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-green-200/80 dark:bg-green-900 text-green-800 dark:text-green-200">
              100% Exact Recovery
            </span>
          </div>
          <p className="text-xs text-green-800 dark:text-green-300 leading-relaxed">
            Original structured resume data, custom sections, exact dates, and section sequence were recovered directly. Integrity verified with SHA-256.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-green-200/60 dark:border-green-900 text-[11px] font-mono text-green-700 dark:text-green-400">
            <span>
              Template:{' '}
              {parseResult.snapshotMetadata?.templateName
                ? getTemplate(parseResult.snapshotMetadata.templateName).name.toUpperCase()
                : 'DEVELOPER STANDARD'}
            </span>
            <span>•</span>
            <span>{stagedResumeData.sectionOrder.length} Sections</span>
            <span>•</span>
            <span>{parseResult.statistics.sourceFormat.toUpperCase()}</span>
          </div>
        </div>
      ) : (
        <div className="p-3 bg-gray-50/80 dark:bg-gray-800/60 rounded-xl border border-gray-200/80 dark:border-gray-700/80 space-y-2.5 shrink-0">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs font-mono">
            <div className="p-2 rounded-lg bg-background border border-gray-200/70 dark:border-gray-700/60">
              <span className="text-[10px] text-gray-400 block uppercase">Resume Detection</span>
              <span className="font-bold text-ink text-sm">
                {parseResult.statistics.fourFactorConfidence?.resumeDetection ?? parseResult.statistics.confidenceScore}%
              </span>
            </div>

            <div className="p-2 rounded-lg bg-background border border-gray-200/70 dark:border-gray-700/60">
              <span className="text-[10px] text-gray-400 block uppercase">Layout Structure</span>
              <span className="font-bold text-ink text-sm">
                {parseResult.statistics.fourFactorConfidence?.layoutUnderstanding ?? 95}%
              </span>
            </div>

            <div className="p-2 rounded-lg bg-background border border-gray-200/70 dark:border-gray-700/60">
              <span className="text-[10px] text-gray-400 block uppercase">Field Extraction</span>
              <span className="font-bold text-ink text-sm">
                {parseResult.statistics.fourFactorConfidence?.fieldExtraction ?? 92}%
              </span>
            </div>

            <div className="p-2 rounded-lg bg-background border border-gray-200/70 dark:border-gray-700/60">
              <span className="text-[10px] text-gray-400 block uppercase">Content Preserved</span>
              <span className="font-bold text-green-600 dark:text-green-400 text-sm">
                {parseResult.statistics.fourFactorConfidence?.contentPreservation ?? coveragePercent}%
              </span>
            </div>
          </div>

          {/* Layout & Total items tag */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-gray-500 pt-0.5 border-t border-gray-200/60 dark:border-gray-700/60">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
              <span>
                {stagedResumeData.sectionOrder.filter((id) => id === 'personal' || (stagedResumeData as any)[id]?.length > 0 || stagedResumeData.customSections?.[id]?.entries?.length > 0).length} sections · {parseResult.statistics.totalItems} items
              </span>
            </div>

            <span className="px-2 py-0.5 rounded bg-background border border-gray-200 text-gray-600 dark:text-gray-400 uppercase text-[10px]">
              {parseResult.statistics.layoutDetected || '1-Column'} · {parseResult.statistics.sourceFormat.toUpperCase()}
            </span>
          </div>
        </div>
      )}

      {/* View Switcher: Structured Result vs Source Text Inspector */}
      <div className="flex items-center justify-center gap-1 border-b border-gray-200 dark:border-gray-700 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('structured')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'structured'
              ? 'bg-orange-50 dark:bg-orange-950/40 text-orange-600 border border-orange-200 dark:border-orange-900/60'
              : 'text-gray-500 hover:text-ink'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Structured Sections
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('source')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'source'
              ? 'bg-orange-50 dark:bg-orange-950/40 text-orange-600 border border-orange-200 dark:border-orange-900/60'
              : 'text-gray-500 hover:text-ink'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          Source Inspector
        </button>
      </div>

      {/* Scrollable Middle Area */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {activeTab === 'source' ? (
          <div className="p-3 bg-gray-50 dark:bg-gray-900/40 rounded-xl border border-gray-200 font-mono text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed max-h-[50vh] overflow-y-auto">
            <div className="pb-2 mb-2 border-b border-gray-200 text-gray-400 text-[11px] flex justify-between">
              <span>RAW SOURCE EXTRACTED TEXT</span>
              <span>{parseResult.rawText.length} characters</span>
            </div>
            {parseResult.rawText}
          </div>
        ) : (
          <>
            {/* Interactive "Needs Review" Cards if any */}
            {reviewItems.length > 0 && (
              <div className="border border-amber-300 dark:border-amber-900/80 rounded-xl overflow-hidden bg-amber-50/40 dark:bg-amber-950/20">
                <button
                  type="button"
                  onClick={() => toggleSection('needsReview')}
                  className="w-full flex items-center justify-between p-3 text-left hover:bg-amber-50/70 dark:hover:bg-amber-950/40 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-amber-600" />
                    <span className="text-xs font-bold text-amber-900 dark:text-amber-200">
                      Needs Review ({reviewItems.length})
                    </span>
                    {unresolvedReviewCount === 0 && (
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-green-100 text-green-700 font-semibold">
                        ✓ All Resolved
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {expandedSections.needsReview ? (
                      <ChevronDown className="w-3.5 h-3.5 text-amber-600" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-amber-600" />
                    )}
                  </div>
                </button>

                {expandedSections.needsReview && (
                  <div className="p-3 pt-0 border-t border-amber-200 dark:border-amber-900/50 space-y-2.5 text-xs">
                    {reviewItems.map((item) => {
                      const isResolved = !!item.appliedActionId;

                      return (
                        <div
                          key={item.id}
                          className={`p-3 rounded-xl border transition-all ${
                            isResolved
                              ? 'bg-green-50/60 dark:bg-green-950/20 border-green-200 dark:border-green-900/50'
                              : 'bg-background border-amber-200/80 dark:border-amber-900/60 shadow-xs'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold text-ink text-xs font-mono">
                                "{item.originalText}"
                              </p>
                              <p className="text-[11px] text-gray-500 mt-0.5">
                                Detected as:{' '}
                                <span className="font-semibold text-orange-600 dark:text-orange-400 capitalize">
                                  {item.detectedType}
                                </span>{' '}
                                · {item.suggestedDestination}
                              </p>
                            </div>

                            <span
                              className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded shrink-0 ${
                                item.confidenceLevel === 'high'
                                  ? 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300'
                                  : item.confidenceLevel === 'medium'
                                  ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                                  : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                              }`}
                            >
                              {item.confidenceLevel === 'high'
                                ? 'High confidence'
                                : item.confidenceLevel === 'medium'
                                ? 'Medium confidence'
                                : 'Low confidence'}
                            </span>
                          </div>

                          {/* Quick Action Buttons */}
                          <div className="flex flex-wrap items-center gap-1.5 mt-2.5 pt-2 border-t border-gray-100 dark:border-gray-800">
                            {isResolved ? (
                              <div className="flex items-center gap-1 text-[11px] text-green-700 dark:text-green-400 font-medium">
                                <Check className="w-3.5 h-3.5" />
                                <span>
                                  Applied: {item.availableActions.find((a) => a.actionId === item.appliedActionId)?.label || 'Resolved'}
                                </span>
                              </div>
                            ) : (
                              item.availableActions.map((action) => (
                                <button
                                  key={action.actionId}
                                  type="button"
                                  onClick={() => handleAction(item, action.actionId)}
                                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-gray-200 dark:border-gray-700 hover:border-orange-500 hover:text-orange-600 bg-background hover:bg-orange-50/50 dark:hover:bg-orange-950/20 transition-colors"
                                >
                                  {action.label}
                                </button>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Dynamic Sections in SOURCE ORDER */}
            {stagedResumeData.sectionOrder.map((sectionId, index) =>
              renderSectionAccordion(sectionId, index)
            )}
          </>
        )}
      </div>

      {/* Sticky Action Buttons */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-200/80 shrink-0 bg-background">
        <Button variant="ghost" size="sm" onClick={onBack}>
          ← Try Another File
        </Button>
        <Button
          variant="primary"
          size="md"
          onClick={() => onConfirmImport(stagedResumeData)}
        >
          {parseResult.documentValidation?.tier === 'low'
            ? 'Import Anyway into Editor →'
            : 'Import Resume into Editor →'}
        </Button>
      </div>
    </div>
  );
};

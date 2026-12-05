import React from 'react';
import { Home, Phone, Mail, Linkedin, Globe } from 'lucide-react';
import {
  ResumeData,
  SectionId,
  TemplateId,
  DEFAULT_SECTION_ORDER,
  CustomSection,
} from '../../features/resume/types/resume';
import { formatResumeDate, formatResumeDateRange } from '../../features/resume/utils/dateUtils';
import { resolveSemanticHref } from '../../features/resume/utils/linkUtils';
import { sanitizePhotoDataUrl } from '../../features/resume/utils/photoUtils';

interface DeveloperTemplateProps {
  data: ResumeData;
  variant?: TemplateId;
}

export const DeveloperTemplate: React.FC<DeveloperTemplateProps> = ({
  data,
  variant = 'developer',
}) => {
  const {
    personalInfo,
    education,
    workExperience,
    projects,
    activities,
    additional,
    characterReferences,
    customSections,
  } = data;
  const sectionOrder = data.sectionOrder || DEFAULT_SECTION_ORDER;
  const isProfessionalStandard = variant === 'professional-standard';

  const contactParts: Array<{ key: string; text: string; href: string | null }> = [];
  if (personalInfo.location?.trim()) {
    contactParts.push({ key: 'location', text: personalInfo.location.trim(), href: null });
  }
  if (personalInfo.phone?.trim()) {
    const val = personalInfo.phone.trim();
    contactParts.push({ key: 'phone', text: val, href: resolveSemanticHref('phone', val) });
  }
  if (personalInfo.email?.trim()) {
    const val = personalInfo.email.trim();
    contactParts.push({ key: 'email', text: val, href: resolveSemanticHref('email', val) });
  }
  if (personalInfo.linkedin?.trim()) {
    const val = personalInfo.linkedin.trim();
    contactParts.push({ key: 'linkedin', text: val, href: resolveSemanticHref('url', val) });
  }
  if (personalInfo.github?.trim()) {
    const val = personalInfo.github.trim();
    contactParts.push({ key: 'github', text: val, href: resolveSemanticHref('url', val) });
  }

  const renderLinkOrText = (text: string, href: string | null, className = '') => {
    if (!href) {
      return className ? <span className={className}>{text}</span> : <>{text}</>;
    }
    const isHttp = /^https?:\/\//i.test(href);
    return (
      <a
        href={href}
        target={isHttp ? '_blank' : undefined}
        rel={isHttp ? 'noopener noreferrer' : undefined}
        className={`text-inherit no-underline hover:underline decoration-neutral-400 underline-offset-2 print:no-underline ${className}`}
      >
        {text}
      </a>
    );
  };

  const populatedReferences = (characterReferences || []).filter(
    (ref) =>
      ref.fullName?.trim() ||
      ref.position?.trim() ||
      ref.company?.trim() ||
      ref.phone?.trim() ||
      ref.email?.trim() ||
      ref.relationship?.trim()
  );

  const renderCustomSection = (section: CustomSection) => {
    if (!section || !section.entries || section.entries.length === 0) return null;

    return (
      <section key={section.id} className="mb-3.5">
        <h2 className="text-[13.5px] font-bold uppercase tracking-wider border-b border-black pb-[1px] mb-2 text-black">
          {section.title}
        </h2>
        <div className="space-y-2.5">
          {section.entries.map((entry) => {
            const categoryVal = entry.values['category'] !== undefined ? String(entry.values['category']) : '';
            const skillsVal = entry.values['skills'] !== undefined ? String(entry.values['skills']) : '';

            if (categoryVal && skillsVal) {
              return (
                <div key={entry.id} className="text-[12.5px] leading-snug">
                  <span className="font-bold text-black">{categoryVal.endsWith(':') ? categoryVal : `${categoryVal}:`} </span>
                  <span className="text-black">{skillsVal}</span>
                </div>
              );
            }

            const primaryField = section.fields[0];
            const dateField = section.fields.find((f) => f.type === 'date' || f.type === 'dateRange');
            const locationField = section.fields.find((f) => f.type === 'location');
            const secondaryField = section.fields.find(
              (f) =>
                f.id !== primaryField?.id &&
                f.id !== dateField?.id &&
                f.id !== locationField?.id &&
                (f.type === 'text' || f.type === 'url' || f.type === 'email' || f.type === 'tel' || f.type === 'number')
            );
            const extraLinkFields = section.fields.filter(
              (f) =>
                f.id !== primaryField?.id &&
                f.id !== secondaryField?.id &&
                (f.type === 'url' || f.type === 'email' || f.type === 'tel')
            );
            const textareaField = section.fields.find((f) => f.type === 'textarea');
            const bulletsField = section.fields.find((f) => f.type === 'bullets');

            const primaryVal = entry.values[primaryField?.id] !== undefined ? String(entry.values[primaryField.id]) : '';
            const rawDateVal = dateField && entry.values[dateField.id] !== undefined ? String(entry.values[dateField.id]) : '';
            const dateVal = dateField?.type === 'date' ? formatResumeDate(rawDateVal) : rawDateVal;
            const locationVal = locationField && entry.values[locationField.id] !== undefined ? String(entry.values[locationField.id]) : '';
            const secondaryVal = secondaryField && entry.values[secondaryField.id] !== undefined ? String(entry.values[secondaryField.id]) : '';
            const textareaVal = textareaField && entry.values[textareaField.id] !== undefined ? String(entry.values[textareaField.id]) : '';
            const bulletsVal = bulletsField ? entry.values[bulletsField.id] : undefined;

            const primaryHref = resolveSemanticHref(
              primaryField?.type === 'url' || primaryField?.type === 'email' || primaryField?.type === 'tel'
                ? primaryField.type
                : 'auto',
              primaryVal
            );
            const secondaryHref = resolveSemanticHref(
              secondaryField?.type === 'url' || secondaryField?.type === 'email' || secondaryField?.type === 'tel'
                ? secondaryField.type
                : 'auto',
              secondaryVal
            );

            const topMetaRight = dateVal || locationVal;

            return (
              <div key={entry.id} className="text-[12.5px] leading-snug">
                {/* Line 1: Primary + Right Meta */}
                {(primaryVal || topMetaRight) && (
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-black">
                      {renderLinkOrText(primaryVal, primaryHref)}
                    </span>
                    {topMetaRight && (
                      <span className="text-black text-right shrink-0 ml-2">
                        {topMetaRight}
                      </span>
                    )}
                  </div>
                )}

                {/* Line 2: Secondary / Subtitle */}
                {secondaryVal && (
                  <div className="flex justify-between items-baseline">
                    <span className="text-black">
                      {renderLinkOrText(secondaryVal, secondaryHref)}
                    </span>
                    {dateVal && locationVal && (
                      <span className="text-black text-right shrink-0 ml-2">
                        {dateVal}
                      </span>
                    )}
                  </div>
                )}

                {/* Extra link fields (e.g., Verification URL, DOI Link) */}
                {extraLinkFields.map((lf) => {
                  const val = entry.values[lf.id] !== undefined ? String(entry.values[lf.id]).trim() : '';
                  if (!val) return null;
                  const href = resolveSemanticHref(
                    lf.type as 'url' | 'email' | 'tel',
                    val
                  );
                  return (
                    <div key={lf.id} className="text-black break-words">
                      {renderLinkOrText(val, href)}
                    </div>
                  );
                })}

                {/* Line 3: Description */}
                {textareaVal && (
                  <div className="text-black whitespace-pre-line mt-0.5">
                    {textareaVal}
                  </div>
                )}

                {/* Line 4: Bullets */}
                {Array.isArray(bulletsVal) && bulletsVal.filter((b) => b && String(b).trim()).length > 0 && (
                  <ul className="list-disc ml-5 mt-1 space-y-0.5">
                    {bulletsVal
                      .filter((b) => b && String(b).trim().length > 0)
                      .map((bullet, idx) => (
                        <li key={idx} className="text-black pl-0.5">
                          {bullet}
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  const renderSection = (sectionId: SectionId) => {
    // Check custom sections
    if (sectionId.startsWith('custom:') || customSections?.[sectionId]) {
      const custom = customSections?.[sectionId];
      if (custom) return renderCustomSection(custom);
      return null;
    }

    switch (sectionId) {
      case 'personal': {
        if (isProfessionalStandard) {
          const headerBullets = (personalInfo.headerBullets || [])
            .map((b) => b.trim())
            .filter(Boolean);

          const contactRows = [
            personalInfo.location?.trim()
              ? { key: 'location', text: personalInfo.location.trim(), href: null, Icon: Home }
              : null,
            personalInfo.phone?.trim()
              ? {
                  key: 'phone',
                  text: personalInfo.phone.trim(),
                  href: resolveSemanticHref('phone', personalInfo.phone),
                  Icon: Phone,
                }
              : null,
            personalInfo.email?.trim()
              ? {
                  key: 'email',
                  text: personalInfo.email.trim(),
                  href: resolveSemanticHref('email', personalInfo.email),
                  Icon: Mail,
                }
              : null,
            personalInfo.linkedin?.trim()
              ? {
                  key: 'linkedin',
                  text: personalInfo.linkedin.trim(),
                  href: resolveSemanticHref('url', personalInfo.linkedin),
                  Icon: Linkedin,
                }
              : null,
            personalInfo.github?.trim()
              ? {
                  key: 'github',
                  text: personalInfo.github.trim(),
                  href: resolveSemanticHref('url', personalInfo.github),
                  Icon: Globe,
                }
              : null,
          ].filter((item): item is NonNullable<typeof item> => item !== null);

          const safePhotoUrl = sanitizePhotoDataUrl(personalInfo.photoDataUrl);
          const photoBox = safePhotoUrl ? (
            <div
              className="shrink-0 bg-white overflow-hidden self-center"
              style={{ width: '154px', height: '154px' }}
            >
              <img
                src={safePhotoUrl}
                alt={personalInfo.fullName ? `${personalInfo.fullName} 2x2 photo` : 'Applicant 2x2 photo'}
                className="w-full h-full object-cover block"
              />
            </div>
          ) : (
            <div
              className="shrink-0 border border-dashed border-neutral-400 bg-neutral-50/70 flex flex-col items-center justify-center text-center px-2 select-none print:hidden self-center"
              style={{ width: '154px', height: '154px' }}
            >
              <span className="text-[10.5px] font-mono uppercase tracking-widest text-neutral-500 font-semibold">
                2 × 2 Photo
              </span>
              <span className="text-[9.5px] font-sans text-neutral-400 mt-1 leading-tight">
                Upload in Personal Info
              </span>
            </div>
          );

          return (
            <header key="section-personal" className="mb-3.5">
              <div className="flex items-stretch gap-4">
                {photoBox}

                {/* Middle Column: Bold Name + Core Highlights */}
                <div className="flex-1 min-w-0 flex flex-col justify-center text-left">
                  {personalInfo.fullName?.trim() ? (
                    <h1 className="text-[17.5px] font-bold tracking-wide uppercase leading-snug text-black">
                      {personalInfo.fullName}
                    </h1>
                  ) : null}

                  {headerBullets.length > 0 ? (
                    <ul className="list-disc ml-4 mt-1.5 space-y-1 text-[12px] leading-snug text-black">
                      {headerBullets.map((bullet, idx) => (
                        <li key={idx} className="pl-0.5">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>

                {/* Right Column: Right-Aligned Contact Stack with Monochrome Icons */}
                {contactRows.length > 0 ? (
                  <div className="shrink-0 max-w-[235px] flex flex-col justify-center items-end text-right space-y-1.5 text-[11.5px] leading-snug text-black">
                    {contactRows.map(({ key, text, href, Icon }) => {
                      const isHttp = href ? /^https?:\/\//i.test(href) : false;
                      return href ? (
                        <a
                          key={key}
                          href={href}
                          target={isHttp ? '_blank' : undefined}
                          rel={isHttp ? 'noopener noreferrer' : undefined}
                          className="flex items-center justify-end gap-1.5 max-w-full text-inherit no-underline hover:underline decoration-neutral-400 underline-offset-2 print:no-underline"
                        >
                          <span className="min-w-0 break-words">{text}</span>
                          <Icon className="w-3 h-3 text-[#171717] shrink-0" strokeWidth={2} />
                        </a>
                      ) : (
                        <div key={key} className="flex items-center justify-end gap-1.5 max-w-full">
                          <span className="min-w-0 break-words">{text}</span>
                          <Icon className="w-3 h-3 text-[#171717] shrink-0" strokeWidth={2} />
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>

              {/* Full-width double horizontal divider matching editorial header */}
              <div className="mt-2.5 border-t-[1.75px] border-black pt-[2px]">
                <div className="border-t-[0.75px] border-black" />
              </div>
            </header>
          );
        }

        return (personalInfo.fullName?.trim() || contactParts.length > 0) ? (
          <header key="section-personal" className="text-center mb-3.5">
            {personalInfo.fullName?.trim() && (
              <h1 className="text-[20px] font-bold tracking-wide uppercase leading-tight mb-1 text-black">
                {personalInfo.fullName}
              </h1>
            )}
            {contactParts.length > 0 && (
              <p className="text-[12.5px] leading-snug text-neutral-800">
                {contactParts.map((part, idx) => (
                  <React.Fragment key={part.key}>
                    {idx > 0 ? '  |  ' : null}
                    {renderLinkOrText(part.text, part.href)}
                  </React.Fragment>
                ))}
              </p>
            )}
          </header>
        ) : null;
      }

      case 'education':
        return education && education.length > 0 ? (
          <section key="section-education" className="mb-3.5">
            <h2 className="text-[13.5px] font-bold uppercase tracking-wider border-b border-black pb-[1px] mb-2 text-black">
              EDUCATION
            </h2>
            <div className="space-y-2.5">
              {education.map((edu) => (
                <div key={edu.id} className="text-[12.5px] leading-snug">
                  {/* Line 1: Institution + Location */}
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-black">{edu.institution}</span>
                    {edu.location && <span className="text-black text-right shrink-0 ml-2">{edu.location}</span>}
                  </div>

                  {/* Line 2: Degree + Year */}
                  {(edu.degree || edu.year) && (
                    <div className="flex justify-between items-baseline">
                      <span className="text-black">{edu.degree}</span>
                      {edu.year && <span className="text-black text-right shrink-0 ml-2">{formatResumeDate(edu.year)}</span>}
                    </div>
                  )}

                  {/* Optional description */}
                  {edu.description && (
                    <div className="text-black">{edu.description}</div>
                  )}

                  {/* Line 3: Major / Minor */}
                  {(edu.major || edu.minor) && (
                    <div className="text-black">
                      {edu.major && `Major in ${edu.major}`}
                      {edu.major && edu.minor && ' · '}
                      {edu.minor && `Minor in ${edu.minor}`}
                    </div>
                  )}

                  {/* Line 4: GWA & Honors */}
                  {edu.gwa && (
                    <div className="text-black">
                      {edu.gwa.startsWith('General Weighted Average') ? edu.gwa : `General Weighted Average (GWA): ${edu.gwa}`}
                    </div>
                  )}

                  {/* Line 5: Coursework */}
                  {edu.coursework && (
                    <div className="text-black">
                      <span className="font-normal">
                        {edu.coursework.startsWith('Relevant Coursework:') ? edu.coursework : `Relevant Coursework: ${edu.coursework}`}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        ) : null;

      case 'workExperience':
        return workExperience && workExperience.length > 0 ? (
          <section key="section-workExperience" className="mb-3.5">
            <h2 className="text-[13.5px] font-bold uppercase tracking-wider border-b border-black pb-[1px] mb-2 text-black">
              WORK EXPERIENCE
            </h2>
            <div className="space-y-2.5">
              {workExperience.map((work) => {
                const dateRange = formatResumeDateRange(work.startDate, work.endDate, work.isCurrent);

                return (
                  <div key={work.id} className="text-[12.5px] leading-snug">
                    {/* Line 1: Company + Location */}
                    <div className="flex justify-between items-baseline">
                      <div>
                        <span className="font-bold text-black">{work.company}</span>
                        {work.companyDescription && (
                          <span className="font-normal text-black ml-1">
                            ({work.companyDescription})
                          </span>
                        )}
                      </div>
                      {work.location && (
                        <span className="text-black text-right shrink-0 ml-2">
                          {work.location}
                        </span>
                      )}
                    </div>

                    {/* Line 2: Position + Date Range */}
                    {(work.position || dateRange) && (
                      <div className="flex justify-between items-baseline">
                        <span className="text-black">{work.position}</span>
                        {dateRange && (
                          <span className="text-black text-right shrink-0 ml-2">
                            {dateRange}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Bullet Highlights */}
                    {work.highlights && work.highlights.length > 0 && (
                      <ul className="list-disc ml-5 mt-1 space-y-0.5">
                        {work.highlights
                          .filter((h) => h && h.trim().length > 0)
                          .map((highlight, idx) => (
                            <li key={idx} className="text-black pl-0.5">
                              {highlight}
                            </li>
                          ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ) : null;

      case 'projects':
        return projects && projects.length > 0 ? (
          <section key="section-projects" className="mb-3.5">
            <h2 className="text-[13.5px] font-bold uppercase tracking-wider border-b border-black pb-[1px] mb-2 text-black">
              PROJECTS
            </h2>
            <div className="space-y-2.5">
              {projects.map((proj) => (
                <div key={proj.id} className="text-[12.5px] leading-snug">
                  {/* Line 1: Project Name (Type) + Year */}
                  <div className="flex justify-between items-baseline">
                    <div>
                      <span className="font-bold text-black">{proj.name}</span>
                      {proj.type && (
                        <span className="font-normal text-black ml-1">
                          ({proj.type})
                        </span>
                      )}
                    </div>
                    {proj.year && (
                      <span className="text-black text-right shrink-0 ml-2">
                        {formatResumeDate(proj.year)}
                      </span>
                    )}
                  </div>

                  {/* Bullets */}
                  {proj.highlights && proj.highlights.length > 0 && (
                    <ul className="list-disc ml-5 mt-1 space-y-0.5">
                      {proj.highlights
                        .filter((h) => h && h.trim().length > 0)
                        .map((highlight, idx) => (
                          <li key={idx} className="text-black pl-0.5">
                            {highlight}
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        ) : null;

      case 'activities':
        return activities && activities.length > 0 ? (
          <section key="section-activities" className="mb-3.5">
            <h2 className="text-[13.5px] font-bold uppercase tracking-wider border-b border-black pb-[1px] mb-2 text-black">
              ACTIVITIES
            </h2>
            <div className="space-y-2.5">
              {activities.map((act) => {
                const dateRange = formatResumeDateRange(act.startDate, act.endDate, act.isCurrent);

                return (
                  <div key={act.id} className="text-[12.5px] leading-snug">
                    {/* Line 1: Organization + Location */}
                    <div className="flex justify-between items-baseline">
                      <span className="font-bold text-black">{act.organization}</span>
                      {act.location && (
                        <span className="text-black text-right shrink-0 ml-2">
                          {act.location}
                        </span>
                      )}
                    </div>

                    {/* Line 2: Role + Dates */}
                    {(act.role || dateRange) && (
                      <div className="flex justify-between items-baseline">
                        <span className="text-black">{act.role}</span>
                        {dateRange && (
                          <span className="text-black text-right shrink-0 ml-2">
                            {dateRange}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Bullets */}
                    {act.highlights && act.highlights.length > 0 && (
                      <ul className="list-disc ml-5 mt-1 space-y-0.5">
                        {act.highlights
                          .filter((h) => h && h.trim().length > 0)
                          .map((highlight, idx) => (
                            <li key={idx} className="text-black pl-0.5">
                              {highlight}
                            </li>
                          ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ) : null;

      case 'additional':
        return additional && (additional.technicalSkills || additional.certifications || additional.languages) ? (
          <section key="section-additional" className="mb-2">
            <h2 className="text-[13.5px] font-bold uppercase tracking-wider border-b border-black pb-[1px] mb-2 text-black">
              ADDITIONAL
            </h2>
            <div className="space-y-1.5 text-[12.5px] leading-snug text-black">
              {additional.technicalSkills && (
                <div>
                  <span className="font-bold">Technical Skills: </span>
                  <span>{additional.technicalSkills.replace(/^Technical Skills:\s*/i, '')}</span>
                </div>
              )}
              {(additional.certifications || additional.languages) && (
                <div>
                  {additional.certifications && (
                    <>
                      <span className="font-bold">Certifications: </span>
                      <span>{additional.certifications.replace(/^Certifications:\s*/i, '')}</span>
                    </>
                  )}
                  {additional.certifications && additional.languages && (
                    <span className="mx-2 text-neutral-400">·</span>
                  )}
                  {additional.languages && (
                    <>
                      <span className="font-bold">Languages: </span>
                      <span>{additional.languages.replace(/^Languages:\s*/i, '')}</span>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        ) : null;

      case 'characterReferences':
        return isProfessionalStandard && populatedReferences.length > 0 ? (
          <section key="section-characterReferences" className="mb-3.5">
            <h2 className="text-[13.5px] font-bold uppercase tracking-wider border-b border-black pb-[1px] mb-2 text-black">
              CHARACTER REFERENCES
            </h2>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-[12.5px] leading-snug text-black">
              {populatedReferences.map((ref) => {
                const roleOrg = [ref.position?.trim(), ref.company?.trim()].filter(Boolean).join(', ');
                return (
                  <div key={ref.id} className="min-w-0 break-words">
                    {ref.fullName?.trim() ? (
                      <div className="font-bold text-black">{ref.fullName.trim()}</div>
                    ) : null}
                    {roleOrg ? <div className="text-black">{roleOrg}</div> : null}
                    {ref.relationship?.trim() ? (
                      <div className="italic text-neutral-700">{ref.relationship.trim()}</div>
                    ) : null}
                    {ref.phone?.trim() ? (
                      <div className="text-black">
                        {renderLinkOrText(ref.phone.trim(), resolveSemanticHref('phone', ref.phone))}
                      </div>
                    ) : null}
                    {ref.email?.trim() ? (
                      <div className="text-black">
                        {renderLinkOrText(ref.email.trim(), resolveSemanticHref('email', ref.email))}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        ) : null;

      default:
        return null;
    }
  };

  return (
    <div 
      className="w-full h-full text-black bg-white select-text print:p-0"
      style={{ fontFamily: '"EB Garamond", Garamond, "Times New Roman", Georgia, serif' }}
    >
      {sectionOrder.map((sectionId) => renderSection(sectionId))}
    </div>
  );
};

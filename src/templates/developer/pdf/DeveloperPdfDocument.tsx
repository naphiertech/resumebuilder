import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  Image,
  Link,
  Svg,
  Path,
  Rect,
  Circle,
  StyleSheet,
} from '@react-pdf/renderer';
import {
  ResumeData,
  SectionId,
  TemplateId,
  DEFAULT_SECTION_ORDER,
  CustomSection,
} from '../../../features/resume/types/resume';
import { formatResumeDate, formatResumeDateRange } from '../../../features/resume/utils/dateUtils';
import { resolveSemanticHref } from '../../../features/resume/utils/linkUtils';
import { PaperSizeId, getPaperSizeSpec } from '../../../features/resume/utils/paperSize';
import { sanitizePhotoDataUrl } from '../../../features/resume/utils/photoUtils';

const styles = StyleSheet.create({
  page: {
    paddingTop: 36,
    paddingBottom: 36,
    paddingLeft: 42,
    paddingRight: 42,
    fontFamily: 'Times-Roman',
    fontSize: 10.5,
    lineHeight: 1.25,
    color: '#000000',
  },
  header: {
    marginBottom: 10,
    textAlign: 'center',
  },
  name: {
    fontFamily: 'Times-Bold',
    fontSize: 16,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 3,
    textAlign: 'center',
  },
  contact: {
    fontSize: 10,
    color: '#111111',
    textAlign: 'center',
    lineHeight: 1.3,
  },
  section: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: 'Times-Bold',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    borderBottomWidth: 0.75,
    borderBottomColor: '#000000',
    paddingBottom: 1,
    marginBottom: 6,
  },
  entry: {
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  bold: {
    fontFamily: 'Times-Bold',
  },
  metaRight: {
    textAlign: 'right',
    marginLeft: 8,
  },
  bulletList: {
    marginTop: 2,
    paddingLeft: 12,
  },
  bulletItem: {
    flexDirection: 'row',
    marginBottom: 1.5,
  },
  bulletDot: {
    width: 10,
    fontSize: 10,
  },
  bulletText: {
    flex: 1,
    fontSize: 10,
    lineHeight: 1.25,
  },
  additionalRow: {
    marginBottom: 3,
    lineHeight: 1.3,
  },
  descriptionText: {
    marginTop: 1.5,
    fontSize: 10,
    lineHeight: 1.25,
  },
  proHeaderWrap: {
    marginBottom: 10,
  },
  proHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  proPhotoFrame: {
    width: 115, // 1.6in square matching 3-column header proportions
    height: 115,
    marginRight: 12,
  },
  proHeaderMiddle: {
    flex: 1,
    justifyContent: 'center',
    paddingRight: 10,
  },
  proName: {
    fontFamily: 'Times-Bold',
    fontSize: 13.5,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 4,
    textAlign: 'left',
  },
  proBulletItem: {
    flexDirection: 'row',
    marginBottom: 2.5,
  },
  proBulletDot: {
    width: 9,
    fontSize: 9.5,
  },
  proBulletText: {
    flex: 1,
    fontSize: 9.5,
    lineHeight: 1.25,
  },
  proHeaderRight: {
    maxWidth: 185,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  proContactRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 3,
  },
  proContactText: {
    fontSize: 9,
    color: '#111111',
    textAlign: 'right',
    lineHeight: 1.25,
  },
  proDoubleRuleOuter: {
    marginTop: 7,
    borderTopWidth: 1.5,
    borderTopColor: '#000000',
    paddingTop: 1.5,
  },
  proDoubleRuleInner: {
    borderTopWidth: 0.6,
    borderTopColor: '#000000',
  },
  photoImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  referencesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  referenceCard: {
    width: '48%',
    marginBottom: 7,
  },
  referenceRelation: {
    fontFamily: 'Times-Italic',
    color: '#222222',
  },
  link: {
    color: '#000000',
    textDecoration: 'none',
  },
});

interface DeveloperPdfDocumentProps {
  data: ResumeData;
  variant?: TemplateId;
  paperSize?: PaperSizeId;
}

export const DeveloperPdfDocument: React.FC<DeveloperPdfDocumentProps> = ({
  data,
  variant = 'developer',
  paperSize = 'a4',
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
  const paperSpec = getPaperSizeSpec(paperSize);
  const populatedReferences = (characterReferences || []).filter(
    (ref) =>
      ref.fullName?.trim() ||
      ref.position?.trim() ||
      ref.company?.trim() ||
      ref.phone?.trim() ||
      ref.email?.trim() ||
      ref.relationship?.trim()
  );

  const contactParts: Array<{ key: string; text: string; href: string | null }> = [];
  if (personalInfo.location && personalInfo.location.trim()) {
    contactParts.push({ key: 'location', text: personalInfo.location.trim(), href: null });
  }
  if (personalInfo.phone && personalInfo.phone.trim()) {
    const val = personalInfo.phone.trim();
    contactParts.push({ key: 'phone', text: val, href: resolveSemanticHref('phone', val) });
  }
  if (personalInfo.email && personalInfo.email.trim()) {
    const val = personalInfo.email.trim();
    contactParts.push({ key: 'email', text: val, href: resolveSemanticHref('email', val) });
  }
  if (personalInfo.linkedin && personalInfo.linkedin.trim()) {
    const val = personalInfo.linkedin.trim();
    contactParts.push({ key: 'linkedin', text: val, href: resolveSemanticHref('url', val) });
  }
  if (personalInfo.github && personalInfo.github.trim()) {
    const val = personalInfo.github.trim();
    contactParts.push({ key: 'github', text: val, href: resolveSemanticHref('url', val) });
  }

  const renderPdfLinkOrText = (text: string, href: string | null, style?: any) => {
    if (!href) {
      return <Text style={style}>{text}</Text>;
    }
    return (
      <Link src={href} style={style ? [style, styles.link] : styles.link}>
        {text}
      </Link>
    );
  };

  const renderCustomSection = (section: CustomSection) => {
    if (!section || !section.entries || section.entries.length === 0) return null;

    return (
      <View key={section.id} style={styles.section}>
        <Text style={styles.sectionTitle}>{section.title.toUpperCase()}</Text>
        {section.entries.map((entry) => {
          const categoryVal = entry.values['category'] !== undefined ? String(entry.values['category']) : '';
          const skillsVal = entry.values['skills'] !== undefined ? String(entry.values['skills']) : '';

          if (categoryVal && skillsVal) {
            return (
              <View key={entry.id} style={styles.additionalRow}>
                <Text style={{ fontSize: 10 }}>
                  <Text style={styles.bold}>{categoryVal.endsWith(':') ? categoryVal : `${categoryVal}:`} </Text>
                  <Text>{skillsVal}</Text>
                </Text>
              </View>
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
          const validBullets = Array.isArray(bulletsVal)
            ? bulletsVal.filter((b) => b && String(b).trim().length > 0)
            : [];

          return (
            <View key={entry.id} style={styles.entry}>
              {/* Line 1: Primary + Right Meta */}
              {primaryVal || topMetaRight ? (
                <View style={styles.row}>
                  {renderPdfLinkOrText(primaryVal || '', primaryHref, styles.bold)}
                  {topMetaRight ? <Text style={styles.metaRight}>{topMetaRight}</Text> : null}
                </View>
              ) : null}

              {/* Line 2: Secondary / Subtitle */}
              {secondaryVal ? (
                <View style={styles.row}>
                  {renderPdfLinkOrText(secondaryVal, secondaryHref)}
                  {dateVal && locationVal ? <Text style={styles.metaRight}>{dateVal}</Text> : null}
                </View>
              ) : null}

              {/* Extra link fields (Verification URL, DOI Link, etc.) */}
              {extraLinkFields.map((lf) => {
                const val = entry.values[lf.id] !== undefined ? String(entry.values[lf.id]).trim() : '';
                if (!val) return null;
                const href = resolveSemanticHref(lf.type as 'url' | 'email' | 'tel', val);
                return (
                  <View key={lf.id}>
                    {renderPdfLinkOrText(val, href)}
                  </View>
                );
              })}

              {/* Line 3: Description */}
              {textareaVal ? (
                <Text style={styles.descriptionText}>{textareaVal}</Text>
              ) : null}

              {/* Line 4: Bullets */}
              {validBullets.length > 0 ? (
                <View style={styles.bulletList}>
                  {validBullets.map((bullet, idx) => (
                    <View key={idx} style={styles.bulletItem}>
                      <Text style={styles.bulletDot}>•</Text>
                      <Text style={styles.bulletText}>{String(bullet)}</Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    );
  };

  const renderSection = (sectionId: SectionId) => {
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

          type ContactIconType = 'home' | 'phone' | 'mail' | 'linkedin' | 'globe';
          const contactRows: Array<{ key: ContactIconType; text: string; href: string | null }> = [
            personalInfo.location?.trim()
              ? { key: 'home', text: personalInfo.location.trim(), href: null }
              : null,
            personalInfo.phone?.trim()
              ? {
                  key: 'phone',
                  text: personalInfo.phone.trim(),
                  href: resolveSemanticHref('phone', personalInfo.phone),
                }
              : null,
            personalInfo.email?.trim()
              ? {
                  key: 'mail',
                  text: personalInfo.email.trim(),
                  href: resolveSemanticHref('email', personalInfo.email),
                }
              : null,
            personalInfo.linkedin?.trim()
              ? {
                  key: 'linkedin',
                  text: personalInfo.linkedin.trim(),
                  href: resolveSemanticHref('url', personalInfo.linkedin),
                }
              : null,
            personalInfo.github?.trim()
              ? {
                  key: 'globe',
                  text: personalInfo.github.trim(),
                  href: resolveSemanticHref('url', personalInfo.github),
                }
              : null,
          ].filter((item): item is { key: ContactIconType; text: string; href: string | null } => item !== null);

          const renderContactSvg = (type: ContactIconType) => {
            const strokeProps = {
              fill: 'none',
              stroke: '#171717',
              strokeWidth: 2,
              strokeLinecap: 'round' as const,
              strokeLinejoin: 'round' as const,
            };

            return (
              <Svg viewBox="0 0 24 24" width={9.5} height={9.5} style={{ marginLeft: 5 }}>
                {type === 'home' ? (
                  <>
                    <Path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" {...strokeProps} />
                    <Path
                      d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
                      {...strokeProps}
                    />
                  </>
                ) : null}
                {type === 'phone' ? (
                  <Path
                    d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
                    {...strokeProps}
                  />
                ) : null}
                {type === 'mail' ? (
                  <>
                    <Rect width={20} height={16} x={2} y={4} rx={2} {...strokeProps} />
                    <Path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" {...strokeProps} />
                  </>
                ) : null}
                {type === 'linkedin' ? (
                  <>
                    <Path
                      d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"
                      {...strokeProps}
                    />
                    <Rect width={4} height={12} x={2} y={9} {...strokeProps} />
                    <Circle cx={4} cy={4} r={2} {...strokeProps} />
                  </>
                ) : null}
                {type === 'globe' ? (
                  <>
                    <Circle cx={12} cy={12} r={10} {...strokeProps} />
                    <Path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" {...strokeProps} />
                    <Path d="M2 12h20" {...strokeProps} />
                  </>
                ) : null}
              </Svg>
            );
          };

          const safePhotoUrl = sanitizePhotoDataUrl(personalInfo.photoDataUrl);
          const hasPhoto = Boolean(safePhotoUrl);
          const hasHeaderText =
            Boolean(personalInfo.fullName?.trim()) ||
            headerBullets.length > 0 ||
            contactRows.length > 0;

          if (!hasPhoto && !hasHeaderText) return null;

          return (
            <View key="section-personal" style={styles.proHeaderWrap}>
              <View style={styles.proHeaderRow}>
                {safePhotoUrl ? (
                  <View style={styles.proPhotoFrame}>
                    <Image src={safePhotoUrl} style={styles.photoImage} />
                  </View>
                ) : null}

                <View style={styles.proHeaderMiddle}>
                  {personalInfo.fullName?.trim() ? (
                    <Text style={styles.proName}>{personalInfo.fullName}</Text>
                  ) : null}
                  {headerBullets.map((bullet, idx) => (
                    <View key={idx} style={styles.proBulletItem}>
                      <Text style={styles.proBulletDot}>•</Text>
                      <Text style={styles.proBulletText}>{bullet}</Text>
                    </View>
                  ))}
                </View>

                {contactRows.length > 0 ? (
                  <View style={styles.proHeaderRight}>
                    {contactRows.map((row) => (
                      <View key={row.key} style={styles.proContactRow}>
                        {renderPdfLinkOrText(row.text, row.href, styles.proContactText)}
                        {renderContactSvg(row.key)}
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>

              <View style={styles.proDoubleRuleOuter}>
                <View style={styles.proDoubleRuleInner} />
              </View>
            </View>
          );
        }

        return (personalInfo.fullName?.trim() || contactParts.length > 0) ? (
          <View key="section-personal" style={styles.header}>
            {personalInfo.fullName?.trim() ? (
              <Text style={styles.name}>{personalInfo.fullName}</Text>
            ) : null}
            {contactParts.length > 0 ? (
              <Text style={styles.contact}>
                {contactParts.map((part, idx) => (
                  <React.Fragment key={part.key}>
                    {idx > 0 ? '  |  ' : null}
                    {part.href ? (
                      <Link src={part.href} style={styles.link}>
                        {part.text}
                      </Link>
                    ) : (
                      part.text
                    )}
                  </React.Fragment>
                ))}
              </Text>
            ) : null}
          </View>
        ) : null;
      }

      case 'education':
        return education && education.length > 0 ? (
          <View key="section-education" style={styles.section}>
            <Text style={styles.sectionTitle}>EDUCATION</Text>
            {education.map((edu) => {
              const majorMinorText = [
                edu.major ? `Major in ${edu.major}` : null,
                edu.minor ? `Minor in ${edu.minor}` : null,
              ]
                .filter(Boolean)
                .join(' · ');

              const gwaText = edu.gwa
                ? edu.gwa.startsWith('General Weighted Average')
                  ? edu.gwa
                  : `General Weighted Average (GWA): ${edu.gwa}`
                : null;

              const cwText = edu.coursework
                ? edu.coursework.startsWith('Relevant Coursework:')
                  ? edu.coursework
                  : `Relevant Coursework: ${edu.coursework}`
                : null;

              return (
                <View key={edu.id} style={styles.entry}>
                  {/* Line 1: Institution + Location */}
                  <View style={styles.row}>
                    <Text style={styles.bold}>{edu.institution}</Text>
                    {edu.location ? <Text style={styles.metaRight}>{edu.location}</Text> : null}
                  </View>

                  {/* Line 2: Degree + Year */}
                  {edu.degree || edu.year ? (
                    <View style={styles.row}>
                      <Text>{edu.degree || ''}</Text>
                      {edu.year ? <Text style={styles.metaRight}>{formatResumeDate(edu.year)}</Text> : null}
                    </View>
                  ) : null}

                  {/* Optional description */}
                  {edu.description ? <Text>{edu.description}</Text> : null}

                  {/* Line 3: Major / Minor */}
                  {majorMinorText ? <Text>{majorMinorText}</Text> : null}

                  {/* Line 4: GWA */}
                  {gwaText ? <Text>{gwaText}</Text> : null}

                  {/* Line 5: Coursework */}
                  {cwText ? <Text>{cwText}</Text> : null}
                </View>
              );
            })}
          </View>
        ) : null;

      case 'workExperience':
        return workExperience && workExperience.length > 0 ? (
          <View key="section-workExperience" style={styles.section}>
            <Text style={styles.sectionTitle}>WORK EXPERIENCE</Text>
            {workExperience.map((work) => {
              const dateRange = formatResumeDateRange(work.startDate, work.endDate, work.isCurrent);
              const validHighlights = work.highlights ? work.highlights.filter((h) => h && h.trim().length > 0) : [];

              return (
                <View key={work.id} style={styles.entry}>
                  {/* Line 1: Company (desc) + Location */}
                  <View style={styles.row}>
                    <Text>
                      <Text style={styles.bold}>{work.company}</Text>
                      {work.companyDescription ? <Text>{` (${work.companyDescription})`}</Text> : null}
                    </Text>
                    {work.location ? <Text style={styles.metaRight}>{work.location}</Text> : null}
                  </View>

                  {/* Line 2: Position + Dates */}
                  {work.position || dateRange ? (
                    <View style={styles.row}>
                      <Text>{work.position || ''}</Text>
                      {dateRange ? <Text style={styles.metaRight}>{dateRange}</Text> : null}
                    </View>
                  ) : null}

                  {/* Bullets */}
                  {validHighlights.length > 0 ? (
                    <View style={styles.bulletList}>
                      {validHighlights.map((highlight, idx) => (
                        <View key={idx} style={styles.bulletItem}>
                          <Text style={styles.bulletDot}>•</Text>
                          <Text style={styles.bulletText}>{highlight}</Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        ) : null;

      case 'projects':
        return projects && projects.length > 0 ? (
          <View key="section-projects" style={styles.section}>
            <Text style={styles.sectionTitle}>PROJECTS</Text>
            {projects.map((proj) => {
              const validHighlights = proj.highlights ? proj.highlights.filter((h) => h && h.trim().length > 0) : [];

              return (
                <View key={proj.id} style={styles.entry}>
                  {/* Line 1: Project (type) + Year */}
                  <View style={styles.row}>
                    <Text>
                      <Text style={styles.bold}>{proj.name}</Text>
                      {proj.type ? <Text>{` (${proj.type})`}</Text> : null}
                    </Text>
                    {proj.year ? <Text style={styles.metaRight}>{formatResumeDate(proj.year)}</Text> : null}
                  </View>

                  {/* Bullets */}
                  {validHighlights.length > 0 ? (
                    <View style={styles.bulletList}>
                      {validHighlights.map((highlight, idx) => (
                        <View key={idx} style={styles.bulletItem}>
                          <Text style={styles.bulletDot}>•</Text>
                          <Text style={styles.bulletText}>{highlight}</Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        ) : null;

      case 'activities':
        return activities && activities.length > 0 ? (
          <View key="section-activities" style={styles.section}>
            <Text style={styles.sectionTitle}>ACTIVITIES</Text>
            {activities.map((act) => {
              const dateRange = formatResumeDateRange(act.startDate, act.endDate, act.isCurrent);
              const validHighlights = act.highlights ? act.highlights.filter((h) => h && h.trim().length > 0) : [];

              return (
                <View key={act.id} style={styles.entry}>
                  {/* Line 1: Org + Location */}
                  <View style={styles.row}>
                    <Text style={styles.bold}>{act.organization}</Text>
                    {act.location ? <Text style={styles.metaRight}>{act.location}</Text> : null}
                  </View>

                  {/* Line 2: Role + Dates */}
                  {act.role || dateRange ? (
                    <View style={styles.row}>
                      <Text>{act.role || ''}</Text>
                      {dateRange ? <Text style={styles.metaRight}>{dateRange}</Text> : null}
                    </View>
                  ) : null}

                  {/* Bullets */}
                  {validHighlights.length > 0 ? (
                    <View style={styles.bulletList}>
                      {validHighlights.map((highlight, idx) => (
                        <View key={idx} style={styles.bulletItem}>
                          <Text style={styles.bulletDot}>•</Text>
                          <Text style={styles.bulletText}>{highlight}</Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        ) : null;

      case 'additional':
        return additional && (additional.technicalSkills || additional.certifications || additional.languages) ? (
          <View key="section-additional" style={styles.section}>
            <Text style={styles.sectionTitle}>ADDITIONAL</Text>
            {additional.technicalSkills ? (
              <View style={styles.additionalRow}>
                <Text>
                  <Text style={styles.bold}>Technical Skills: </Text>
                  <Text>{additional.technicalSkills.replace(/^Technical Skills:\s*/i, '')}</Text>
                </Text>
              </View>
            ) : null}
            {additional.certifications || additional.languages ? (
              <View style={styles.additionalRow}>
                <Text>
                  {additional.certifications ? (
                    <Text>
                      <Text style={styles.bold}>Certifications: </Text>
                      <Text>{additional.certifications.replace(/^Certifications:\s*/i, '')}</Text>
                    </Text>
                  ) : null}
                  {additional.certifications && additional.languages ? (
                    <Text>{'   ·   '}</Text>
                  ) : null}
                  {additional.languages ? (
                    <Text>
                      <Text style={styles.bold}>Languages: </Text>
                      <Text>{additional.languages.replace(/^Languages:\s*/i, '')}</Text>
                    </Text>
                  ) : null}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null;

      case 'characterReferences':
        return isProfessionalStandard && populatedReferences.length > 0 ? (
          <View key="section-characterReferences" style={styles.section}>
            <Text style={styles.sectionTitle}>CHARACTER REFERENCES</Text>
            <View style={styles.referencesGrid}>
              {populatedReferences.map((ref) => {
                const roleOrg = [ref.position?.trim(), ref.company?.trim()].filter(Boolean).join(', ');
                return (
                  <View key={ref.id} style={styles.referenceCard} wrap={false}>
                    {ref.fullName?.trim() ? (
                      <Text style={styles.bold}>{ref.fullName.trim()}</Text>
                    ) : null}
                    {roleOrg ? <Text>{roleOrg}</Text> : null}
                    {ref.relationship?.trim() ? (
                      <Text style={styles.referenceRelation}>{ref.relationship.trim()}</Text>
                    ) : null}
                    {ref.phone?.trim()
                      ? renderPdfLinkOrText(ref.phone.trim(), resolveSemanticHref('phone', ref.phone))
                      : null}
                    {ref.email?.trim()
                      ? renderPdfLinkOrText(ref.email.trim(), resolveSemanticHref('email', ref.email))
                      : null}
                  </View>
                );
              })}
            </View>
          </View>
        ) : null;

      default:
        return null;
    }
  };

  return (
    <Document
      title={`${personalInfo.fullName || 'Resume'} - ${
        isProfessionalStandard ? 'Professional Standard Resume' : 'Developer Resume'
      }`}
      author={personalInfo.fullName}
    >
      <Page size={paperSpec.pdfSize} style={styles.page}>
        {sectionOrder.map((sectionId) => renderSection(sectionId))}
      </Page>
    </Document>
  );
};

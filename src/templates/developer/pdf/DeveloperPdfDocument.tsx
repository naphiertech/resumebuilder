import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { ResumeData, SectionId, DEFAULT_SECTION_ORDER, CustomSection } from '../../../features/resume/types/resume';
import { formatResumeDate, formatResumeDateRange } from '../../../features/resume/utils/dateUtils';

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
});

interface DeveloperPdfDocumentProps {
  data: ResumeData;
}

export const DeveloperPdfDocument: React.FC<DeveloperPdfDocumentProps> = ({ data }) => {
  const { personalInfo, education, workExperience, projects, activities, additional, customSections } = data;
  const sectionOrder = data.sectionOrder || DEFAULT_SECTION_ORDER;

  const contactParts: string[] = [];
  if (personalInfo.location && personalInfo.location.trim()) contactParts.push(personalInfo.location.trim());
  if (personalInfo.phone && personalInfo.phone.trim()) contactParts.push(personalInfo.phone.trim());
  if (personalInfo.email && personalInfo.email.trim()) contactParts.push(personalInfo.email.trim());
  if (personalInfo.linkedin && personalInfo.linkedin.trim()) contactParts.push(personalInfo.linkedin.trim());
  if (personalInfo.github && personalInfo.github.trim()) contactParts.push(personalInfo.github.trim());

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
              (f.type === 'text' || f.type === 'url' || f.type === 'number')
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

          const topMetaRight = dateVal || locationVal;
          const validBullets = Array.isArray(bulletsVal)
            ? bulletsVal.filter((b) => b && String(b).trim().length > 0)
            : [];

          return (
            <View key={entry.id} style={styles.entry}>
              {/* Line 1: Primary + Right Meta */}
              {primaryVal || topMetaRight ? (
                <View style={styles.row}>
                  <Text style={styles.bold}>{primaryVal || ''}</Text>
                  {topMetaRight ? <Text style={styles.metaRight}>{topMetaRight}</Text> : null}
                </View>
              ) : null}

              {/* Line 2: Secondary / Subtitle */}
              {secondaryVal ? (
                <View style={styles.row}>
                  <Text>{secondaryVal}</Text>
                  {dateVal && locationVal ? <Text style={styles.metaRight}>{dateVal}</Text> : null}
                </View>
              ) : null}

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
      case 'personal':
        return (personalInfo.fullName?.trim() || contactParts.length > 0) ? (
          <View key="section-personal" style={styles.header}>
            {personalInfo.fullName?.trim() ? (
              <Text style={styles.name}>{personalInfo.fullName}</Text>
            ) : null}
            {contactParts.length > 0 ? (
              <Text style={styles.contact}>{contactParts.join('  |  ')}</Text>
            ) : null}
          </View>
        ) : null;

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

      default:
        return null;
    }
  };

  return (
    <Document title={`${personalInfo.fullName || 'Resume'} - Developer Resume`} author={personalInfo.fullName}>
      <Page size="A4" style={styles.page}>
        {sectionOrder.map((sectionId) => renderSection(sectionId))}
      </Page>
    </Document>
  );
};

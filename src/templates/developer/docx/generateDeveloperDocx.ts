import {
  Document,
  Paragraph,
  TextRun,
  TabStopType,
  BorderStyle,
  AlignmentType,
  Packer,
} from 'docx';
import { ResumeData, DEFAULT_SECTION_ORDER, CustomSection } from '../../../features/resume/types/resume';
import { formatResumeDate, formatResumeDateRange } from '../../../features/resume/utils/dateUtils';

export const generateDeveloperDocx = async (data: ResumeData): Promise<Blob> => {
  const { personalInfo, education, workExperience, projects, activities, additional, customSections } = data;
  const sectionOrder = data.sectionOrder || DEFAULT_SECTION_ORDER;

  const RIGHT_TAB_POS = 10140; // dxa position for right alignment tab
  const FONT_FAMILY = 'Garamond';

  const children: Paragraph[] = [];

  // Helper for section headings with bottom border
  const createSectionHeader = (title: string): Paragraph => {
    return new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { before: 180, after: 80, line: 240 },
      border: {
        bottom: {
          style: BorderStyle.SINGLE,
          size: 6,
          color: '000000',
          space: 1,
        },
      },
      children: [
        new TextRun({
          text: title.toUpperCase(),
          bold: true,
          font: FONT_FAMILY,
          size: 22, // 11pt
        }),
      ],
    });
  };

  const appendPersonal = () => {
    if (personalInfo.fullName?.trim()) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 0, after: 60, line: 240 },
          children: [
            new TextRun({
              text: personalInfo.fullName.toUpperCase(),
              bold: true,
              font: FONT_FAMILY,
              size: 32, // 16pt
            }),
          ],
        })
      );
    }

    const contactParts: string[] = [];
    if (personalInfo.location?.trim()) contactParts.push(personalInfo.location.trim());
    if (personalInfo.phone?.trim()) contactParts.push(personalInfo.phone.trim());
    if (personalInfo.email?.trim()) contactParts.push(personalInfo.email.trim());
    if (personalInfo.linkedin?.trim()) contactParts.push(personalInfo.linkedin.trim());
    if (personalInfo.github?.trim()) contactParts.push(personalInfo.github.trim());

    if (contactParts.length > 0) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 0, after: 120, line: 240 },
          children: [
            new TextRun({
              text: contactParts.join('  |  '),
              font: FONT_FAMILY,
              size: 21, // 10.5pt
            }),
          ],
        })
      );
    }
  };

  const appendEducation = () => {
    if (!education || education.length === 0) return;
    children.push(createSectionHeader('EDUCATION'));

    education.forEach((edu) => {
      // Line 1: Institution + Location
      children.push(
        new Paragraph({
          tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB_POS }],
          spacing: { before: 40, after: 20, line: 240 },
          children: [
            new TextRun({
              text: edu.institution,
              bold: true,
              font: FONT_FAMILY,
              size: 21,
            }),
            ...(edu.location
              ? [
                  new TextRun({
                    text: `\t${edu.location}`,
                    font: FONT_FAMILY,
                    size: 21,
                  }),
                ]
              : []),
          ],
        })
      );

      // Line 2: Degree + Year
      if (edu.degree || edu.year) {
        const formattedYear = formatResumeDate(edu.year);
        children.push(
          new Paragraph({
            tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB_POS }],
            spacing: { before: 0, after: 20, line: 240 },
            children: [
              new TextRun({
                text: edu.degree || '',
                font: FONT_FAMILY,
                size: 21,
              }),
              ...(formattedYear
                ? [
                    new TextRun({
                      text: `\t${formattedYear}`,
                      font: FONT_FAMILY,
                      size: 21,
                    }),
                  ]
                : []),
            ],
          })
        );
      }

      // Optional description
      if (edu.description) {
        children.push(
          new Paragraph({
            spacing: { before: 0, after: 20, line: 240 },
            children: [
              new TextRun({
                text: edu.description,
                font: FONT_FAMILY,
                size: 21,
              }),
            ],
          })
        );
      }

      // Major / Minor
      if (edu.major || edu.minor) {
        const majorMinorParts: string[] = [];
        if (edu.major) majorMinorParts.push(`Major in ${edu.major}`);
        if (edu.minor) majorMinorParts.push(`Minor in ${edu.minor}`);
        children.push(
          new Paragraph({
            spacing: { before: 0, after: 20, line: 240 },
            children: [
              new TextRun({
                text: majorMinorParts.join(' · '),
                font: FONT_FAMILY,
                size: 21,
              }),
            ],
          })
        );
      }

      // GWA
      if (edu.gwa) {
        const gwaText = edu.gwa.startsWith('General Weighted Average')
          ? edu.gwa
          : `General Weighted Average (GWA): ${edu.gwa}`;
        children.push(
          new Paragraph({
            spacing: { before: 0, after: 20, line: 240 },
            children: [
              new TextRun({
                text: gwaText,
                font: FONT_FAMILY,
                size: 21,
              }),
            ],
          })
        );
      }

      // Coursework
      if (edu.coursework) {
        const cwText = edu.coursework.startsWith('Relevant Coursework:')
          ? edu.coursework
          : `Relevant Coursework: ${edu.coursework}`;
        children.push(
          new Paragraph({
            spacing: { before: 0, after: 40, line: 240 },
            children: [
              new TextRun({
                text: cwText,
                font: FONT_FAMILY,
                size: 21,
              }),
            ],
          })
        );
      }
    });
  };

  const appendWorkExperience = () => {
    if (!workExperience || workExperience.length === 0) return;
    children.push(createSectionHeader('WORK EXPERIENCE'));

    workExperience.forEach((work) => {
      const dateRange = formatResumeDateRange(work.startDate, work.endDate, work.isCurrent);

      // Line 1: Company + Location
      children.push(
        new Paragraph({
          tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB_POS }],
          spacing: { before: 40, after: 20, line: 240 },
          children: [
            new TextRun({
              text: work.company,
              bold: true,
              font: FONT_FAMILY,
              size: 21,
            }),
            ...(work.companyDescription
              ? [
                  new TextRun({
                    text: ` (${work.companyDescription})`,
                    font: FONT_FAMILY,
                    size: 21,
                  }),
                ]
              : []),
            ...(work.location
              ? [
                  new TextRun({
                    text: `\t${work.location}`,
                    font: FONT_FAMILY,
                    size: 21,
                  }),
                ]
              : []),
          ],
        })
      );

      // Line 2: Position + Date Range
      if (work.position || dateRange) {
        children.push(
          new Paragraph({
            tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB_POS }],
            spacing: { before: 0, after: 20, line: 240 },
            children: [
              new TextRun({
                text: work.position || '',
                font: FONT_FAMILY,
                size: 21,
              }),
              ...(dateRange
                ? [
                    new TextRun({
                      text: `\t${dateRange}`,
                      font: FONT_FAMILY,
                      size: 21,
                    }),
                  ]
                : []),
            ],
          })
        );
      }

      // Bullets
      if (work.highlights) {
        work.highlights
          .filter((h) => h && h.trim().length > 0)
          .forEach((highlight) => {
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { before: 10, after: 10, line: 240 },
                children: [
                  new TextRun({
                    text: highlight,
                    font: FONT_FAMILY,
                    size: 21,
                  }),
                ],
              })
            );
          });
      }
    });
  };

  const appendProjects = () => {
    if (!projects || projects.length === 0) return;
    children.push(createSectionHeader('PROJECTS'));

    projects.forEach((proj) => {
      const formattedYear = formatResumeDate(proj.year);

      // Line 1: Name + Year
      children.push(
        new Paragraph({
          tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB_POS }],
          spacing: { before: 40, after: 20, line: 240 },
          children: [
            new TextRun({
              text: proj.name,
              bold: true,
              font: FONT_FAMILY,
              size: 21,
            }),
            ...(proj.type
              ? [
                  new TextRun({
                    text: ` (${proj.type})`,
                    font: FONT_FAMILY,
                    size: 21,
                  }),
                ]
              : []),
            ...(formattedYear
              ? [
                  new TextRun({
                    text: `\t${formattedYear}`,
                    font: FONT_FAMILY,
                    size: 21,
                  }),
                ]
              : []),
          ],
        })
      );

      // Bullets
      if (proj.highlights) {
        proj.highlights
          .filter((h) => h && h.trim().length > 0)
          .forEach((highlight) => {
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { before: 10, after: 10, line: 240 },
                children: [
                  new TextRun({
                    text: highlight,
                    font: FONT_FAMILY,
                    size: 21,
                  }),
                ],
              })
            );
          });
      }
    });
  };

  const appendActivities = () => {
    if (!activities || activities.length === 0) return;
    children.push(createSectionHeader('ACTIVITIES'));

    activities.forEach((act) => {
      const dateRange = formatResumeDateRange(act.startDate, act.endDate, act.isCurrent);

      // Line 1: Organization + Location
      children.push(
        new Paragraph({
          tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB_POS }],
          spacing: { before: 40, after: 20, line: 240 },
          children: [
            new TextRun({
              text: act.organization,
              bold: true,
              font: FONT_FAMILY,
              size: 21,
            }),
            ...(act.location
              ? [
                  new TextRun({
                    text: `\t${act.location}`,
                    font: FONT_FAMILY,
                    size: 21,
                  }),
                ]
              : []),
          ],
        })
      );

      // Line 2: Role + Date Range
      if (act.role || dateRange) {
        children.push(
          new Paragraph({
            tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB_POS }],
            spacing: { before: 0, after: 20, line: 240 },
            children: [
              new TextRun({
                text: act.role || '',
                font: FONT_FAMILY,
                size: 21,
              }),
              ...(dateRange
                ? [
                    new TextRun({
                      text: `\t${dateRange}`,
                      font: FONT_FAMILY,
                      size: 21,
                    }),
                  ]
                : []),
            ],
          })
        );
      }

      // Bullets
      if (act.highlights) {
        act.highlights
          .filter((h) => h && h.trim().length > 0)
          .forEach((highlight) => {
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { before: 10, after: 10, line: 240 },
                children: [
                  new TextRun({
                    text: highlight,
                    font: FONT_FAMILY,
                    size: 21,
                  }),
                ],
              })
            );
          });
      }
    });
  };

  const appendAdditional = () => {
    if (!additional || (!additional.technicalSkills && !additional.certifications && !additional.languages)) return;
    children.push(createSectionHeader('ADDITIONAL'));

    if (additional.technicalSkills) {
      children.push(
        new Paragraph({
          spacing: { before: 20, after: 20, line: 240 },
          children: [
            new TextRun({
              text: 'Technical Skills: ',
              bold: true,
              font: FONT_FAMILY,
              size: 21,
            }),
            new TextRun({
              text: additional.technicalSkills.replace(/^Technical Skills:\s*/i, ''),
              font: FONT_FAMILY,
              size: 21,
            }),
          ],
        })
      );
    }

    if (additional.certifications || additional.languages) {
      const certAndLangRuns: TextRun[] = [];
      if (additional.certifications) {
        certAndLangRuns.push(
          new TextRun({
            text: 'Certifications: ',
            bold: true,
            font: FONT_FAMILY,
            size: 21,
          }),
          new TextRun({
            text: additional.certifications.replace(/^Certifications:\s*/i, ''),
            font: FONT_FAMILY,
            size: 21,
          })
        );
      }
      if (additional.certifications && additional.languages) {
        certAndLangRuns.push(
          new TextRun({
            text: '  ·  ',
            font: FONT_FAMILY,
            size: 21,
          })
        );
      }
      if (additional.languages) {
        certAndLangRuns.push(
          new TextRun({
            text: 'Languages: ',
            bold: true,
            font: FONT_FAMILY,
            size: 21,
          }),
          new TextRun({
            text: additional.languages.replace(/^Languages:\s*/i, ''),
            font: FONT_FAMILY,
            size: 21,
          })
        );
      }

      children.push(
        new Paragraph({
          spacing: { before: 20, after: 20, line: 240 },
          children: certAndLangRuns,
        })
      );
    }
  };

  const appendCustomSection = (section: CustomSection) => {
    if (!section || !section.entries || section.entries.length === 0) return;
    children.push(createSectionHeader(section.title));

    section.entries.forEach((entry) => {
      const categoryVal = entry.values['category'] !== undefined ? String(entry.values['category']) : '';
      const skillsVal = entry.values['skills'] !== undefined ? String(entry.values['skills']) : '';

      if (categoryVal && skillsVal) {
        children.push(
          new Paragraph({
            spacing: { before: 20, after: 20, line: 240 },
            children: [
              new TextRun({
                text: categoryVal.endsWith(':') ? `${categoryVal} ` : `${categoryVal}: `,
                bold: true,
                font: FONT_FAMILY,
                size: 21,
              }),
              new TextRun({
                text: skillsVal,
                font: FONT_FAMILY,
                size: 21,
              }),
            ],
          })
        );
        return;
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

      // Line 1: Primary + Right Tab Meta
      if (primaryVal || topMetaRight) {
        children.push(
          new Paragraph({
            tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB_POS }],
            spacing: { before: 40, after: 20, line: 240 },
            children: [
              new TextRun({
                text: primaryVal,
                bold: true,
                font: FONT_FAMILY,
                size: 21,
              }),
              ...(topMetaRight
                ? [
                    new TextRun({
                      text: `\t${topMetaRight}`,
                      font: FONT_FAMILY,
                      size: 21,
                    }),
                  ]
                : []),
            ],
          })
        );
      }

      // Line 2: Secondary / Subtitle
      if (secondaryVal) {
        children.push(
          new Paragraph({
            tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB_POS }],
            spacing: { before: 0, after: 20, line: 240 },
            children: [
              new TextRun({
                text: secondaryVal,
                font: FONT_FAMILY,
                size: 21,
              }),
              ...(dateVal && locationVal
                ? [
                    new TextRun({
                      text: `\t${dateVal}`,
                      font: FONT_FAMILY,
                      size: 21,
                    }),
                  ]
                : []),
            ],
          })
        );
      }

      // Line 3: Description
      if (textareaVal) {
        children.push(
          new Paragraph({
            spacing: { before: 0, after: 20, line: 240 },
            children: [
              new TextRun({
                text: textareaVal,
                font: FONT_FAMILY,
                size: 21,
              }),
            ],
          })
        );
      }

      // Line 4: Bullets
      if (Array.isArray(bulletsVal)) {
        bulletsVal
          .filter((b) => b && String(b).trim().length > 0)
          .forEach((bullet) => {
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { before: 10, after: 10, line: 240 },
                children: [
                  new TextRun({
                    text: String(bullet),
                    font: FONT_FAMILY,
                    size: 21,
                  }),
                ],
              })
            );
          });
      }
    });
  };

  // Build document according to dynamic sectionOrder
  sectionOrder.forEach((sectionId) => {
    if (sectionId.startsWith('custom:') || customSections?.[sectionId]) {
      const custom = customSections?.[sectionId];
      if (custom) appendCustomSection(custom);
      return;
    }

    switch (sectionId) {
      case 'personal':
        appendPersonal();
        break;
      case 'education':
        appendEducation();
        break;
      case 'workExperience':
        appendWorkExperience();
        break;
      case 'projects':
        appendProjects();
        break;
      case 'activities':
        appendActivities();
        break;
      case 'additional':
        appendAdditional();
        break;
    }
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 765, // ~0.53in
              bottom: 805, // ~0.56in
              left: 879, // ~0.61in
              right: 879, // ~0.61in
            },
          },
        },
        children,
      },
    ],
  });

  return await Packer.toBlob(doc);
};

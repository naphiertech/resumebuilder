import {
  Document,
  Paragraph,
  TextRun,
  ExternalHyperlink,
  TabStopType,
  BorderStyle,
  AlignmentType,
  Packer,
  Table,
  TableRow,
  TableCell,
  TableBorders,
  WidthType,
  ImageRun,
  VerticalAlignTable,
} from 'docx';
import {
  ResumeData,
  TemplateId,
  DEFAULT_SECTION_ORDER,
  CustomSection,
} from '../../../features/resume/types/resume';
import { formatResumeDate, formatResumeDateRange } from '../../../features/resume/utils/dateUtils';
import { dataUrlToImageBytes } from '../../../features/resume/utils/photoUtils';
import { resolveSemanticHref } from '../../../features/resume/utils/linkUtils';
import { PaperSizeId, getPaperSizeSpec } from '../../../features/resume/utils/paperSize';
import { DOCX_CONTACT_ICONS } from '../../professionalStandard/contactIcons';

export interface GenerateDocxOptions {
  variant?: TemplateId;
  paperSize?: PaperSizeId;
}

export const generateDeveloperDocx = async (
  data: ResumeData,
  options: GenerateDocxOptions = {}
): Promise<Blob> => {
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
  const isProfessionalStandard = options.variant === 'professional-standard';
  const paperSpec = getPaperSizeSpec(options.paperSize);

  const RIGHT_TAB_POS = paperSpec.docxContentWidthDxa;
  const FONT_FAMILY = 'Garamond';

  const createLinkOrTextRun = (
    text: string,
    href: string | null,
    runOpts: { bold?: boolean; size?: number } = {}
  ): TextRun | ExternalHyperlink => {
    const run = new TextRun({
      text,
      bold: runOpts.bold,
      font: FONT_FAMILY,
      size: runOpts.size ?? 21,
      color: '000000',
    });
    if (!href) return run;
    return new ExternalHyperlink({
      link: href,
      children: [run],
    });
  };

  const children: (Paragraph | Table)[] = [];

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
    if (isProfessionalStandard) {
      const middleParagraphs: Paragraph[] = [];

      if (personalInfo.fullName?.trim()) {
        middleParagraphs.push(
          new Paragraph({
            alignment: AlignmentType.LEFT,
            spacing: { before: 0, after: 70, line: 240 },
            children: [
              new TextRun({
                text: personalInfo.fullName.toUpperCase(),
                bold: true,
                font: FONT_FAMILY,
                size: 27, // 13.5pt
              }),
            ],
          })
        );
      }

      const headerBullets = (personalInfo.headerBullets || [])
        .map((b) => b.trim())
        .filter(Boolean);

      headerBullets.forEach((bullet) => {
        middleParagraphs.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { before: 10, after: 20, line: 240 },
            children: [
              new TextRun({
                text: bullet,
                font: FONT_FAMILY,
                size: 19, // 9.5pt
              }),
            ],
          })
        );
      });

      const rightRows: Array<{ text: string; href: string | null; iconUrl: string }> = [];
      if (personalInfo.location?.trim()) {
        rightRows.push({
          text: personalInfo.location.trim(),
          href: null,
          iconUrl: DOCX_CONTACT_ICONS.home,
        });
      }
      if (personalInfo.phone?.trim()) {
        const val = personalInfo.phone.trim();
        rightRows.push({
          text: val,
          href: resolveSemanticHref('phone', val),
          iconUrl: DOCX_CONTACT_ICONS.phone,
        });
      }
      if (personalInfo.email?.trim()) {
        const val = personalInfo.email.trim();
        rightRows.push({
          text: val,
          href: resolveSemanticHref('email', val),
          iconUrl: DOCX_CONTACT_ICONS.mail,
        });
      }
      if (personalInfo.linkedin?.trim()) {
        const val = personalInfo.linkedin.trim();
        rightRows.push({
          text: val,
          href: resolveSemanticHref('url', val),
          iconUrl: DOCX_CONTACT_ICONS.linkedin,
        });
      }
      if (personalInfo.github?.trim()) {
        const val = personalInfo.github.trim();
        rightRows.push({
          text: val,
          href: resolveSemanticHref('url', val),
          iconUrl: DOCX_CONTACT_ICONS.globe,
        });
      }

      const rightParagraphs: Paragraph[] = rightRows.map((row) => {
        const iconDecoded = dataUrlToImageBytes(row.iconUrl);
        return new Paragraph({
          alignment: AlignmentType.RIGHT,
          spacing: { before: 0, after: 35, line: 240 },
          children: [
            createLinkOrTextRun(row.text, row.href, { size: 18 }),
            new TextRun({
              text: '  ',
              font: FONT_FAMILY,
              size: 18,
            }),
            ...(iconDecoded
              ? [
                  new ImageRun({
                    type: iconDecoded.type,
                    data: iconDecoded.bytes,
                    transformation: { width: 11, height: 11 },
                  }),
                ]
              : []),
          ],
        });
      });

      const decodedPhoto = dataUrlToImageBytes(personalInfo.photoDataUrl);
      const safeMiddle =
        middleParagraphs.length > 0 ? middleParagraphs : [new Paragraph({ children: [] })];
      const safeRight =
        rightParagraphs.length > 0 ? rightParagraphs : [new Paragraph({ children: [] })];

      if (decodedPhoto) {
        const photoColW = 2460;
        const rightColW = paperSpec.id === 'a4' ? 3400 : 3540;
        const midColW = RIGHT_TAB_POS - photoColW - rightColW;
        children.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            columnWidths: [photoColW, midColW, rightColW],
            borders: TableBorders.NONE,
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: photoColW, type: WidthType.DXA },
                    verticalAlign: VerticalAlignTable.CENTER,
                    margins: { top: 0, bottom: 0, left: 0, right: 150 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.LEFT,
                        spacing: { before: 0, after: 0 },
                        children: [
                          new ImageRun({
                            type: decodedPhoto.type,
                            data: decodedPhoto.bytes,
                            transformation: {
                              width: 154, // 1.6 inches at 96 DPI, borderless
                              height: 154,
                            },
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: midColW, type: WidthType.DXA },
                    verticalAlign: VerticalAlignTable.CENTER,
                    margins: { top: 0, bottom: 0, left: 40, right: 120 },
                    children: safeMiddle,
                  }),
                  new TableCell({
                    width: { size: rightColW, type: WidthType.DXA },
                    verticalAlign: VerticalAlignTable.CENTER,
                    margins: { top: 0, bottom: 0, left: 80, right: 0 },
                    children: safeRight,
                  }),
                ],
              }),
            ],
          })
        );
      } else {
        const rightColW = paperSpec.id === 'a4' ? 4300 : 4440;
        const midColW = RIGHT_TAB_POS - rightColW;
        children.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            columnWidths: [midColW, rightColW],
            borders: TableBorders.NONE,
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: midColW, type: WidthType.DXA },
                    verticalAlign: VerticalAlignTable.CENTER,
                    margins: { top: 0, bottom: 0, left: 0, right: 140 },
                    children: safeMiddle,
                  }),
                  new TableCell({
                    width: { size: rightColW, type: WidthType.DXA },
                    verticalAlign: VerticalAlignTable.CENTER,
                    margins: { top: 0, bottom: 0, left: 100, right: 0 },
                    children: safeRight,
                  }),
                ],
              }),
            ],
          })
        );
      }

      // Full-width double horizontal divider below header
      children.push(
        new Paragraph({
          spacing: { before: 40, after: 120, line: 20 },
          border: {
            bottom: {
              style: BorderStyle.DOUBLE,
              size: 6,
              color: '000000',
              space: 1,
            },
          },
          children: [],
        })
      );
      return;
    }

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

    const contactParts: Array<{ text: string; href: string | null }> = [];
    if (personalInfo.location?.trim()) {
      contactParts.push({ text: personalInfo.location.trim(), href: null });
    }
    if (personalInfo.phone?.trim()) {
      const val = personalInfo.phone.trim();
      contactParts.push({ text: val, href: resolveSemanticHref('phone', val) });
    }
    if (personalInfo.email?.trim()) {
      const val = personalInfo.email.trim();
      contactParts.push({ text: val, href: resolveSemanticHref('email', val) });
    }
    if (personalInfo.linkedin?.trim()) {
      const val = personalInfo.linkedin.trim();
      contactParts.push({ text: val, href: resolveSemanticHref('url', val) });
    }
    if (personalInfo.github?.trim()) {
      const val = personalInfo.github.trim();
      contactParts.push({ text: val, href: resolveSemanticHref('url', val) });
    }

    if (contactParts.length > 0) {
      const contactRuns: (TextRun | ExternalHyperlink)[] = [];
      contactParts.forEach((part, idx) => {
        if (idx > 0) {
          contactRuns.push(
            new TextRun({
              text: '  |  ',
              font: FONT_FAMILY,
              size: 21,
            })
          );
        }
        contactRuns.push(createLinkOrTextRun(part.text, part.href, { size: 21 }));
      });

      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 0, after: 120, line: 240 },
          children: contactRuns,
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

      // Line 1: Primary + Right Tab Meta
      if (primaryVal || topMetaRight) {
        children.push(
          new Paragraph({
            tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB_POS }],
            spacing: { before: 40, after: 20, line: 240 },
            children: [
              createLinkOrTextRun(primaryVal, primaryHref, { bold: true, size: 21 }),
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
              createLinkOrTextRun(secondaryVal, secondaryHref, { size: 21 }),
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

      // Extra link fields (Verification URL, DOI Link, etc.)
      extraLinkFields.forEach((lf) => {
        const val = entry.values[lf.id] !== undefined ? String(entry.values[lf.id]).trim() : '';
        if (!val) return;
        const href = resolveSemanticHref(lf.type as 'url' | 'email' | 'tel', val);
        children.push(
          new Paragraph({
            spacing: { before: 0, after: 20, line: 240 },
            children: [createLinkOrTextRun(val, href, { size: 21 })],
          })
        );
      });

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

  const appendCharacterReferences = () => {
    if (!isProfessionalStandard) return;
    const populatedReferences = (characterReferences || []).filter(
      (ref) =>
        ref.fullName?.trim() ||
        ref.position?.trim() ||
        ref.company?.trim() ||
        ref.phone?.trim() ||
        ref.email?.trim() ||
        ref.relationship?.trim()
    );
    if (populatedReferences.length === 0) return;

    children.push(createSectionHeader('CHARACTER REFERENCES'));

    const buildRefCellParagraphs = (ref: (typeof populatedReferences)[number]): Paragraph[] => {
      const paras: Paragraph[] = [];
      if (ref.fullName?.trim()) {
        paras.push(
          new Paragraph({
            spacing: { before: 20, after: 15, line: 240 },
            children: [
              new TextRun({
                text: ref.fullName.trim(),
                bold: true,
                font: FONT_FAMILY,
                size: 21,
              }),
            ],
          })
        );
      }

      const roleOrg = [ref.position?.trim(), ref.company?.trim()].filter(Boolean).join(', ');
      if (roleOrg) {
        paras.push(
          new Paragraph({
            spacing: { before: 0, after: 15, line: 240 },
            children: [
              new TextRun({
                text: roleOrg,
                font: FONT_FAMILY,
                size: 21,
              }),
            ],
          })
        );
      }

      if (ref.relationship?.trim()) {
        paras.push(
          new Paragraph({
            spacing: { before: 0, after: 15, line: 240 },
            children: [
              new TextRun({
                text: ref.relationship.trim(),
                italics: true,
                font: FONT_FAMILY,
                size: 20,
              }),
            ],
          })
        );
      }

      if (ref.phone?.trim()) {
        const val = ref.phone.trim();
        paras.push(
          new Paragraph({
            spacing: { before: 0, after: 15, line: 240 },
            children: [createLinkOrTextRun(val, resolveSemanticHref('phone', val), { size: 20 })],
          })
        );
      }

      if (ref.email?.trim()) {
        const val = ref.email.trim();
        paras.push(
          new Paragraph({
            spacing: { before: 0, after: 20, line: 240 },
            children: [createLinkOrTextRun(val, resolveSemanticHref('email', val), { size: 20 })],
          })
        );
      }

      return paras.length > 0 ? paras : [new Paragraph({ children: [] })];
    };

    const refColW = Math.floor(RIGHT_TAB_POS / 2);
    const rows: TableRow[] = [];
    for (let i = 0; i < populatedReferences.length; i += 2) {
      const leftRef = populatedReferences[i];
      const rightRef = populatedReferences[i + 1];

      rows.push(
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: refColW, type: WidthType.DXA },
              verticalAlign: VerticalAlignTable.TOP,
              margins: { top: 20, bottom: 90, left: 0, right: 160 },
              children: buildRefCellParagraphs(leftRef),
            }),
            new TableCell({
              width: { size: refColW, type: WidthType.DXA },
              verticalAlign: VerticalAlignTable.TOP,
              margins: { top: 20, bottom: 90, left: 160, right: 0 },
              children: rightRef
                ? buildRefCellParagraphs(rightRef)
                : [new Paragraph({ children: [] })],
            }),
          ],
        })
      );
    }

    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        columnWidths: [refColW, refColW],
        borders: TableBorders.NONE,
        rows,
      })
    );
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
      case 'characterReferences':
        appendCharacterReferences();
        break;
    }
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: paperSpec.docxWidthDxa,
              height: paperSpec.docxHeightDxa,
            },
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

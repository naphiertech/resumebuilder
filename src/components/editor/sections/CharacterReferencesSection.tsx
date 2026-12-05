import React from 'react';
import { useResumeStore } from '../../../features/resume/store/resumeStore';
import { RepeatableSection } from '../RepeatableSection';
import { FormField } from '../../ui/FormField';
import { CharacterReferenceEntry } from '../../../features/resume/types/resume';
import {
  validateEmailField,
  validatePhoneField,
  validateTextField,
} from '../../../features/resume/utils/validation';

const getReferenceFieldErrors = (item: CharacterReferenceEntry, allowedWords: string[]) => ({
  fullName: validateTextField(item.fullName, { maxLength: 150, disallowPureNumbers: true, allowedWords }),
  relationship: validateTextField(item.relationship, { maxLength: 120, disallowPureNumbers: true, allowedWords }),
  position: validateTextField(item.position, { maxLength: 150, disallowPureNumbers: true, allowedWords }),
  company: validateTextField(item.company, { maxLength: 150, disallowPureNumbers: true, allowedWords }),
  phone: validatePhoneField(item.phone),
  email: validateEmailField(item.email),
});

const EMPTY_REFERENCES: CharacterReferenceEntry[] = [];

export const CharacterReferencesSection: React.FC = () => {
  const characterReferences = useResumeStore(
    (state) => state.resumeData.characterReferences ?? EMPTY_REFERENCES
  );
  const allowedWords = useResumeStore((state) => state.allowedWords);
  const addCharacterReference = useResumeStore((state) => state.addCharacterReference);
  const updateCharacterReference = useResumeStore((state) => state.updateCharacterReference);
  const deleteCharacterReference = useResumeStore((state) => state.deleteCharacterReference);
  const duplicateCharacterReference = useResumeStore((state) => state.duplicateCharacterReference);
  const reorderCharacterReferences = useResumeStore((state) => state.reorderCharacterReferences);

  return (
    <RepeatableSection<CharacterReferenceEntry>
      items={characterReferences}
      onAdd={() => addCharacterReference()}
      addButtonLabel="Add Character Reference"
      emptyMessage="No character references added. Click below to add a professional or academic reference."
      onDuplicate={duplicateCharacterReference}
      onDelete={deleteCharacterReference}
      onReorder={reorderCharacterReferences}
      getSummary={(item) => {
        const errs = getReferenceFieldErrors(item, allowedWords);
        const errorCount = Object.values(errs).filter(Boolean).length;
        return {
          title: item.fullName || '(Unnamed Reference)',
          subtitle:
            [item.position, item.company].filter((v) => v && v.trim()).join(', ') || undefined,
          meta: item.relationship || item.phone || undefined,
          errorCount,
        };
      }}
      renderForm={(item) => {
        const errs = getReferenceFieldErrors(item, allowedWords);
        return (
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <FormField
                type="text"
                label="Full Name"
                placeholder="e.g. ENGR. MARCUS T. REYES"
                value={item.fullName}
                onChange={(val) => updateCharacterReference(item.id, { fullName: val })}
                error={errs.fullName || undefined}
              />
              <FormField
                type="text"
                label="Relationship (Optional)"
                placeholder="e.g. Direct Supervisor"
                value={item.relationship || ''}
                onChange={(val) => updateCharacterReference(item.id, { relationship: val })}
                error={errs.relationship || undefined}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <FormField
                type="text"
                label="Position / Title"
                placeholder="e.g. VP of Engineering"
                value={item.position}
                onChange={(val) => updateCharacterReference(item.id, { position: val })}
                error={errs.position || undefined}
              />
              <FormField
                type="text"
                label="Company / Organization"
                placeholder="e.g. CyberPulse Networks"
                value={item.company}
                onChange={(val) => updateCharacterReference(item.id, { company: val })}
                error={errs.company || undefined}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <FormField
                type="tel"
                label="Phone Number"
                placeholder="e.g. +63 917 555 0123"
                value={item.phone}
                onChange={(val) => updateCharacterReference(item.id, { phone: val })}
                error={errs.phone || undefined}
              />
              <FormField
                type="email"
                label="Email Address"
                placeholder="e.g. reference@company.com"
                value={item.email}
                onChange={(val) => updateCharacterReference(item.id, { email: val })}
                error={errs.email || undefined}
              />
            </div>
          </div>
        );
      }}
    />
  );
};

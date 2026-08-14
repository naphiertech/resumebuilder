import React from 'react';
import { useResumeStore } from '../../../features/resume/store/resumeStore';
import { FormField } from '../../ui/FormField';

export const AdditionalSection: React.FC = () => {
  const additional = useResumeStore((state) => state.resumeData.additional);
  const setAdditional = useResumeStore((state) => state.setAdditional);

  return (
    <div className="space-y-3">
      <FormField
        type="textarea"
        label="Technical Skills"
        placeholder="e.g. Proficient in JavaScript/TypeScript, PHP (Laravel), React, Node.js, MySQL, HTML/CSS; Familiar with Python, Git, Docker, REST APIs, and AWS"
        value={additional.technicalSkills}
        onChange={(val) => setAdditional({ technicalSkills: val })}
        rows={3}
      />

      <FormField
        type="textarea"
        label="Certifications"
        placeholder="e.g. AWS Certified Cloud Practitioner; freeCodeCamp – Full-Stack Web Development"
        value={additional.certifications}
        onChange={(val) => setAdditional({ certifications: val })}
        rows={2}
      />

      <FormField
        type="text"
        label="Languages"
        placeholder="e.g. English (fluent), Filipino (native)"
        value={additional.languages}
        onChange={(val) => setAdditional({ languages: val })}
      />
    </div>
  );
};

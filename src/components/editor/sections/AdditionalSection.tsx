import React from 'react';
import { useResumeStore } from '../../../features/resume/store/resumeStore';
import { Textarea } from '../../ui/Textarea';
import { Input } from '../../ui/Input';

export const AdditionalSection: React.FC = () => {
  const additional = useResumeStore((state) => state.resumeData.additional);
  const setAdditional = useResumeStore((state) => state.setAdditional);

  return (
    <div className="space-y-3">
      <Textarea
        label="Technical Skills"
        placeholder="e.g. Proficient in JavaScript/TypeScript, PHP (Laravel), React, Node.js, MySQL, HTML/CSS; Familiar with Python, Git, Docker, REST APIs, and AWS"
        value={additional.technicalSkills}
        onChange={(e) => setAdditional({ technicalSkills: e.target.value })}
        rows={3}
      />

      <Textarea
        label="Certifications"
        placeholder="e.g. AWS Certified Cloud Practitioner; freeCodeCamp – Full-Stack Web Development"
        value={additional.certifications}
        onChange={(e) => setAdditional({ certifications: e.target.value })}
        rows={2}
      />

      <Input
        label="Languages"
        placeholder="e.g. English (fluent), Filipino (native)"
        value={additional.languages}
        onChange={(e) => setAdditional({ languages: e.target.value })}
      />
    </div>
  );
};

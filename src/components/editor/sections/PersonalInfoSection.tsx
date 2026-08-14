import React from 'react';
import { useResumeStore } from '../../../features/resume/store/resumeStore';
import { FormField } from '../../ui/FormField';

export const PersonalInfoSection: React.FC = () => {
  const personalInfo = useResumeStore((state) => state.resumeData.personalInfo);
  const setPersonalInfo = useResumeStore((state) => state.setPersonalInfo);

  return (
    <div className="space-y-3">
      <FormField
        type="text"
        label="Full Name"
        placeholder="e.g. JUAN DELA CRUZ"
        value={personalInfo.fullName}
        onChange={(val) => setPersonalInfo({ fullName: val })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <FormField
          type="text"
          label="Location"
          placeholder="e.g. Quezon City, Metro Manila"
          value={personalInfo.location}
          onChange={(val) => setPersonalInfo({ location: val })}
        />

        <FormField
          type="tel"
          label="Phone Number"
          placeholder="e.g. +63 917 123 4567"
          value={personalInfo.phone}
          onChange={(val) => setPersonalInfo({ phone: val })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <FormField
          type="email"
          label="Email Address"
          placeholder="e.g. juan.delacruz@gmail.com"
          value={personalInfo.email}
          onChange={(val) => setPersonalInfo({ email: val })}
        />

        <FormField
          type="url"
          label="LinkedIn Profile"
          placeholder="e.g. https://linkedin.com/in/juandelacruz"
          value={personalInfo.linkedin}
          onChange={(val) => setPersonalInfo({ linkedin: val })}
        />
      </div>

      <FormField
        type="url"
        label="GitHub / Portfolio Link"
        placeholder="e.g. https://github.com/juandelacruz"
        value={personalInfo.github}
        onChange={(val) => setPersonalInfo({ github: val })}
      />
    </div>
  );
};

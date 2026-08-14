import React from 'react';
import { useResumeStore } from '../../../features/resume/store/resumeStore';
import { Input } from '../../ui/Input';

export const PersonalInfoSection: React.FC = () => {
  const personalInfo = useResumeStore((state) => state.resumeData.personalInfo);
  const setPersonalInfo = useResumeStore((state) => state.setPersonalInfo);

  return (
    <div className="space-y-3">
      <Input
        label="Full Name"
        placeholder="e.g. JUAN DELA CRUZ"
        value={personalInfo.fullName}
        onChange={(e) => setPersonalInfo({ fullName: e.target.value })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <Input
          label="Location"
          placeholder="e.g. Quezon City, Metro Manila"
          value={personalInfo.location}
          onChange={(e) => setPersonalInfo({ location: e.target.value })}
        />

        <Input
          label="Phone Number"
          placeholder="e.g. +63 917 123 4567"
          value={personalInfo.phone}
          onChange={(e) => setPersonalInfo({ phone: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <Input
          label="Email Address"
          type="email"
          placeholder="e.g. juan.delacruz@gmail.com"
          value={personalInfo.email}
          onChange={(e) => setPersonalInfo({ email: e.target.value })}
        />

        <Input
          label="LinkedIn Profile"
          placeholder="e.g. linkedin.com/in/juandelacruz"
          value={personalInfo.linkedin}
          onChange={(e) => setPersonalInfo({ linkedin: e.target.value })}
        />
      </div>

      <Input
        label="GitHub / Portfolio Link"
        placeholder="e.g. github.com/juandelacruz"
        value={personalInfo.github}
        onChange={(e) => setPersonalInfo({ github: e.target.value })}
      />
    </div>
  );
};

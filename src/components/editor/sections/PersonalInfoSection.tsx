import React, { useRef, useState } from 'react';
import { Camera, Trash2, Upload, Loader2 } from 'lucide-react';
import { useResumeStore } from '../../../features/resume/store/resumeStore';
import { processResumePhoto } from '../../../features/resume/utils/photoUtils';
import { FormField } from '../../ui/FormField';
import { Button } from '../../ui/Button';
import { BulletListEditor } from '../BulletListEditor';
import {
  validateEmailField,
  validatePhoneField,
  validateTextField,
  validateUrlField,
} from '../../../features/resume/utils/validation';

export const PersonalInfoSection: React.FC = () => {
  const personalInfo = useResumeStore((state) => state.resumeData.personalInfo);
  const setPersonalInfo = useResumeStore((state) => state.setPersonalInfo);
  const activeTemplateId = useResumeStore((state) => state.activeTemplateId);
  const allowedWords = useResumeStore((state) => state.allowedWords);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPhotoError(null);
    setIsProcessingPhoto(true);
    try {
      const processedDataUrl = await processResumePhoto(file);
      setPersonalInfo({ photoDataUrl: processedDataUrl }, true);
    } catch (err: any) {
      setPhotoError(err?.message || 'Unable to process photo.');
    } finally {
      setIsProcessingPhoto(false);
    }
  };

  const handleRemovePhoto = () => {
    setPhotoError(null);
    setPersonalInfo({ photoDataUrl: undefined }, true);
  };

  return (
    <div className="space-y-3">
      {activeTemplateId === 'professional-standard' ? (
        <div className="p-3 rounded-xl border border-gray-200 bg-gray-50/70 dark:bg-gray-900/30 space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 shrink-0 rounded-lg border border-gray-300 dark:border-gray-700 bg-white overflow-hidden flex items-center justify-center">
              {personalInfo.photoDataUrl ? (
                <img
                  src={personalInfo.photoDataUrl}
                  alt="2x2 applicant preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Camera className="w-5 h-5 text-gray-400" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-ink">2×2 Picture</span>
                <span className="micro-label px-1.5 py-0.5 rounded bg-background border border-gray-200">
                  1:1 Auto-Crop
                </span>
              </div>
              <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">
                JPG, PNG, or WebP · Centered 1:1 crop for the 3-column header.
              </p>

              <div className="flex items-center gap-1.5 mt-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  className="sr-only"
                  aria-label="Upload 2x2 photo"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  disabled={isProcessingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  icon={
                    isProcessingPhoto ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Upload className="w-3 h-3" />
                    )
                  }
                  className="h-7 px-2.5 text-[11px]"
                >
                  {isProcessingPhoto
                    ? 'Processing...'
                    : personalInfo.photoDataUrl
                    ? 'Replace Photo'
                    : 'Upload Photo'}
                </Button>

                {personalInfo.photoDataUrl ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    disabled={isProcessingPhoto}
                    onClick={handleRemovePhoto}
                    icon={<Trash2 className="w-3 h-3" />}
                    className="h-7 px-2 text-[11px] text-gray-500 hover:text-red-500"
                  >
                    Remove
                  </Button>
                ) : null}
              </div>
            </div>
          </div>

          {photoError ? (
            <p role="alert" className="text-[11px] text-red-600 dark:text-red-400 font-medium">
              {photoError}
            </p>
          ) : null}
        </div>
      ) : null}

      <FormField
        type="text"
        label="Full Name"
        placeholder="e.g. JUAN DELA CRUZ"
        value={personalInfo.fullName}
        onChange={(val) => setPersonalInfo({ fullName: val })}
        error={validateTextField(personalInfo.fullName, { maxLength: 120, disallowPureNumbers: true, allowedWords }) || undefined}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <FormField
          type="text"
          label="Location"
          placeholder="e.g. Quezon City, Metro Manila"
          value={personalInfo.location}
          onChange={(val) => setPersonalInfo({ location: val })}
          error={validateTextField(personalInfo.location, { maxLength: 150, disallowPureNumbers: true, allowedWords }) || undefined}
        />

        <FormField
          type="tel"
          label="Phone Number"
          placeholder="e.g. +63 917 123 4567"
          value={personalInfo.phone}
          onChange={(val) => setPersonalInfo({ phone: val })}
          error={validatePhoneField(personalInfo.phone) || undefined}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <FormField
          type="email"
          label="Email Address"
          placeholder="e.g. juan.delacruz@gmail.com"
          value={personalInfo.email}
          onChange={(val) => setPersonalInfo({ email: val })}
          error={validateEmailField(personalInfo.email) || undefined}
        />

        <FormField
          type="url"
          label="LinkedIn Profile"
          placeholder="e.g. https://linkedin.com/in/juandelacruz"
          value={personalInfo.linkedin}
          onChange={(val) => setPersonalInfo({ linkedin: val })}
          error={validateUrlField(personalInfo.linkedin) || undefined}
        />
      </div>

      <FormField
        type="url"
        label="GitHub / Portfolio Link"
        placeholder="e.g. https://github.com/juandelacruz"
        value={personalInfo.github}
        onChange={(val) => setPersonalInfo({ github: val })}
        error={validateUrlField(personalInfo.github) || undefined}
      />

      {activeTemplateId === 'professional-standard' ? (
        <div className="pt-1">
          <BulletListEditor
            label="Header Highlights (Under Name)"
            bullets={personalInfo.headerBullets || []}
            onChange={(bullets) => setPersonalInfo({ headerBullets: bullets })}
            placeholder="e.g. Distributed Systems & Microservices"
            maxBullets={5}
          />
        </div>
      ) : null}
    </div>
  );
};

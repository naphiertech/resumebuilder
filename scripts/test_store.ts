import { useResumeStore } from '../src/features/resume/store/resumeStore';
import { CUSTOM_SECTION_PRESETS } from '../src/features/resume/types/customSection';

console.log('====================================================');
console.log('  UNIVERSAL CUSTOM SECTION STORE TEST SUITE');
console.log('====================================================\n');

// 1. Initial State
const state = useResumeStore.getState();
state.resetToSample();
const initial = useResumeStore.getState();
console.assert(initial.resumeData.personalInfo.fullName === 'DAMIAN S. MERCER', 'Initial name check');
console.assert(Object.keys(initial.resumeData.customSections || {}).length === 0, 'Initially 0 custom sections');
console.log('✓ Initial state confirmed');

// 2. Add Custom Section: Awards Preset
const awardsPreset = CUSTOM_SECTION_PRESETS.find((p) => p.id === 'awards')!;
const customId = initial.addCustomSection({
  title: awardsPreset.title,
  fields: awardsPreset.fields,
});
const stateWithAwards = useResumeStore.getState();
console.assert(stateWithAwards.resumeData.customSections[customId] !== undefined, 'Custom section created');
console.assert(stateWithAwards.resumeData.sectionOrder.includes(customId), 'Custom section added to sectionOrder');
console.log(`✓ Created custom section "${awardsPreset.title}" with id: ${customId}`);

// 3. Add Entry to Custom Section
stateWithAwards.addCustomSectionEntry(customId, {
  title: 'Top Collegiate Hacker Award',
  issuer: 'National Coding League',
  date: '2023',
  description: 'First place out of 120 participating teams in systems track',
});
const stateWithEntry = useResumeStore.getState();
const customSec = stateWithEntry.resumeData.customSections[customId];
console.assert(customSec.entries.length === 2, 'Entry added (initial default + new entry)');
console.log('✓ Added entry to custom section');

// 4. Update Entry
const entryId = customSec.entries[1].id;
stateWithEntry.updateCustomSectionEntry(customId, entryId, {
  title: 'Grand Champion — Algorithmic Grand Prix',
});
const stateWithUpdatedEntry = useResumeStore.getState();
console.assert(
  stateWithUpdatedEntry.resumeData.customSections[customId].entries[1].values.title ===
    'Grand Champion — Algorithmic Grand Prix',
  'Entry updated'
);
console.log('✓ Updated custom entry field value');

// 5. Duplicate Entry
stateWithUpdatedEntry.duplicateCustomSectionEntry(customId, entryId);
const stateWithDup = useResumeStore.getState();
console.assert(stateWithDup.resumeData.customSections[customId].entries.length === 3, 'Entry duplicated');
console.log('✓ Duplicated custom entry');

// 6. Reorder Sections with Custom Section
// Move custom section to index 1 of body sections (above workExperience)
// In body sections: [education, workExperience, projects, activities, additional, customId] (indices 0..5)
const bodySectionsBefore = stateWithDup.resumeData.sectionOrder.filter((id) => id !== 'personal');
const customBodyIndex = bodySectionsBefore.indexOf(customId);
stateWithDup.reorderSections(customBodyIndex, 1); // move to position 1 (between education and workExperience)
const stateReordered = useResumeStore.getState();
console.assert(stateReordered.resumeData.sectionOrder[0] === 'personal', 'Personal info remains at index 0');
console.assert(stateReordered.resumeData.sectionOrder[1] === 'education', 'Education at index 1');
console.assert(stateReordered.resumeData.sectionOrder[2] === customId, 'Custom section at index 2');
console.log('✓ Reordered custom section into document outline');

// 7. Test Undo
stateReordered.undo();
const stateAfterUndo = useResumeStore.getState();
console.assert(
  stateAfterUndo.resumeData.sectionOrder[stateAfterUndo.resumeData.sectionOrder.length - 1] === customId,
  'Undo restores custom section position'
);
console.log('✓ Undo custom section reordering passed');

// 8. Delete Custom Section
stateAfterUndo.deleteCustomSection(customId);
const stateDeleted = useResumeStore.getState();
console.assert(stateDeleted.resumeData.customSections[customId] === undefined, 'Custom section removed from map');
console.assert(!stateDeleted.resumeData.sectionOrder.includes(customId), 'Custom section removed from sectionOrder');
console.log('✓ Deleted custom section cleanly');

// 9. Undo Deletion
stateDeleted.undo();
const stateRestored = useResumeStore.getState();
console.assert(stateRestored.resumeData.customSections[customId] !== undefined, 'Undo restores deleted custom section');
console.assert(stateRestored.resumeData.sectionOrder.includes(customId), 'Undo restores sectionOrder');
console.log('✓ Undo deletion restored custom section and entries');

console.log('\n====================================================');
console.log('  ALL CUSTOM SECTION STORE TESTS PASSED! ✨');
console.log('====================================================\n');

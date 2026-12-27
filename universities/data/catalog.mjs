export const seedCountries = [
  { id: 'EG', name: 'Egypt', isoCode: 'EG', flag: '🇪🇬', region: 'Africa', supported: true, availableUniversityCount: 0, displayOrder: 1 },
  { id: 'GB', name: 'United Kingdom', isoCode: 'GB', flag: '🇬🇧', region: 'Europe', supported: false, availableUniversityCount: 0, displayOrder: 2 },
  { id: 'JO', name: 'Jordan', isoCode: 'JO', flag: '🇯🇴', region: 'Asia', supported: false, availableUniversityCount: 0, displayOrder: 3 },
  { id: 'SA', name: 'Saudi Arabia', isoCode: 'SA', flag: '🇸🇦', region: 'Asia', supported: false, availableUniversityCount: 0, displayOrder: 4 },
  { id: 'US', name: 'United States', isoCode: 'US', flag: '🇺🇸', region: 'North America', supported: false, availableUniversityCount: 0, displayOrder: 5 }
];

export const seedUniversities = [
  {
    id: 'ain-shams',
    countryId: 'EG',
    officialName: 'Ain Shams University',
    status: 'under-development',
    description: 'Configured as the initial CardioraMed pilot. University-specific curriculum information has not yet been verified or added.',
    academicSystemInfo: 'Academic system details are not yet configured.',
    facultyProgramAvailability: 'Not configured',
    availableAcademicYears: [],
    logoUrl: '',
    campusImageUrl: '',
    displayOrder: 1
  }
];

export const universityStatuses = [
  { id: 'coming-soon', label: 'Coming Soon' },
  { id: 'under-development', label: 'Under Development' },
  { id: 'available', label: 'Available' },
  { id: 'temporarily-unavailable', label: 'Temporarily Unavailable' }
];

export const universityModules = [
  { id: 'curriculum', title: 'Curriculum Navigator', description: 'Browse verified academic years, semesters, courses, and topics.', emptyState: 'Select an available course to begin.' },
  { id: 'tutor', title: 'University AI Tutor', description: 'A future university-context layer for CardioraMed’s existing AI Tutor.', emptyState: 'Academic integration coming soon.' },
  { id: 'exams', title: 'Adaptive Exams', description: 'University-oriented practice using approved academic context.', emptyState: 'University content is being prepared.' },
  { id: 'interactive', title: 'Interactive Learning', description: 'Future lessons, visual explanations, and interactive experiences.', emptyState: 'University content is being prepared.' },
  { id: 'clinical-cases', title: 'Clinical Case Simulator', description: 'A university-context configuration for the existing clinical learning tools.', emptyState: 'Academic integration coming soon.' },
  { id: 'audio', title: 'Audio Learning', description: 'Future authorized audio learning sessions.', emptyState: 'University content is being prepared.' },
  { id: 'notes', title: 'Visual Notes', description: 'Future approved mind maps, diagrams, and study notes.', emptyState: 'University content is being prepared.' },
  { id: 'progress', title: 'Student Progress', description: 'Future tracking for academic progress and learning objectives.', emptyState: 'Progress tracking will appear when academic data is available.' }
];

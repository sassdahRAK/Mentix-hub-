export const CATEGORIES = [
  { value: '', label: 'All Projects' },
  { value: 'Web Dev', label: 'Web Dev' },
  { value: 'AI & ML', label: 'AI & ML' },
  { value: 'IoT', label: 'IoT' },
  { value: 'Design', label: 'Design' },
  { value: 'Mobile Dev', label: 'Mobile Dev' },
  { value: 'Engineering & CS', label: 'Engineering & CS' },
];

export const YEAR_LEVELS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Masters'];

export const PROJECT_STAGES = ['Just an idea', 'Planning', 'In development', 'Almost done'];

export const GUIDANCE_TYPES = ['General direction', 'Technical feedback', 'Idea validation', 'All of the above'];

export const CONTACT_PLATFORMS = ['Line', 'Instagram', 'Discord', 'Facebook', 'Email', 'Other'];

export const SKILL_OPTIONS = ['UI Design', 'Frontend Dev', 'Backend Dev', 'Data Analysis', 'UX Research', 'Hardware', 'ML/AI', 'DevOps'];

export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const UPLOADS_BASE = import.meta.env.VITE_UPLOADS_URL || 'http://localhost:3000/uploads';

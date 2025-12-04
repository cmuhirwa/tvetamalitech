import type { Course, CourseId } from '@/types';

// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'https://tvet.amalitech.org/api',
  ENDPOINTS: {
    DASHBOARD: import.meta.env.VITE_DASHBOARD_ENDPOINT || '/getdashboardsummary',
  },
  TIMEOUT: Number(import.meta.env.VITE_API_TIMEOUT) || 10000,
} as const;

// Legacy API endpoints (kept for reference)
export const API_ENDPOINTS = {
  DASHBOARD: '/v1/metrics/dashboard',
  TOTALS: '/v1/metrics/totals',
  DISTRICTS: '/v1/metrics/by-district',
  TIME_SERIES: '/v1/metrics/time-series',
  LEADERBOARDS: '/v1/leaderboards',
} as const;

// Chart colors - Vibrant palette
export const CHART_COLORS = {
  primary: '#2563eb',      // Vibrant blue
  secondary: '#7c3aed',    // Vibrant purple
  success: '#059669',      // Vibrant green
  warning: '#f59e0b',      // Vibrant amber
  danger: '#dc2626',       // Vibrant red
  info: '#0891b2',         // Vibrant cyan
  certified: '#059669',    // Vibrant emerald green for certified
  notCertified: '#f97316', // Vibrant orange for not certified
  district: '#7c3aed',     // Vibrant purple for district bars
} as const;

// Date formats
export const DATE_FORMATS = {
  ISO: 'yyyy-MM-dd',
  DISPLAY_SHORT: 'MMM d',
  DISPLAY_LONG: 'MMMM d, yyyy',
} as const;

// Course definitions
export const COURSES: Course[] = [
  {
    id: null,
    name: 'All Courses',
    slug: 'all',
    description: 'View data from all courses combined',
  },
  {
    id: 'basic-digital-skills',
    name: 'Basic Digital Training',
    slug: 'basic-digital-skills',
    description: 'Basic digital literacy and computer skills training',
    apiCourseId: '15',
  },
  {
    id: 'e-teaching',
    name: 'E-Teaching',
    slug: 'e-teaching',
    description: 'Digital teaching methods and online education tools',
    apiCourseId: '14',
  },
] as const;

// Filter defaults
// Default to "All Courses" view on app startup
const USE_LOCAL_DATA = import.meta.env.VITE_USE_LOCAL_DATA === 'true';

export const DEFAULT_FILTERS = {
  dateRange: null,
  districtCode: null,
  searchQuery: '',
  courseId: null as CourseId,
  masterTrainer: null,
  school: null,
} as const;

// Leaderboard sizes
export const LEADERBOARD_SIZES = {
  TOP_10: 10,
  TOP_20: 20,
  TOP_50: 50,
} as const;

// Chart configuration defaults
export const CHART_DEFAULTS = {
  height: 350,
  fontFamily: 'Inter, sans-serif',
  toolbar: {
    show: true,
    tools: {
      download: true,
      selection: false,
      zoom: false,
      zoomin: false,
      zoomout: false,
      pan: false,
      reset: false,
    },
  },
} as const;

// Data source configuration
export const DATA_SOURCE = {
  MOCK: 'mock',
  API: 'api',
} as const;
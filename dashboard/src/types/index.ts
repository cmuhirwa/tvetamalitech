// Real API Response Types (All Courses)
export type LeaderboardItem = {
  group: string;
  average: string;
};

export type BdtSummary = {
  Trainees: number;
  AverageCompetionRate: string;
  AverageFinalGrade: string;
  TopGradesDistricts: LeaderboardItem[];
  TopGradesSchools: LeaderboardItem[];
  TopGradesTeachers?: LeaderboardItem[];
  TopCompletionDistricts: LeaderboardItem[];
  TopCompletionSchools: LeaderboardItem[];
  TopCompletionMasterTrainers: LeaderboardItem[];
  TopCompletionTeachers: LeaderboardItem[];
};

export type RealApiResponse = {
  currentdate: number;
  bdtSummary: BdtSummary;
};

// Course-Specific API Response Types (Individual Courses)
export type CourseTraineeRecord = {
  user_id: string;
  username: string;
  phone1: string;
  email: string;
  firstname: string;
  lastname: string;
  group_name: string; // Master Trainer name
  nid: string;
  district: string;
  school: string;
  dsf: string;
  final_grade_weight: string;
  grademax: string;
  final_grade: string;
  completion_rate: string;
};

export type CourseApiResponse = CourseTraineeRecord[];

// Transformed/Internal Types (what the dashboard uses)
export type Totals = {
  traineesTotal: number;
  certifiedTotal: number;
  completionRate: number;
  averageFinalGrade: number;
};

export type DistrictRow = {
  districtCode: string;
  districtName: string;
  trainees?: number;
  certified: number;
  completionRate?: number;
};

export type TimePoint = {
  date: string;
  dailyCertified?: number;
  cumulativeCertified?: number;
  traineesTotal?: number;
  certifiedTotal?: number;
};

export type TrainerRow = {
  trainerId: string;
  trainerName: string;
  districtCode?: string;
  schoolCount?: number;
  traineeCount?: number;
  certifiedCount?: number;
  completionRate: number;
  averageGrade?: number;
  teacherCount?: number;
};

export type SchoolRow = {
  schoolId: string;
  schoolName: string;
  districtCode?: string;
  traineeCount?: number;
  certifiedCount?: number;
  completionRate?: number;
  averageGrade?: number;
};

export type TeacherRow = {
  teacherId: string;
  teacherName: string;
  completionRate: number;
  grade?: number;
  masterTrainerId?: string;
  trainerId?: string;
};

export type Leaderboards = {
  masterTrainers: TrainerRow[];
  districts: DistrictRow[];
  schools: SchoolRow[];
  teachers: TeacherRow[];
};

export type DashboardPayload = {
  meta: {
    generatedAt: string;
  };
  totals: Totals;
  districts: DistrictRow[];
  timeSeries: TimePoint[];
  leaderboards: Leaderboards;
};

// Additional utility types
export type DateRange = {
  startDate: string;
  endDate: string;
};

// Course types
export type CourseId = 'basic-digital-skills' | 'e-teaching' | null;

// API Course IDs mapping
export const COURSE_API_IDS = {
  'basic-digital-skills': '15',
  'e-teaching': '14',
} as const;

export interface Course {
  id: CourseId;
  name: string;
  slug: string;
  description: string;
  apiCourseId?: string; // API course ID for individual course requests
}

export type FilterState = {
  dateRange: DateRange | null;
  districtCode: string | null;
  searchQuery: string;
  courseId: CourseId;
  masterTrainer: string | null;
  school: string | null;
};

export type ChartDataPoint = {
  x: string | number;
  y: number;
};

export type ExportFormat = 'csv' | 'png' | 'svg';

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

// Historical data point for completion rate tracking
export interface CompletionHistoryPoint {
  date: string;
  completionRate: number;
  certifiedCount: number;
  traineeCount: number;
}

// Teacher with grade information
export interface TeacherWithGrade extends TeacherRow {
  grade?: number;
  masterTrainerId?: string;
  trainerId?: string;
}

// Extended trainer details for modal
export interface TrainerDetails {
  trainerId: string;
  trainerName: string;
  districtCode?: string;
  completionRate: number;
  averageGrade?: number;
  schoolCount: number;
  teacherCount: number;
  teachers: TeacherWithGrade[];
  completionHistory: CompletionHistoryPoint[];
}

// Individual Course Report Types
export type DistributionRange = {
  range: string;
  count: number;
  percentage: number;
};

export type CourseReportData = {
  trainees: CourseTraineeRecord[];
  completionDistribution: DistributionRange[];
  gradeDistribution: DistributionRange[];
  summary: {
    totalTrainees: number;
    averageCompletion: number;
    averageGrade: number;
  };
  filters: {
    masterTrainers: string[];
    districts: string[];
    schools: string[];
  };
};

export type ProcessedTraineeData = {
  userId: string;
  district: string;
  school: string;
  firstName: string;
  lastName: string;
  completion: number;
  finalGrade: number;
  masterTrainer: string;
  email: string;
  phone: string;
  nid: string;
};

// Extended filter state for individual course view
export type IndividualCourseFilterState = {
  masterTrainer: string | null;
  school: string | null;
};

// Certificate Verification Types
export type CertificateModule = {
  module_name: string;
  completion_status: string;
  grade?: number;
};

export type CertificateVerificationResponse = {
  error: boolean;
  message?: string;
  trainee_name?: string;
  email?: string;
  nid?: string;
  district?: string;
  school?: string;
  course_name?: string;
  course_shortname?: string;
  final_grade?: number;
  certificate_id?: string;
  completion_date?: string;
  modules?: CertificateModule[];
};

export type CertificateData = {
  traineeName: string;
  email: string;
  nid: string;
  district: string;
  school: string;
  courseName: string;
  courseShortname: string;
  finalGrade: number;
  certificateId: string;
  completionDate: string;
  modules: CertificateModule[];
};
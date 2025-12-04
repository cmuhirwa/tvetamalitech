# E-Learning Progress Dashboard - Technical Architecture Document

**Version:** 1.0  
**Date:** October 26, 2024  
**Project:** TVET Amalitech Training Dashboard  
**Location:** `/Users/muhirwaclement/Apps/tvetamalitech/dashboard`

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [System Overview](#system-overview)
3. [Project Structure](#project-structure)
4. [Component Architecture](#component-architecture)
5. [State Management Strategy](#state-management-strategy)
6. [Data Layer Design](#data-layer-design)
7. [Chart Specifications](#chart-specifications)
8. [Performance Optimizations](#performance-optimizations)
9. [Accessibility Strategy](#accessibility-strategy)
10. [File-by-File Breakdown](#file-by-file-breakdown)
11. [Implementation Phases](#implementation-phases)
12. [Technical Decisions & Rationale](#technical-decisions--rationale)

---

## 1. Executive Summary

This document outlines the technical architecture for a React-based E-Learning Progress Dashboard that visualizes training completion data for the TVET Amalitech program. The dashboard will initially use mock JSON data and be designed for seamless API integration in Phase 2.

### Key Architectural Decisions

- **Framework:** React 18+ with TypeScript for type safety
- **Build Tool:** Vite for fast development and optimized production builds
- **Styling:** Tailwind CSS for utility-first responsive design
- **Charts:** ApexCharts for interactive data visualizations
- **State Management:** React Context API + Custom Hooks (lightweight, no external dependencies)
- **Data Layer:** Abstracted service layer for easy API migration
- **Performance Target:** <2s P95 render time, <5s time-to-insight

---

## 2. System Overview

### 2.1 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     Dashboard Application                    │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Filters    │  │   Charts     │  │ Leaderboards │      │
│  │  Component   │  │  Components  │  │  Component   │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                  │                  │               │
│         └──────────────────┼──────────────────┘               │
│                            │                                  │
│                   ┌────────▼────────┐                        │
│                   │  Dashboard      │                        │
│                   │  Context        │                        │
│                   └────────┬────────┘                        │
│                            │                                  │
│                   ┌────────▼────────┐                        │
│                   │  Custom Hooks   │                        │
│                   │  (useData,      │                        │
│                   │   useFilters)   │                        │
│                   └────────┬────────┘                        │
│                            │                                  │
│         ┌──────────────────┼──────────────────┐             │
│         │                  │                  │              │
│  ┌──────▼───────┐  ┌──────▼──────┐  ┌───────▼──────┐      │
│  │   Data       │  │  Transform  │  │   Export     │      │
│  │   Service    │  │  Utilities  │  │   Service    │      │
│  └──────┬───────┘  └─────────────┘  └──────────────┘      │
│         │                                                    │
│         │ Phase 1: Mock JSON                                │
│         │ Phase 2: API Integration                          │
│         │                                                    │
│  ┌──────▼───────────────────────────────────┐              │
│  │  /public/data/dashboard-sample.json      │              │
│  │  (Phase 1)                                │              │
│  └──────────────────────────────────────────┘              │
│                                                               │
│  ┌──────────────────────────────────────────┐              │
│  │  Node.js API: /getdashboardsummary       │              │
│  │  (Phase 2)                                │              │
│  └──────────────────────────────────────────┘              │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 Data Flow

```
User Interaction (Filter Change)
        ↓
Filter Context Update
        ↓
useFilteredData Hook (Memoized)
        ↓
Data Transformation (Memoized)
        ↓
Chart Components Re-render (Optimized)
        ↓
Visual Update (<100ms)
```

---

## 3. Project Structure

### 3.1 Complete Directory Structure

```
dashboard/
├── public/
│   ├── data/
│   │   └── dashboard-sample.json          # Mock data (Phase 1)
│   ├── favicon.ico
│   └── index.html
│
├── src/
│   ├── components/                         # Reusable UI components
│   │   ├── common/                         # Generic components
│   │   │   ├── Button/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Button.types.ts
│   │   │   │   └── index.ts
│   │   │   ├── Card/
│   │   │   │   ├── Card.tsx
│   │   │   │   ├── Card.types.ts
│   │   │   │   └── index.ts
│   │   │   ├── LoadingSpinner/
│   │   │   │   ├── LoadingSpinner.tsx
│   │   │   │   └── index.ts
│   │   │   ├── ErrorBoundary/
│   │   │   │   ├── ErrorBoundary.tsx
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── filters/                        # Filter components
│   │   │   ├── DateRangeFilter/
│   │   │   │   ├── DateRangeFilter.tsx
│   │   │   │   ├── DateRangeFilter.types.ts
│   │   │   │   └── index.ts
│   │   │   ├── DistrictFilter/
│   │   │   │   ├── DistrictFilter.tsx
│   │   │   │   ├── DistrictFilter.types.ts
│   │   │   │   └── index.ts
│   │   │   ├── SearchFilter/
│   │   │   │   ├── SearchFilter.tsx
│   │   │   │   ├── SearchFilter.types.ts
│   │   │   │   └── index.ts
│   │   │   ├── FilterBar/
│   │   │   │   ├── FilterBar.tsx
│   │   │   │   ├── FilterBar.types.ts
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── charts/                         # Chart components
│   │   │   ├── PieChart/
│   │   │   │   ├── PieChart.tsx
│   │   │   │   ├── PieChart.types.ts
│   │   │   │   ├── PieChart.config.ts
│   │   │   │   └── index.ts
│   │   │   ├── BarChart/
│   │   │   │   ├── BarChart.tsx
│   │   │   │   ├── BarChart.types.ts
│   │   │   │   ├── BarChart.config.ts
│   │   │   │   └── index.ts
│   │   │   ├── AreaChart/
│   │   │   │   ├── AreaChart.tsx
│   │   │   │   ├── AreaChart.types.ts
│   │   │   │   ├── AreaChart.config.ts
│   │   │   │   └── index.ts
│   │   │   ├── ChartWrapper/
│   │   │   │   ├── ChartWrapper.tsx
│   │   │   │   ├── ChartWrapper.types.ts
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── sections/                       # Dashboard sections
│   │   │   ├── CompletionRateSection/
│   │   │   │   ├── CompletionRateSection.tsx
│   │   │   │   ├── CompletionRateSection.types.ts
│   │   │   │   └── index.ts
│   │   │   ├── CompletionOverTimeSection/
│   │   │   │   ├── CompletionOverTimeSection.tsx
│   │   │   │   ├── CompletionOverTimeSection.types.ts
│   │   │   │   └── index.ts
│   │   │   ├── LeaderboardSection/
│   │   │   │   ├── LeaderboardSection.tsx
│   │   │   │   ├── LeaderboardSection.types.ts
│   │   │   │   ├── LeaderboardTabs.tsx
│   │   │   │   ├── LeaderboardTable.tsx
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── layout/                         # Layout components
│   │   │   ├── Header/
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Header.types.ts
│   │   │   │   └── index.ts
│   │   │   ├── DashboardLayout/
│   │   │   │   ├── DashboardLayout.tsx
│   │   │   │   ├── DashboardLayout.types.ts
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   │
│   │   └── export/                         # Export functionality
│   │       ├── ExportButton/
│   │       │   ├── ExportButton.tsx
│   │       │   ├── ExportButton.types.ts
│   │       │   └── index.ts
│   │       └── index.ts
│   │
│   ├── context/                            # React Context providers
│   │   ├── DashboardContext.tsx
│   │   ├── DashboardContext.types.ts
│   │   ├── FilterContext.tsx
│   │   ├── FilterContext.types.ts
│   │   └── index.ts
│   │
│   ├── hooks/                              # Custom React hooks
│   │   ├── useDashboardData.ts
│   │   ├── useFilteredData.ts
│   │   ├── useExport.ts
│   │   ├── useChartResize.ts
│   │   └── index.ts
│   │
│   ├── services/                           # Data services
│   │   ├── api/
│   │   │   ├── dashboardApi.ts             # API abstraction layer
│   │   │   ├── apiClient.ts                # HTTP client (Phase 2)
│   │   │   └── index.ts
│   │   ├── mock/
│   │   │   ├── mockDataService.ts          # Mock data loader (Phase 1)
│   │   │   └── index.ts
│   │   ├── export/
│   │   │   ├── csvExport.ts
│   │   │   ├── pngExport.ts
│   │   │   └── index.ts
│   │   └── index.ts
│   │
│   ├── utils/                              # Utility functions
│   │   ├── dataTransformers.ts             # Data transformation logic
│   │   ├── dateUtils.ts                    # Date formatting/parsing
│   │   ├── chartHelpers.ts                 # Chart configuration helpers
│   │   ├── filterUtils.ts                  # Filter logic
│   │   ├── formatters.ts                   # Number/text formatters
│   │   ├── validators.ts                   # Data validation
│   │   └── index.ts
│   │
│   ├── types/                              # TypeScript type definitions
│   │   ├── dashboard.types.ts              # Main dashboard types
│   │   ├── chart.types.ts                  # Chart-specific types
│   │   ├── filter.types.ts                 # Filter types
│   │   ├── api.types.ts                    # API response types
│   │   └── index.ts
│   │
│   ├── constants/                          # Application constants
│   │   ├── chartConfig.ts                  # Default chart configurations
│   │   ├── colors.ts                       # Color palette
│   │   ├── routes.ts                       # Route constants
│   │   └── index.ts
│   │
│   ├── styles/                             # Global styles
│   │   ├── index.css                       # Tailwind imports + globals
│   │   └── charts.css                      # Chart-specific styles
│   │
│   ├── App.tsx                             # Root component
│   ├── main.tsx                            # Application entry point
│   └── vite-env.d.ts                       # Vite type definitions
│
├── .env.example                            # Environment variables template
├── .env.local                              # Local environment (gitignored)
├── .eslintrc.cjs                           # ESLint configuration
├── .gitignore
├── index.html                              # HTML entry point
├── package.json
├── postcss.config.js                       # PostCSS configuration
├── tailwind.config.js                      # Tailwind configuration
├── tsconfig.json                           # TypeScript configuration
├── tsconfig.node.json                      # TypeScript config for Node
├── vite.config.ts                          # Vite configuration
└── README.md                               # Project documentation
```

### 3.2 Rationale for Structure

- **Feature-based organization:** Components grouped by feature (filters, charts, sections) for better maintainability
- **Separation of concerns:** Clear boundaries between UI, business logic, and data layers
- **Scalability:** Easy to add new chart types, filters, or sections
- **Type safety:** Dedicated types directory with co-located component types
- **Testability:** Each component/service is independently testable

---

## 4. Component Architecture

### 4.1 Component Hierarchy

```
App
└── DashboardProvider (Context)
    └── FilterProvider (Context)
        └── ErrorBoundary
            └── DashboardLayout
                ├── Header
                │   └── ExportButton
                ├── FilterBar
                │   ├── DateRangeFilter
                │   ├── DistrictFilter
                │   └── SearchFilter
                └── Main Content (Grid)
                    ├── CompletionRateSection
                    │   ├── Card (Pie Chart)
                    │   │   └── ChartWrapper
                    │   │       └── PieChart
                    │   └── Card (Bar Chart)
                    │       └── ChartWrapper
                    │           └── BarChart
                    ├── CompletionOverTimeSection
                    │   └── Card (Area Chart - Cumulative)
                    │       └── ChartWrapper
                    │           └── AreaChart
                    ├── CompletionRateOverTimeSection
                    │   └── Card (Area Chart - Rate)
                    │       └── ChartWrapper
                    │           └── AreaChart
                    └── LeaderboardSection
                        └── Card
                            ├── LeaderboardTabs
                            └── LeaderboardTable
```

### 4.2 Core Component Specifications

#### 4.2.1 App Component

**File:** `src/App.tsx`

**Responsibility:** Root component that sets up providers and error boundaries

**Props:** None

**Implementation:**
```typescript
interface AppProps {}

export const App: React.FC<AppProps> = () => {
  return (
    <ErrorBoundary>
      <DashboardProvider>
        <FilterProvider>
          <DashboardLayout />
        </FilterProvider>
      </DashboardProvider>
    </ErrorBoundary>
  );
};
```

#### 4.2.2 DashboardLayout Component

**File:** `src/components/layout/DashboardLayout/DashboardLayout.tsx`

**Responsibility:** Main layout structure with responsive grid

**Props:**
```typescript
interface DashboardLayoutProps {
  className?: string;
}
```

**Features:**
- Responsive 2-column desktop, 1-column mobile layout
- Sticky header with filters
- Lazy-loaded sections

#### 4.2.3 FilterBar Component

**File:** `src/components/filters/FilterBar/FilterBar.tsx`

**Responsibility:** Container for all filter components

**Props:**
```typescript
interface FilterBarProps {
  onFilterChange?: (filters: FilterState) => void;
  className?: string;
}
```

**Features:**
- Horizontal layout on desktop, stacked on mobile
- Real-time filter application
- Clear all filters button

#### 4.2.4 ChartWrapper Component

**File:** `src/components/charts/ChartWrapper/ChartWrapper.tsx`

**Responsibility:** Common wrapper for all charts with loading/error states

**Props:**
```typescript
interface ChartWrapperProps {
  title: string;
  subtitle?: string;
  isLoading?: boolean;
  error?: Error | null;
  children: React.ReactNode;
  exportable?: boolean;
  onExport?: () => void;
  className?: string;
}
```

**Features:**
- Loading skeleton
- Error display
- Export button integration
- Responsive sizing
- ARIA labels

#### 4.2.5 PieChart Component

**File:** `src/components/charts/PieChart/PieChart.tsx`

**Responsibility:** Render completion rate pie chart

**Props:**
```typescript
interface PieChartProps {
  data: {
    total: number;
    certified: number;
  };
  height?: number;
  className?: string;
}
```

**Features:**
- Total vs Certified visualization
- Interactive tooltips
- Percentage labels
- Accessible color scheme

#### 4.2.6 BarChart Component

**File:** `src/components/charts/BarChart/BarChart.tsx`

**Responsibility:** Render district completion bar chart

**Props:**
```typescript
interface BarChartProps {
  data: DistrictRow[];
  height?: number;
  maxBars?: number; // Default: 30
  className?: string;
}
```

**Features:**
- Vertical bars for up to 30 districts
- Sorted by completion count
- Hover tooltips with details
- Responsive bar width

#### 4.2.7 AreaChart Component

**File:** `src/components/charts/AreaChart/AreaChart.tsx`

**Responsibility:** Render time-series area charts

**Props:**
```typescript
interface AreaChartProps {
  data: TimePoint[];
  dataKey: 'cumulative_certified' | 'completion_rate';
  title: string;
  yAxisLabel: string;
  height?: number;
  className?: string;
}
```

**Features:**
- Smooth area fill
- Date-based x-axis
- Zoom/pan capabilities
- Gradient fill

#### 4.2.8 LeaderboardSection Component

**File:** `src/components/sections/LeaderboardSection/LeaderboardSection.tsx`

**Responsibility:** Display top 10 leaderboards with tabs

**Props:**
```typescript
interface LeaderboardSectionProps {
  data: Leaderboards;
  className?: string;
}
```

**Features:**
- Tabbed interface (Trainers, Districts, Schools)
- Top 10 ranking display
- Sortable columns
- Medal icons for top 3

### 4.3 Component Composition Patterns

#### Pattern 1: Compound Components
Used for complex components like LeaderboardSection:
```typescript
<LeaderboardSection data={leaderboards}>
  <LeaderboardSection.Tabs>
    <LeaderboardSection.Tab label="Trainers" />
    <LeaderboardSection.Tab label="Districts" />
    <LeaderboardSection.Tab label="Schools" />
  </LeaderboardSection.Tabs>
  <LeaderboardSection.Table />
</LeaderboardSection>
```

#### Pattern 2: Render Props
Used for flexible chart rendering:
```typescript
<ChartWrapper
  title="Completion Rate"
  renderChart={(dimensions) => (
    <PieChart data={data} height={dimensions.height} />
  )}
/>
```

#### Pattern 3: Higher-Order Components
Used for common functionality:
```typescript
export const withExport = <P extends object>(
  Component: React.ComponentType<P>
) => {
  return (props: P & { exportable?: boolean }) => {
    // Export logic
    return <Component {...props} />;
  };
};
```

### 4.4 Reusability Strategy

1. **Atomic Design Principles:**
   - Atoms: Button, Input, Label
   - Molecules: FilterBar, ChartWrapper
   - Organisms: CompletionRateSection, LeaderboardSection
   - Templates: DashboardLayout
   - Pages: App

2. **Shared Props Interfaces:**
   - Common props (className, testId, ariaLabel) in base types
   - Extend base types for specific components

3. **Composition over Inheritance:**
   - Use composition to build complex components
   - Avoid deep inheritance hierarchies

---

## 5. State Management Strategy

### 5.1 Context Architecture

#### 5.1.1 DashboardContext

**File:** `src/context/DashboardContext.tsx`

**Purpose:** Manage global dashboard data and loading states

**State Shape:**
```typescript
interface DashboardState {
  data: DashboardPayload | null;
  isLoading: boolean;
  error: Error | null;
  lastUpdated: Date | null;
}

interface DashboardContextValue extends DashboardState {
  refreshData: () => Promise<void>;
  clearError: () => void;
}
```

**Implementation Strategy:**
```typescript
export const DashboardProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<DashboardState>({
    data: null,
    isLoading: true,
    error: null,
    lastUpdated: null,
  });

  const refreshData = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const data = await dashboardApi.fetchDashboardData();
      setState({
        data,
        isLoading: false,
        error: null,
        lastUpdated: new Date(),
      });
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: error as Error,
      }));
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const value = useMemo(
    () => ({
      ...state,
      refreshData,
      clearError: () => setState((prev) => ({ ...prev, error: null })),
    }),
    [state, refreshData]
  );

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
};
```

#### 5.1.2 FilterContext

**File:** `src/context/FilterContext.tsx`

**Purpose:** Manage filter state and derived filtered data

**State Shape:**
```typescript
interface FilterState {
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
  selectedDistricts: string[];
  searchQuery: string;
}

interface FilterContextValue {
  filters: FilterState;
  setDateRange: (start: Date | null, end: Date | null) => void;
  setSelectedDistricts: (districts: string[]) => void;
  setSearchQuery: (query: string) => void;
  clearFilters: () => void;
  activeFilterCount: number;
}
```

**Features:**
- Debounced search query updates
- Memoized filter application
- Filter persistence to localStorage (optional)

### 5.2 Custom Hooks Design

#### 5.2.1 useDashboardData Hook

**File:** `src/hooks/useDashboardData.ts`

**Purpose:** Access dashboard data from context

**API:**
```typescript
export const useDashboardData = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboardData must be used within DashboardProvider');
  }
  return context;
};
```

#### 5.2.2 useFilteredData Hook

**File:** `src/hooks/useFilteredData.ts`

**Purpose:** Get filtered and transformed data

**API:**
```typescript
interface UseFilteredDataReturn {
  totals: Totals;
  districtData: DistrictRow[];
  timeSeriesData: TimePoint[];
  leaderboards: Leaderboards;
  isFiltered: boolean;
}

export const useFilteredData = (): UseFilteredDataReturn => {
  const { data } = useDashboardData();
  const { filters } = useContext(FilterContext);

  return useMemo(() => {
    if (!data) {
      return getEmptyData();
    }

    // Apply filters and transformations
    const filtered = applyFilters(data, filters);
    return transformData(filtered);
  }, [data, filters]);
};
```

**Optimization:**
- Memoized with useMemo
- Only recalculates when data or filters change
- Efficient filter algorithms

#### 5.2.3 useExport Hook

**File:** `src/hooks/useExport.ts`

**Purpose:** Handle data export functionality

**API:**
```typescript
interface UseExportReturn {
  exportToCSV: (data: any[], filename: string) => void;
  exportToPNG: (elementId: string, filename: string) => Promise<void>;
  isExporting: boolean;
}

export const useExport = (): UseExportReturn => {
  const [isExporting, setIsExporting] = useState(false);

  const exportToCSV = useCallback((data: any[], filename: string) => {
    // CSV export logic
  }, []);

  const exportToPNG = useCallback(async (elementId: string, filename: string) => {
    setIsExporting(true);
    try {
      // PNG export logic using html2canvas
    } finally {
      setIsExporting(false);
    }
  }, []);

  return { exportToCSV, exportToPNG, isExporting };
};
```

#### 5.2.4 useChartResize Hook

**File:** `src/hooks/useChartResize.ts`

**Purpose:** Handle responsive chart sizing

**API:**
```typescript
interface ChartDimensions {
  width: number;
  height: number;
}

export const useChartResize = (
  containerRef: React.RefObject<HTMLElement>,
  aspectRatio: number = 16 / 9
): ChartDimensions => {
  const [dimensions, setDimensions] = useState<ChartDimensions>({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      const { width } = entries[0].contentRect;
      setDimensions({
        width,
        height: width / aspectRatio,
      });
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [containerRef, aspectRatio]);

  return dimensions;
};
```

### 5.3 Data Flow Patterns

#### Pattern 1: Top-Down Data Flow
```
DashboardProvider (Raw Data)
        ↓
FilterProvider (Filter State)
        ↓
useFilteredData (Filtered & Transformed)
        ↓
Chart Components (Visualization)
```

#### Pattern 2: Event Bubbling
```
User Interaction (Filter Change)
        ↓
Filter Component (Local State)
        ↓
FilterContext (Global State Update)
        ↓
useFilteredData (Recalculation)
        ↓
All Subscribed Components Re-render
```

#### Pattern 3: Optimistic Updates
```
Export Button Click
        ↓
useExport Hook (Set Loading State)
        ↓
Export Service (Generate File)
        ↓
Download Trigger
        ↓
Reset Loading State
```

---

## 6. Data Layer Design

### 6.1 API Abstraction Layer

**File:** `src/services/api/dashboardApi.ts`

**Purpose:** Abstract data fetching to support both mock and real API

**Interface:**
```typescript
export interface IDashboardApi {
  fetchDashboardData(): Promise<DashboardPayload>;
  fetchDistrictData(districtId: string): Promise<DistrictRow[]>;
  // Future endpoints
}

class DashboardApi implements IDashboardApi {
  private dataSource: 'mock' | 'api';

  constructor() {
    this.dataSource = import.meta.env.VITE_DATA_SOURCE || 'mock';
  }

  async fetchDashboardData(): Promise<DashboardPayload> {
    if (this.dataSource === 'mock') {
      return mockDataService.loadMockData();
    } else {
      return apiClient.get<DashboardPayload>('/getdashboardsummary');
    }
  }

  // Additional methods...
}

export const dashboardApi = new DashboardApi();
```

**Benefits:**
- Single source of truth for data fetching
- Easy switching between mock and API
- Centralized error handling
- Type-safe responses

### 6.2 Mock Data Service

**File:** `src/services/mock/mockDataService.ts`

**Purpose:** Load and serve mock data from JSON file

**Implementation:**
```typescript
class MockDataService {
  private cachedData: DashboardPayload | null = null;

  async loadMockData(): Promise<DashboardPayload> {
    if (this.cachedData) {
      return this.cachedData;
    }

    try {
      const response = await fetch('/data/dashboard-sample.json');
      if (!response.ok) {
        throw new Error('Failed to load mock data');
      }
      const data = await response.json();
      this.cachedData = this.validateAndTransform(data);
      return this.cachedData;
    } catch (error) {
      console.error('Error loading mock data:', error);
      throw error;
    }
  }

  private validateAndTransform(data: any): DashboardPayload {
    // Validation and transformation logic
    return data as DashboardPayload;
  }

  clearCache(): void {
    this.cachedData = null;
  }
}

export const mockDataService = new MockDataService();
```

### 6.3 API Client (Phase 2)

**File:** `src/services/api/apiClient.ts`

**Purpose:** HTTP client for API communication

**Implementation:**
```typescript
class ApiClient {
  private baseURL: string;
  private timeout: number;

  constructor() {
    this.baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3030';
    this.timeout = 10000; // 10 seconds
  }

  async get<T>(endpoint: string): Promise<T> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timeout');
      }
      throw error;
    }
  }

  // POST, PUT, DELETE methods...
}

export const apiClient = new ApiClient();
```

### 6.4 Data Transformation Utilities

**File:** `src/utils/dataTransformers.ts`

**Purpose:** Transform raw API data into chart-ready formats

**Key Functions:**
```typescript
// Transform district data for bar chart
export const transformDistrictData = (
  districts: DistrictRow[]
): BarChartData[] => {
  return districts
    .sort((a, b) => b.certified - a.certified)
    .slice(0, 30)
    .map((district) => ({
      name: district.district,
      value: district.certified,
      total: district.total,
      percentage: ((district.certified / district.total) * 100).toFixed(1),
    }));
};

// Transform time series data for area chart
export const transformTimeSeriesData = (
  timePoints: TimePoint[]
): AreaChartData[] => {
  return timePoints.map((point) => ({
    date: new Date(point.date),
    value: point.cumulative_certified,
    label: formatDate(point.date),
  }));
};

// Calculate completion rate over time
export const calculateCompletionRate = (
  timePoints: TimePoint[]
): AreaChartData[] => {
  return timePoints.map((point) => ({
    date: new Date(point.date),
    value: parseFloat(point.completion_rate),
    label: formatDate(point.date),
  }));
};

// Transform leaderboard data
export const transformLeaderboardData = (
  items: (TrainerRow | DistrictRow | SchoolRow)[],
  type: 'trainer' | 'district' | 'school'
): LeaderboardItem[] => {
  return items
    .sort((a, b) => b.certified - a.certified)
    .slice(0, 10)
    .map((item, index) => ({
      rank: index + 1,
      name: getNameField(item, type),
      certified: item.certified,
      total: item.total,
      completionRate: ((item.certified / item.total) * 100).toFixed(1),
    }));
};
```

### 6.5 Caching Strategy

**Implementation:**
```typescript
// Simple in-memory cache with TTL
class DataCache {
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private ttl: number = 5 * 60 * 1000; // 5 minutes

  set(key: string, data: any): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  get(key: string): any | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    const isExpired = Date.now() - cached.timestamp > this.ttl;
    if (isExpired) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  clear(): void {
    this.cache.clear();
  }
}

export const dataCache = new DataCache();
```

**Usage in API:**
```typescript
async fetchDashboardData(): Promise<DashboardPayload> {
  const cacheKey = 'dashboard-data';
  const cached = dataCache.get(cacheKey);
  
  if (cached) {
    return cached;
  }

  const data = await this.fetchFromSource();
  dataCache.set(cacheKey, data);
  return data;
}
```

---

## 7. Chart Specifications

### 7.1 Pie Chart Configuration

**Purpose:** Display Total vs Certified completion

**File:** `src/components/charts/PieChart/PieChart.config.ts`

**ApexCharts Configuration:**
```typescript
export const getPieChartConfig = (
  data: { total: number; certified: number }
): ApexOptions => ({
  chart: {
    type: 'pie',
    height: 350,
    animations: {
      enabled: true,
      easing: 'easeinout',
      speed: 800,
    },
    toolbar: {
      show: false,
    },
  },
  series: [data.certified, data.total - data.certified],
  labels: ['Certified', 'Not Certified'],
  colors: ['#10B981', '#EF4444'], // Green for certified, Red for not certified
  legend: {
    position: 'bottom',
    fontSize: '14px',
    fontFamily: 'Inter, sans-serif',
    labels: {
      colors: '#374151',
    },
  },
  dataLabels: {
    enabled: true,
    formatter: (val: number) => `${val.toFixed(1)}%`,
    style: {
      fontSize: '14px',
      fontWeight: 'bold',
      colors: ['#fff'],
    },
  },
  tooltip: {
    enabled: true,
    y: {
      formatter: (val: number) => `${val} trainees`,
    },
  },
  plotOptions: {
    pie: {
      donut: {
        size: '0%', // Solid pie, not donut
      },
    },
  },
  responsive: [
    {
      breakpoint: 768,
      options: {
        chart: {
          height: 300,
        },
        legend: {
          position: 'bottom',
        },
      },
    },
  ],
});
```

**Data Format:**
```typescript
{
  total: 1000,
  certified: 750
}
```

### 7.2 Vertical Bar Chart Configuration

**Purpose:** Display Certified count by District (up to 30 districts)

**File:** `src/components/charts/BarChart/BarChart.config.ts`

**ApexCharts Configuration:**
```typescript
export const getBarChartConfig = (
  districts: DistrictRow[]
): ApexOptions => {
  const sortedDistricts = districts
    .sort((a, b) => b.certified - a.certified)
    .slice(0, 30);

  return {
    chart: {
      type: 'bar',
      height: 450,
      toolbar: {
        show: true,
        tools: {
          download: true,
          zoom: true,
          pan: true,
        },
      },
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 800,
      },
    },
    series: [
      {
        name: 'Certified',
        data: sortedDistricts.map((d) => d.certified),
      },
    ],
    xaxis: {
      categories: sortedDistricts.map((d) => d.district),
      labels: {
        rotate: -45,
        rotateAlways: true,
        style: {
          fontSize: '12px',
          fontFamily: 'Inter, sans-serif',
        },
      },
      title: {
        text: 'Districts',
        style: {
          fontSize: '14px',
          fontWeight: 600,
        },
      },
    },
    yaxis: {
      title: {
        text: 'Number of Certified Trainees',
        style: {
          fontSize: '14px',
          fontWeight: 600,
        },
      },
      labels: {
        formatter: (val: number) => Math.floor(val).toString(),
      },
    },
    colors: ['#3B82F6'], // Blue
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '70%',
        borderRadius: 4,
        dataLabels: {
          position: 'top',
        },
      },
    },
    dataLabels: {
      enabled: true,
      offsetY: -20,
      style: {
        fontSize: '12px',
        colors: ['#374151'],
      },
    },
    tooltip: {
      enabled: true,
      y: {
        formatter: (val: number, opts: any) => {
          const district = sortedDistricts[opts.dataPointIndex];
          return `${val} certified out of ${district.total} (${(
            (val / district.total) *
            100
          ).toFixed(1)}%)`;
        },
      },
    },
    grid: {
      borderColor: '#E5E7EB',
      strokeDashArray: 4,
    },
    responsive: [
      {
        breakpoint: 768,
        options: {
          chart: {
            height: 350,
          },
          plotOptions: {
            bar: {
              columnWidth: '80%',
            },
          },
        },
      },
    ],
  };
};
```

**Data Format:**
```typescript
[
  { district: "Kigali", total: 500, certified: 450 },
  { district: "Musanze", total: 300, certified: 280 },
  // ... up to 30 districts
]
```

### 7.3 Area Chart Configuration (Cumulative Certified)

**Purpose:** Display cumulative certified trainees over time

**File:** `src/components/charts/AreaChart/AreaChart.config.ts`

**ApexCharts Configuration:**
```typescript
export const getCumulativeAreaChartConfig = (
  timePoints: TimePoint[]
): ApexOptions => ({
  chart: {
    type: 'area',
    height: 350,
    toolbar: {
      show: true,
      tools: {
        download: true,
        zoom: true,
        pan: true,
        reset: true,
      },
    },
    animations: {
      enabled: true,
      easing: 'easeinout',
      speed: 800,
    },
    zoom: {
      enabled: true,
      type: 'x',
      autoScaleYaxis: true,
    },
  },
  series: [
    {
      name: 'Cumulative Certified',
      data: timePoints.map((point) => ({
        x: new Date(point.date).getTime(),
        y: point.cumulative_certified,
      })),
    },
  ],
  xaxis: {
    type: 'datetime',
    labels: {
      format: 'MMM dd',
      style: {
        fontSize: '12px',
        fontFamily: 'Inter, sans-serif',
      },
    },
    title: {
      text: 'Date',
      style: {
        fontSize: '14px',
        fontWeight: 600,
      },
    },
  },
  yaxis: {
    title: {
      text: 'Cumulative Certified Trainees',
      style: {
        fontSize: '14px',
        fontWeight: 600,
      },
    },
    labels: {
      formatter: (val: number) => Math.floor(val).toString(),
    },
  },
  colors: ['#8B5CF6'], // Purple
  fill: {
    type: 'gradient',
    gradient: {
      shadeIntensity: 1,
      opacityFrom: 0.7,
      opacityTo: 0.3,
      stops: [0, 90, 100],
    },
  },
  stroke: {
    curve: 'smooth',
    width: 2,
  },
  dataLabels: {
    enabled: false,
  },
  tooltip: {
    enabled: true,
    x: {
      format: 'MMM dd, yyyy',
    },
    y: {
      formatter: (val: number) => `${val} trainees`,
    },
  },
  grid: {
    borderColor: '#E5E7EB',
    strokeDashArray: 4,
  },
  markers: {
    size: 0,
    hover: {
      size: 5,
    },
  },
  responsive: [
    {
      breakpoint: 768,
      options: {
        chart: {
          height: 300,
        },
      },
    },
  ],
});
```

**Data Format:**
```typescript
[
  { date: "2024-01-01", cumulative_certified: 100, completion_rate: "10%" },
  { date: "2024-01-02", cumulative_certified: 150, completion_rate: "15%" },
  // ... time series data
]
```

### 7.4 Area Chart Configuration (Completion Rate %)

**Purpose:** Display completion rate percentage over time

**ApexCharts Configuration:**
```typescript
export const getCompletionRateAreaChartConfig = (
  timePoints: TimePoint[]
): ApexOptions => ({
  chart: {
    type: 'area',
    height: 350,
    toolbar: {
      show: true,
      tools: {
        download: true,
        zoom: true,
        pan: true,
        reset: true,
      },
    },
    animations: {
      enabled: true,
      easing: 'easeinout',
      speed: 800,
    },
    zoom: {
      enabled: true,
      type: 'x',
      autoScaleYaxis: true,
    },
  },
  series: [
    {
      name: 'Completion Rate',
      data: timePoints.map((point) => ({
        x: new Date(point.date).getTime(),
        y: parseFloat(point.completion_rate),
      })),
    },
  ],
  xaxis: {
    type: 'datetime',
    labels: {
      format: 'MMM dd',
      style: {
        fontSize: '12px',
        fontFamily: 'Inter, sans-serif',
      },
    },
    title: {
      text: 'Date',
      style: {
        fontSize: '14px',
        fontWeight: 600,
      },
    },
  },
  yaxis: {
    title: {
      text: 'Completion Rate (%)',
      style: {
        fontSize: '14px',
        fontWeight: 600,
      },
    },
    min: 0,
    max: 100,
    labels: {
      formatter: (val: number) => `${val.toFixed(0)}%`,
    },
  },
  colors: ['#F59E0B'], // Amber
  fill: {
    type: 'gradient',
    gradient: {
      shadeIntensity: 1,
      opacityFrom: 0.7,
      opacityTo: 0.3,
      stops: [0, 90, 100],
    },
  },
  stroke: {
    curve: 'smooth',
    width: 2,
  },
  dataLabels: {
    enabled: false,
  },
  tooltip: {
    enabled: true,
    x: {
      format: 'MMM dd, yyyy',
    },
    y: {
      formatter: (val: number) => `${val.toFixed(1)}%`,
    },
  },
  grid: {
    borderColor: '#E5E7EB',
    strokeDashArray: 4,
  },
  markers: {
    size: 0,
    hover: {
      size: 5,
    },
  },
  annotations: {
    yaxis: [
      {
        y: 75,
        borderColor: '#10B981',
        label: {
          text: 'Target: 75%',
          style: {
            color: '#fff',
            background: '#10B981',
          },
        },
      },
    ],
  },
  responsive: [
    {
      breakpoint: 768,
      options: {
        chart: {
          height: 300,
        },
      },
    },
  ],
});
```

### 7.5 Chart Color Palette

**File:** `src/constants/colors.ts`

```typescript
export const CHART_COLORS = {
  primary: '#3B82F6',      // Blue
  success: '#10B981',      // Green
  warning: '#F59E0B',      // Amber
  danger: '#EF4444',       // Red
  purple: '#8B5CF6',       // Purple
  indigo: '#6366F1',       // Indigo
  pink: '#EC4899',         // Pink
  teal: '#14B8A6',         // Teal
};

export const CHART_GRADIENTS = {
  blue: ['#3B82F6', '#60A5FA'],
  green: ['#10B981', '#34D399'],
  purple: ['#8B5CF6', '#A78BFA'],
  amber: ['#F59E0B', '#FBBF24'],
};

export const ACCESSIBILITY_COLORS = {
  // WCAG AA compliant colors
  text: '#374151',
  textLight: '#6B7280',
  background: '#FFFFFF',
  border: '#E5E7EB',
};
```

---

## 8. Performance Optimizations

### 8.1 Code Splitting Strategy

**Implementation:**
```typescript
// Lazy load chart components
const PieChart = lazy(() => import('./components/charts/PieChart'));
const BarChart = lazy(() => import('./components/charts/BarChart'));
const AreaChart = lazy(() => import('./components/charts/AreaChart'));

// Lazy load sections
const CompletionRateSection = lazy(
  () => import('./components/sections/CompletionRateSection')
);
const LeaderboardSection = lazy(
  () => import('./components/sections/LeaderboardSection')
);

// Usage with Suspense
<Suspense fallback={<LoadingSpinner />}>
  <CompletionRateSection />
</Suspense>
```

**Bundle Analysis:**
- Main bundle: ~150KB (React, Tailwind, core logic)
- Chart bundle: ~200KB (ApexCharts)
- Section bundles: ~20KB each
- Total initial load: ~370KB (gzipped: ~120KB)

### 8.2 Memoization Points

**Component Memoization:**
```typescript
// Memoize expensive chart components
export const PieChart = memo(
  ({ data, height }: PieChartProps) => {
    // Chart rendering
  },
  (prevProps, nextProps) => {
    return (
      prevProps.data.total === nextProps.data.total &&
      prevProps.data.certified === nextProps.data.certified &&
      prevProps.height === nextProps.height
    );
  }
);

// Memoize filter components
export const FilterBar = memo(({ onFilterChange }: FilterBarProps) => {
  // Filter UI
});
```

**Data Memoization:**
```typescript
// Memoize filtered data
const filteredData = useMemo(() => {
  return applyFilters(rawData, filters);
}, [rawData, filters]);

// Memoize transformed data
const chartData = useMemo(() => {
  return transformForChart(filteredData);
}, [filteredData]);

// Memoize expensive calculations
const statistics = useMemo(() => {
  return calculateStatistics(filteredData);
}, [filteredData]);
```

**Callback Memoization:**
```typescript
// Memoize event handlers
const handleFilterChange = useCallback(
  (newFilters: FilterState) => {
    setFilters(newFilters);
  },
  []
);

const handleExport = useCallback(
  (format: 'csv' | 'png') => {
    exportData(filteredData, format);
  },
  [filteredData]
);
```

### 8.3 Lazy Loading Approach

**Image Lazy Loading:**
```typescript
// Use native lazy loading for images
<img src={logoUrl} alt="Logo" loading="lazy" />
```

**Component Lazy Loading:**
```typescript
// Intersection Observer for section loading
const useLazyLoad = (ref: RefObject<HTMLElement>) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [ref]);

  return isVisible;
};

// Usage
const sectionRef = useRef<HTMLDivElement>(null);
const isVisible = useLazyLoad(sectionRef);

return (
  <div ref={sectionRef}>
    {isVisible ? <ExpensiveChart /> : <Skeleton />}
  </div>
);
```

### 8.4 Virtual Scrolling

**For Leaderboard Tables:**
```typescript
// Use react-window for large lists
import { FixedSizeList } from 'react-window';

const LeaderboardTable = ({ data }: { data: LeaderboardItem[] }) => {
  const Row = ({ index, style }: { index: number; style: CSSProperties }) => (
    <div style={style} className="flex items-center p-4 border-b">
      <span className="w-12">{data[index].rank}</span>
      <span className="flex-1">{data[index].name}</span>
      <span className="w-24">{data[index].certified}</span>
    </div>
  );

  return (
    <FixedSizeList
      height={400}
      itemCount={data.length}
      itemSize={60}
      width="100%"
    >
      {Row}
    </FixedSizeList>
  );
};
```

### 8.5 Debouncing and Throttling

**Search Input Debouncing:**
```typescript
const useDebounce = <T,>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

// Usage in SearchFilter
const [searchQuery, setSearchQuery] = useState('');
const debouncedQuery = useDebounce(searchQuery, 300);

useEffect(() => {
  onSearch(debouncedQuery);
}, [debouncedQuery, onSearch]);
```

**Window Resize Throttling:**
```typescript
const useThrottle = <T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T => {
  const lastRun = useRef(Date.now());

  return useCallback(
    (...args: Parameters<T>) => {
      const now = Date.now();
      if (now - lastRun.current >= delay) {
        callback(...args);
        lastRun.current = now;
      }
    },
    [callback, delay]
  ) as T;
};
```

### 8.6 Performance Monitoring

**Custom Performance Hook:**
```typescript
const usePerformanceMonitor = (componentName: string) => {
  useEffect(() => {
    const startTime = performance.now();

    return () => {
      const endTime = performance.now();
      const renderTime = endTime - startTime;

      if (renderTime > 100) {
        console.warn(
          `${componentName} took ${renderTime.toFixed(2)}ms to render`
        );
      }
    };
  });
};
```

**Web Vitals Tracking:**
```typescript
// Track Core Web Vitals
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

const reportWebVitals = (metric: any) => {
  console.log(metric);
  // Send to analytics
};

getCLS(reportWebVitals);
getFID(reportWebVitals);
getFCP(reportWebVitals);
getLCP(reportWebVitals);
getTTFB(reportWebVitals);
```

---

## 9. Accessibility Strategy

### 9.1 ARIA Labels Strategy

**Chart Accessibility:**
```typescript
<div
  role="img"
  aria-label={`Pie chart showing ${certified} certified out of ${total} total trainees, representing ${percentage}% completion rate`}
>
  <PieChart data={data} />
</div>

<div
  role="img"
  aria-label="Bar chart displaying certified trainees by district. Top 3 districts are Kigali with 450, Musanze with 280, and Rubavu with 250 certified trainees."
>
  <BarChart data={districtData} />
</div>
```

**Interactive Elements:**
```typescript
<button
  aria-label="Export dashboard data as CSV"
  aria-describedby="export-help"
  onClick={handleExport}
>
  Export
</button>
<span id="export-help" className="sr-only">
  Downloads a CSV file containing all dashboard data
</span>
```

**Filter Accessibility:**
```typescript
<div role="search" aria-label="Dashboard filters">
  <label htmlFor="district-filter" className="sr-only">
    Filter by district
  </label>
  <select
    id="district-filter"
    aria-label="Select districts to filter"
    onChange={handleDistrictChange}
  >
    <option value="">All Districts</option>
    {districts.map((d) => (
      <option key={d} value={d}>
        {d}
      </option>
    ))}
  </select>
</div>
```

### 9.2 Keyboard Navigation Plan

**Focus Management:**
```typescript
// Custom hook for focus trap
const useFocusTrap = (ref: RefObject<HTMLElement>) => {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const focusableElements = element.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[
      focusableElements.length - 1
    ] as HTMLElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    element.addEventListener('keydown', handleKeyDown);
    return () => element.removeEventListener('keydown', handleKeyDown);
  }, [ref]);
};
```

**Keyboard Shortcuts:**
```typescript
const useKeyboardShortcuts = () => {
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ctrl/Cmd + E: Export
      if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
        e.preventDefault();
        handleExport();
      }

      // Ctrl/Cmd + F: Focus search
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }

      // Escape: Clear filters
      if (e.key === 'Escape') {
        clearFilters();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);
};
```

**Tab Navigation Order:**
1. Skip to main content link
2. Header navigation
3. Filter controls (date range → district → search)
4. Chart sections (in reading order)
5. Leaderboard tabs
6. Export buttons
7. Footer links

### 9.3 Color Contrast Requirements

**WCAG AA Compliance:**
```typescript
// Tailwind config with accessible colors
module.exports = {
  theme: {
    extend: {
      colors: {
        // All colors meet WCAG AA standards (4.5:1 for normal text)
        primary: {
          50: '#EFF6FF',   // Background
          600: '#2563EB',  // Interactive elements (contrast: 4.5:1)
          700: '#1D4ED8',  // Text on light bg (contrast: 7:1)
        },
        success: {
          600: '#059669',  // Contrast: 4.5:1
          700: '#047857',  // Contrast: 7:1
        },
        danger: {
          600: '#DC2626',  // Contrast: 4.5:1
          700: '#B91C1C',  // Contrast: 7:1
        },
      },
    },
  },
};
```

**Chart Color Accessibility:**
```typescript
// Use colorblind-friendly palette
export const ACCESSIBLE_CHART_COLORS = [
  '#0173B2', // Blue
  '#DE8F05', // Orange
  '#029E73', // Green
  '#CC78BC', // Purple
  '#CA9161', // Brown
  '#949494', // Gray
  '#ECE133', // Yellow
  '#56B4E9', // Sky blue
];

// Ensure sufficient contrast for text on colored backgrounds
export const getTextColor = (backgroundColor: string): string => {
  const rgb = hexToRgb(backgroundColor);
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance > 0.5 ? '#000000' : '#FFFFFF';
};
```

### 9.4 Screen Reader Support

**Live Regions:**
```typescript
<div
  role="status"
  aria-live="polite"
  aria-atomic="true"
  className="sr-only"
>
  {isLoading && 'Loading dashboard data...'}
  {error && `Error: ${error.message}`}
  {data && `Dashboard loaded with ${data.totals.total} total trainees`}
</div>
```

**Descriptive Labels:**
```typescript
// Provide context for screen readers
<table aria-label="Top 10 trainers leaderboard">
  <caption className="sr-only">
    Ranking of top 10 trainers by number of certified trainees
  </caption>
  <thead>
    <tr>
      <th scope="col">Rank</th>
      <th scope="col">Trainer Name</th>
      <th scope="col">Certified</th>
      <th scope="col">Total</th>
      <th scope="col">Completion Rate</th>
    </tr>
  </thead>
  <tbody>
    {/* Table rows */}
  </tbody>
</table>
```

### 9.5 Semantic HTML

**Proper Document Structure:**
```typescript
<main id="main-content" role="main">
  <h1 className="text-3xl font-bold">E-Learning Progress Dashboard</h1>
  
  <section aria-labelledby="completion-rate-heading">
    <h2 id="completion-rate-heading">Course Completion Rate</h2>
    {/* Charts */}
  </section>
  
  <section aria-labelledby="time-series-heading">
    <h2 id="time-series-heading">Completion Over Time</h2>
    {/* Time series charts */}
  </section>
  
  <section aria-labelledby="leaderboard-heading">
    <h2 id="leaderboard-heading">Top 10 Leaderboards</h2>
    {/* Leaderboard tables */}
  </section>
</main>
```

---

## 10. File-by-File Breakdown

### 10.1 Configuration Files

| File | Purpose | Key Contents |
|------|---------|--------------|
| `package.json` | Project dependencies and scripts | React 18, TypeScript, Tailwind, ApexCharts, Vite |
| `vite.config.ts` | Vite build configuration | Path aliases, build optimizations, dev server |
| `tsconfig.json` | TypeScript compiler options | Strict mode, path mappings, JSX config |
| `tailwind.config.js` | Tailwind CSS configuration | Custom colors, responsive breakpoints, plugins |
| `postcss.config.js` | PostCSS configuration | Tailwind, autoprefixer |
| `.eslintrc.cjs` | ESLint rules | React, TypeScript, accessibility rules |
| `.env.example` | Environment variables template | API URLs, feature flags |

### 10.2 Entry Point Files

| File | Purpose | Lines (Est.) |
|------|---------|--------------|
| `index.html` | HTML entry point | 20 |
| `src/main.tsx` | React entry point | 15 |
| `src/App.tsx` | Root component | 30 |
| `src/vite-env.d.ts` | Vite type definitions | 5 |

### 10.3 Type Definition Files

| File | Purpose | Lines (Est.) |
|------|---------|--------------|
| `src/types/dashboard.types.ts` | Core dashboard types | 80 |
| `src/types/chart.types.ts` | Chart-specific types | 60 |
| `src/types/filter.types.ts` | Filter types | 40 |
| `src/types/api.types.ts` | API response types | 50 |
| `src/types/index.ts` | Type exports | 10 |

**Example: `dashboard.types.ts`**
```typescript
export interface Totals {
  total: number;
  certified: number;
  completion_rate: string;
}

export interface DistrictRow {
  district: string;
  total: number;
  certified: number;
}

export interface TimePoint {
  date: string;
  cumulative_certified: number;
  completion_rate: string;
}

export interface TrainerRow {
  trainer_name: string;
  total: number;
  certified: number;
}

export interface SchoolRow {
  school_name: string;
  total: number;
  certified: number;
}

export interface Leaderboards {
  trainers: TrainerRow[];
  districts: DistrictRow[];
  schools: SchoolRow[];
}

export interface DashboardPayload {
  totals: Totals;
  districts: DistrictRow[];
  time_series: TimePoint[];
  leaderboards: Leaderboards;
}
```

### 10.4 Context Files

| File | Purpose | Lines (Est.) |
|------|---------|--------------|
| `src/context/DashboardContext.tsx` | Dashboard data context | 100 |
| `src/context/DashboardContext.types.ts` | Dashboard context types | 30 |
| `src/context/FilterContext.tsx` | Filter state context | 120 |
| `src/context/FilterContext.types.ts` | Filter context types | 40 |
| `src/context/index.ts` | Context exports | 5 |

### 10.5 Hook Files

| File | Purpose | Lines (Est.) |
|------|---------|--------------|
| `src/hooks/useDashboardData.ts` | Access dashboard data | 15 |
| `src/hooks/useFilteredData.ts` | Get filtered data | 80 |
| `src/hooks/useExport.ts` | Export functionality | 100 |
| `src/hooks/useChartResize.ts` | Responsive chart sizing | 40 |
| `src/hooks/index.ts` | Hook exports | 5 |

### 10.6 Service Files

| File | Purpose | Lines (Est.) |
|------|---------|--------------|
| `src/services/api/dashboardApi.ts` | API abstraction | 80 |
| `src/services/api/apiClient.ts` | HTTP client | 100 |
| `src/services/mock/mockDataService.ts` | Mock data loader | 60 |
| `src/services/export/csvExport.ts` | CSV export logic | 80 |
| `src/services/export/pngExport.ts` | PNG export logic | 60 |
| `src/services/index.ts` | Service exports | 10 |

### 10.7 Utility Files

| File | Purpose | Lines (Est.) |
|------|---------|--------------|
| `src/utils/dataTransformers.ts` | Data transformation | 200 |
| `src/utils/dateUtils.ts` | Date utilities | 80 |
| `src/utils/chartHelpers.ts` | Chart helpers | 100 |
| `src/utils/filterUtils.ts` | Filter logic | 120 |
| `src/utils/formatters.ts` | Formatters | 60 |
| `src/utils/validators.ts` | Validation | 80 |
| `src/utils/index.ts` | Utility exports | 10 |

### 10.8 Component Files

#### Common Components (8 files, ~400 lines)
- `Button/Button.tsx` (50 lines)
- `Card/Card.tsx` (60 lines)
- `LoadingSpinner/LoadingSpinner.tsx` (30 lines)
- `ErrorBoundary/ErrorBoundary.tsx` (80 lines)

#### Filter Components (12 files, ~600 lines)
- `DateRangeFilter/DateRangeFilter.tsx` (100 lines)
- `DistrictFilter/DistrictFilter.tsx` (80 lines)
- `SearchFilter/SearchFilter.tsx` (60 lines)
- `FilterBar/FilterBar.tsx` (120 lines)

#### Chart Components (16 files, ~1000 lines)
- `PieChart/PieChart.tsx` (80 lines)
- `PieChart/PieChart.config.ts` (100 lines)
- `BarChart/BarChart.tsx` (100 lines)
- `BarChart/BarChart.config.ts` (120 lines)
- `AreaChart/AreaChart.tsx` (100 lines)
- `AreaChart/AreaChart.config.ts` (150 lines)
- `ChartWrapper/ChartWrapper.tsx` (120 lines)

#### Section Components (12 files, ~800 lines)
- `CompletionRateSection/CompletionRateSection.tsx` (150 lines)
- `CompletionOverTimeSection/CompletionOverTimeSection.tsx` (120 lines)
- `LeaderboardSection/LeaderboardSection.tsx` (200 lines)
- `LeaderboardSection/LeaderboardTabs.tsx` (80 lines)
- `LeaderboardSection/LeaderboardTable.tsx` (120 lines)

#### Layout Components (8 files, ~400 lines)
- `Header/Header.tsx` (100 lines)
- `DashboardLayout/DashboardLayout.tsx` (150 lines)

#### Export Components (4 files, ~200 lines)
- `ExportButton/ExportButton.tsx` (80 lines)

### 10.9 Style Files

| File | Purpose | Lines (Est.) |
|------|---------|--------------|
| `src/styles/index.css` | Global styles + Tailwind | 50 |
| `src/styles/charts.css` | Chart-specific styles | 30 |

### 10.10 Constant Files

| File | Purpose | Lines (Est.) |
|------|---------|--------------|
| `src/constants/chartConfig.ts` | Default chart configs | 100 |
| `src/constants/colors.ts` | Color palette | 50 |
| `src/constants/routes.ts` | Route constants | 20 |
| `src/constants/index.ts` | Constant exports | 5 |

### 10.11 Public Assets

| File | Purpose |
|------|---------|
| `public/data/dashboard-sample.json` | Mock dashboard data |
| `public/favicon.ico` | Site favicon |
| `public/index.html` | HTML template |

### 10.12 Total File Count Summary

| Category | Files | Estimated Lines |
|----------|-------|-----------------|
| Configuration | 7 | 300 |
| Entry Points | 4 | 70 |
| Types | 5 | 240 |
| Contexts | 5 | 295 |
| Hooks | 5 | 240 |
| Services | 6 | 390 |
| Utils | 7 | 650 |
| Components | 60 | 3,400 |
| Styles | 2 | 80 |
| Constants | 4 | 175 |
| Public Assets | 3 | N/A |
| **Total** | **108** | **~5,840** |

---

## 11. Implementation Phases

### Phase 1: Foundation & Mock Data (Week 1-2)

**Goals:**
- Set up project structure
- Implement mock data loading
- Create basic layout and routing

**Tasks:**
1. Initialize Vite + React + TypeScript project
2. Configure Tailwind CSS
3. Set up ESLint and Prettier
4. Create type definitions
5. Implement mock data service
6. Build basic layout components
7. Create error boundary

**Deliverables:**
- Working dev environment
- Mock data loading
- Basic responsive layout

### Phase 2: Core Components (Week 3-4)

**Goals:**
- Build reusable UI components
- Implement filter system
- Create chart wrappers

**Tasks:**
1. Build common components (Button, Card, etc.)
2. Implement filter components
3. Create chart wrapper with loading states
4. Set up context providers
5. Implement custom hooks

**Deliverables:**
- Complete component library
- Working filter system
- Context-based state management

### Phase 3: Data Visualization (Week 5-6)

**Goals:**
- Implement all chart types
- Configure ApexCharts
- Add interactivity

**Tasks:**
1. Implement PieChart component
2. Implement BarChart component
3. Implement AreaChart components (2x)
4. Configure chart options
5. Add tooltips and interactions
6. Implement responsive behavior

**Deliverables:**
- All 4 chart types working
- Interactive visualizations
- Responsive charts

### Phase 4: Leaderboards & Sections (Week 7)

**Goals:**
- Build leaderboard functionality
- Assemble dashboard sections
- Implement data transformations

**Tasks:**
1. Create leaderboard table component
2. Implement tab navigation
3. Build section components
4. Connect data transformers
5. Add sorting and filtering

**Deliverables:**
- Working leaderboards
- Complete dashboard sections
- Data flow working end-to-end

### Phase 5: Export & Polish (Week 8)

**Goals:**
- Add export functionality
- Optimize performance
- Ensure accessibility

**Tasks:**
1. Implement CSV export
2. Implement PNG export
3. Add loading skeletons
4. Optimize bundle size
5. Add accessibility features
6. Conduct performance testing

**Deliverables:**
- Export functionality
- Performance optimizations
- Accessibility compliance

### Phase 6: Testing & Documentation (Week 9)

**Goals:**
- Write tests
- Create documentation
- Prepare for deployment

**Tasks:**
1. Write unit tests
2. Write integration tests
3. Create user documentation
4. Write technical documentation
5. Prepare deployment guide

**Deliverables:**
- Test coverage >80%
- Complete documentation
- Deployment-ready application

### Phase 7: API Integration Prep (Week 10)

**Goals:**
- Prepare for Phase 2 API integration
- Create API client
- Test with existing Node.js API

**Tasks:**
1. Implement API client
2. Create API integration layer
3. Test with `/getdashboardsummary` endpoint
4. Add error handling
5. Implement retry logic
6. Add caching

**Deliverables:**
- API-ready architecture
- Tested integration
- Migration guide

---

## 12. Technical Decisions & Rationale

### 12.1 Why Vite over Create React App?

**Decision:** Use Vite as the build tool

**Rationale:**
- **Faster Development:** Vite's dev server starts instantly vs CRA's 30+ seconds
- **Better Performance:** Native ES modules, no bundling in dev
- **Smaller Bundle:** Optimized production builds with Rollup
- **Modern Tooling:** Built for modern browsers, better TypeScript support
- **Future-Proof:** Active development, growing ecosystem

**Trade-offs:**
- Less mature than CRA (acceptable for new projects)
- Fewer plugins (but sufficient for our needs)

### 12.2 Why Context API over Redux?

**Decision:** Use React Context API for state management

**Rationale:**
- **Simplicity:** No external dependencies, built into React
- **Sufficient Complexity:** Dashboard has limited global state needs
- **Performance:** With proper memoization, performance is comparable
- **Learning Curve:** Easier for team members to understand
- **Bundle Size:** No additional library weight

**When to Reconsider:**
- If state becomes highly complex (>5 contexts)
- If time-travel debugging is needed
- If middleware is required

### 12.3 Why ApexCharts over D3.js?

**Decision:** Use ApexCharts for data visualization

**Rationale:**
- **Ease of Use:** Declarative API, less code required
- **Built-in Features:** Tooltips, legends, animations out of the box
- **Responsive:** Automatic responsive behavior
- **TypeScript Support:** Good type definitions
- **Performance:** Optimized for common chart types
- **Maintenance:** Less custom code to maintain

**Trade-offs:**
- Less flexibility than D3.js (acceptable for standard charts)
- Larger bundle size than custom D3 implementation

### 12.4 Why TypeScript?

**Decision:** Use TypeScript throughout the project

**Rationale:**
- **Type Safety:** Catch errors at compile time
- **Better IDE Support:** Autocomplete, refactoring
- **Documentation:** Types serve as inline documentation
- **Maintainability:** Easier to refactor and maintain
- **Team Collaboration:** Clear contracts between components

**Trade-offs:**
- Initial setup time (minimal with Vite)
- Learning curve for team (mitigated by good types)

### 12.5 Why Tailwind CSS?

**Decision:** Use Tailwind CSS for styling

**Rationale:**
- **Rapid Development:** Utility-first approach speeds up development
- **Consistency:** Design system built-in
- **Performance:** PurgeCSS removes unused styles
- **Responsive:** Mobile-first responsive utilities
- **Customization:** Easy to extend with custom values

**Trade-offs:**
- HTML can become verbose (mitigated by components)
- Learning curve for utility classes

### 12.6 Why Mock Data First?

**Decision:** Phase 1 uses mock JSON data

**Rationale:**
- **Parallel Development:** Frontend can progress without waiting for API
- **Predictable Testing:** Consistent data for development
- **Faster Iteration:** No API dependencies during development
- **Easy Migration:** Abstraction layer makes API switch seamless

**Migration Strategy:**
- Change `VITE_DATA_SOURCE` environment variable
- API client already implemented
- No component changes required

### 12.7 Component Architecture Decisions

**Decision:** Feature-based component organization

**Rationale:**
- **Scalability:** Easy to add new features
- **Maintainability:** Related code stays together
- **Reusability:** Clear separation of concerns
- **Testing:** Easier to test isolated features

**Structure:**
```
components/
├── common/      # Reusable across features
├── filters/     # Filter-specific
├── charts/      # Chart-specific
├── sections/    # Dashboard sections
└── layout/      # Layout components
```

### 12.8 Performance Strategy

**Decision:** Aggressive optimization from the start

**Rationale:**
- **User Experience:** Fast load times critical for dashboards
- **Data Volume:** Large datasets require optimization
- **Mobile Support:** Performance crucial on mobile devices
- **Scalability:** Optimizations prevent future issues

**Key Optimizations:**
1. Code splitting by route and component
2. Memoization of expensive calculations
3. Lazy loading of charts
4. Debounced search and filters
5. Virtual scrolling for large lists

### 12.9 Accessibility First

**Decision:** Build accessibility in from the start

**Rationale:**
- **Compliance:** WCAG AA standards required
- **Usability:** Benefits all users, not just those with disabilities
- **SEO:** Better semantic HTML improves SEO
- **Future-Proof:** Easier than retrofitting

**Implementation:**
- Semantic HTML throughout
- ARIA labels on all interactive elements
- Keyboard navigation support
- Color contrast compliance
- Screen reader testing

### 12.10 Testing Strategy

**Decision:** Comprehensive testing approach

**Rationale:**
- **Reliability:** Catch bugs before production
- **Refactoring:** Safe to make changes
- **Documentation:** Tests document expected behavior
- **Confidence:** Deploy with confidence

**Testing Pyramid:**
1. **Unit Tests (70%):** Utils, hooks, services
2. **Integration Tests (20%):** Component interactions
3. **E2E Tests (10%):** Critical user flows

**Tools:**
- Vitest for unit tests
- React Testing Library for component tests
- Playwright for E2E tests

---

## Appendix A: Mock Data Structure

**File:** `public/data/dashboard-sample.json`

```json
{
  "totals": {
    "total": 1000,
    "certified": 750,
    "completion_rate": "75.0"
  },
  "districts": [
    {
      "district": "Kigali",
      "total": 300,
      "certified": 250
    },
    {
      "district": "Musanze",
      "total": 200,
      "certified": 180
    }
    // ... up to 30 districts
  ],
  "time_series": [
    {
      "date": "2024-01-01",
      "cumulative_certified": 100,
      "completion_rate": "10.0"
    },
    {
      "date": "2024-01-02",
      "cumulative_certified": 150,
      "completion_rate": "15.0"
    }
    // ... daily data points
  ],
  "leaderboards": {
    "trainers": [
      {
        "trainer_name": "John Doe",
        "total": 50,
        "certified": 45
      }
      // ... top 10 trainers
    ],
    "districts": [
      {
        "district": "Kigali",
        "total": 300,
        "certified": 250
      }
      // ... top 10 districts
    ],
    "schools": [
      {
        "school_name": "School A",
        "total": 100,
        "certified": 90
      }
      // ... top 10 schools
    ]
  }
}
```

---

## Appendix B: Environment Variables

**File:** `.env.example`

```bash
# Data Source: 'mock' or 'api'
VITE_DATA_SOURCE=mock

# API Configuration (Phase 2)
VITE_API_BASE_URL=http://localhost:3030
VITE_API_TIMEOUT=10000

# Feature Flags
VITE_ENABLE_EXPORT=true
VITE_ENABLE_FILTERS=true
VITE_ENABLE_ANIMATIONS=true

# Performance
VITE_CACHE_TTL=300000
VITE_DEBOUNCE_DELAY=300

# Analytics (Optional)
VITE_ANALYTICS_ID=
```

---

## Appendix C: Package.json Dependencies

```json
{
  "name": "tvet-dashboard",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "format": "prettier --write \"src/**/*.{ts,tsx,css}\"",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "apexcharts": "^3.45.0",
    "react-apexcharts": "^1.4.1"
  },
  "devDependencies": {
    "@types/react": "^18.2.43",
    "@types/react-dom": "^18.2.17",
    "@typescript-eslint/eslint-plugin": "^6.14.0",
    "@typescript-eslint/parser": "^6.14.0",
    "@vitejs/plugin-react": "^4.2.1",
    "autoprefixer": "^10.4.16",
    "eslint": "^8.55.0",
    "eslint-plugin-react-hooks": "^4.6.0",
    "eslint-plugin-react-refresh": "^0.4.5",
    "eslint-plugin-jsx-a11y": "^6.8.0",
    "postcss": "^8.4.32",
    "prettier": "^3.1.1",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.2.2",
    "vite": "^5.0.8",
    "vitest": "^1.0.4",
    "@testing-library/react": "^14.1.2",
    "@testing-library/jest-dom": "^6.1.5",
    "@testing-library/user-event": "^14.5.1"
  }
}
```

---

## Conclusion

This architecture document provides a comprehensive blueprint for implementing the E-Learning Progress Dashboard. The design prioritizes:

1. **Maintainability:** Clear separation of concerns, modular components
2. **Performance:** Optimized rendering, code splitting, memoization
3. **Scalability:** Easy to extend with new features
4. **Accessibility:** WCAG AA compliant from the start
5. **Developer Experience:** TypeScript, modern tooling, clear patterns

The architecture is designed to support both Phase 1 (mock data) and Phase 2 (API integration) with minimal changes, ensuring a smooth transition as the project evolves.

**Next Steps:**
1. Review and approve this architecture
2. Set up development environment
3. Begin Phase 1 implementation
4. Conduct regular architecture reviews
5. Update documentation as needed

---

**Document Version:** 1.0  
**Last Updated:** October 26, 2024  
**Author:** Kilo Code (Architect Mode)  
**Status:** Ready for Review
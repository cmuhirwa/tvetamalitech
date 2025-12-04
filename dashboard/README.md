# E-Learning Progress Dashboard

A React-based dashboard for visualizing TVET Amalitech training completion data.

## Tech Stack

- **Framework:** React 18+ with TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **Charts:** ApexCharts
- **State Management:** React Context API + Custom Hooks

## Project Structure

```
dashboard/
├── public/
│   └── data/              # Mock data (Phase 1)
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── common/        # Generic components
│   │   ├── filters/       # Filter components
│   │   ├── charts/        # Chart components
│   │   ├── sections/      # Dashboard sections
│   │   ├── layout/        # Layout components
│   │   └── export/        # Export functionality
│   ├── contexts/          # React Context providers
│   ├── lib/
│   │   ├── api/           # API services
│   │   ├── hooks/         # Custom React hooks
│   │   ├── utils/         # Utility functions
│   │   └── constants/     # Application constants
│   ├── types/             # TypeScript type definitions
│   └── styles/            # Global styles
└── ...config files
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env.local
```

3. Start development server:
```bash
npm run dev
```

The application will open at `http://localhost:3000`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript compiler check

## Environment Variables

See `.env.example` for available configuration options.

## Development Phases

### Phase 1: Foundation & Mock Data (Current)
- ✅ Project structure setup
- ✅ Tailwind CSS configuration
- ⏳ Component implementation
- ⏳ Mock data integration

### Phase 2: API Integration (Future)
- API client implementation
- Real-time data fetching
- Error handling & retry logic

## Architecture

For detailed architecture documentation, see [ARCHITECTURE.md](./ARCHITECTURE.md)

## License

Private - TVET Amalitech Training Dashboard

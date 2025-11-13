# Dynamic Resume & Portfolio Builder

## Overview

A full-stack web application for creating professional resumes with drag-and-drop functionality, multiple themes, and automatic integration with GitHub repositories and Medium articles. The application provides a live preview of the resume, supports PDF export, and persists data locally in the browser.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**React with TypeScript**: The application uses a modern React setup with TypeScript for type safety. The client-side application is built with Vite as the build tool and bundler.

**Component Structure**: The UI is organized into distinct layers:
- **Pages**: Single home page that serves as the main entry point
- **Contexts**: ResumeContext provides centralized state management for resume data
- **Components**: Reusable UI components organized by feature (sections, preview, builder)
- **UI Library**: Shadcn UI components provide the foundation for consistent design

**State Management**: The application uses React Context (ResumeContext) for managing resume state globally, combined with localStorage for persistence. TanStack Query handles server-state for GitHub and Medium API requests.

**Routing**: Wouter provides lightweight client-side routing, though the application is primarily single-page.

**Drag-and-Drop**: @hello-pangea/dnd (maintained fork of react-beautiful-dnd) enables section reordering with an intuitive drag-and-drop interface.

**Styling System**: Tailwind CSS with a custom configuration supporting two distinct theme modes (Classic Professional and Modern Minimal). Themes are toggled via CSS classes and use CSS custom properties for color tokens.

**Data Flow**:
1. User interactions update ResumeContext
2. Changes automatically persist to localStorage
3. Live preview re-renders on state changes
4. External API calls (GitHub, Medium) are managed via TanStack Query with caching

### Backend Architecture

**Dual Server Setup**: The application runs two backend servers:
- **Node.js/Express Server** (main): Serves the React application and proxies API requests
- **Flask Server** (Python): Handles API endpoints for GitHub/Medium integration and PDF generation

**Express Server Responsibilities**:
- Serve static files in production
- Development mode: Vite middleware for HMR
- Proxy `/api/*` requests to Flask backend
- Spawn and manage Flask subprocess

**Flask API Endpoints**:
- `GET /api/github/repos/<username>`: Fetch GitHub repositories
- `GET /api/medium/articles/<username>`: Parse Medium RSS feed
- `POST /api/export/pdf`: Generate PDF from resume HTML (WeasyPrint)

**API Integration Strategy**: The backend acts as a proxy/aggregator for third-party services (GitHub REST API, Medium RSS) to avoid CORS issues and provide a unified API surface.

**PDF Generation**: Server-side rendering using WeasyPrint (Python library) ensures consistent, high-quality PDF output with proper CSS support.

### Data Storage

**Client-Side Persistence**: Resume data is stored in browser localStorage as JSON. This approach:
- Eliminates need for user accounts/authentication
- Provides instant save/load
- Maintains privacy (data never leaves the browser except for API calls)
- Supports export/import for backup and sharing

**Schema Definition**: Zod schemas in `shared/schema.ts` define the data structure for:
- Personal information
- Resume sections (About, Experience, Projects, Articles, Contact)
- GitHub repositories
- Medium articles

**Database Configuration**: Drizzle ORM is configured with PostgreSQL (via Neon Database) but not currently utilized. The infrastructure is in place for future server-side persistence if needed.

### External Dependencies

**Third-Party Services**:
- **GitHub REST API**: Fetch public repositories for a given username (unauthenticated)
- **Medium RSS Feed**: Parse blog articles via RSS (no API key required)

**UI Component Library**: Shadcn UI (Radix UI primitives) provides accessible, unstyled components that are customized via Tailwind classes.

**Font Loading**: Google Fonts CDN serves multiple font families:
- Inter (modern theme)
- Poppins (modern theme)
- Merriweather (classic theme serif)
- Open Sans (classic theme sans-serif)

**Python Dependencies**:
- Flask: Web framework for API server
- Flask-CORS: Enable cross-origin requests
- WeasyPrint: HTML-to-PDF conversion
- feedparser: RSS feed parsing
- requests: HTTP client for GitHub API

**Build Tools**:
- Vite: Frontend build tool and dev server
- esbuild: Backend bundling (via Vite and npm build script)
- PostCSS/Autoprefixer: CSS processing

**Design System**: Custom Tailwind configuration extends the default theme with:
- Two complete color schemes (classic/modern)
- Custom border radius values
- Typography scale
- Shadow system
- CSS custom properties for dynamic theming
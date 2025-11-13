# Dynamic Resume & Portfolio Builder

A full-stack web application that allows users to create beautiful, professional resumes with drag-and-drop functionality, multiple themes, and automatic GitHub & Medium integration.

## Features

### Core Functionality
- **Drag-and-Drop Builder**: Reorder resume sections with intuitive drag-and-drop interface
- **Multiple Template Themes**: 
  - Classic Professional (Navy & Sky Blue, Serif typography)
  - Modern Minimal (Charcoal & Lime, Contemporary sans-serif)
- **GitHub Integration**: Automatically fetch and display your latest repositories
- **Medium Integration**: Pull your Medium articles via RSS feed
- **PDF Export**: Server-side PDF generation with WeasyPrint
- **JSON Export/Import**: Save and restore your resume data
- **LocalStorage Persistence**: Your work is automatically saved

### Resume Sections
- **About Me**: Rich text bio with character count
- **Experience**: Timeline-style work history with company, role, dates, and descriptions
- **Projects**: Grid display of GitHub repositories with stars and languages
- **Articles**: List of Medium blog posts with publication dates
- **Contact**: Professional contact information with icons

## Tech Stack

### Frontend
- **React** with TypeScript
- **Tailwind CSS** for styling
- **@hello-pangea/dnd** for drag-and-drop functionality
- **TanStack Query** for data fetching
- **Wouter** for routing
- **Shadcn UI** components

### Backend
- **Flask** (Python 3)
- **WeasyPrint** for PDF generation
- **CORS** enabled for cross-origin requests
- **GitHub REST API** integration
- **Medium RSS feed** parsing

## Setup Instructions

### Prerequisites
- Node.js 20+ installed
- Python 3.11+ installed
- Modern web browser

### Installation

1. **Install Dependencies**
   ```bash
   # Install Node.js dependencies
   npm install
   
   # Install Python dependencies
   pip install flask flask-cors weasyprint requests feedparser
   ```

2. **Environment Setup**
   No API keys required! The app uses public APIs for GitHub and Medium.

3. **Run the Application**
   ```bash
   # Start the development server (runs both frontend and backend)
   npm run dev
   ```

   The application will be available at `http://localhost:5000`

## Usage Guide

### Getting Started
1. Enter your name and professional title in the header
2. Click "Add Section" to start building your resume
3. Choose from available section types:
   - About Me
   - Experience
   - Projects (GitHub)
   - Articles (Medium)
   - Contact

### Adding Content
- **About Me**: Click edit to add your bio
- **Experience**: Add work history entries with dates and descriptions
- **Projects**: Enter your GitHub username and click "Fetch" to load repositories
- **Articles**: Enter your Medium username to display your articles
- **Contact**: Add email, phone, LinkedIn, GitHub, and website links

### Customization
- **Theme Switcher**: Click the theme button in the header to toggle between Classic Professional and Modern Minimal
- **Reordering**: Drag sections using the grip handle (⋮⋮) to reorder them

### Export Options
- **Export as PDF**: Download a professionally formatted PDF resume
- **Export as JSON**: Save your resume data for backup or sharing
- **Import JSON**: Restore a previously exported resume

## API Endpoints

### GitHub Repositories
```
GET /api/github/repos/:username
```
Fetches public repositories for the specified GitHub user.

### Medium Articles
```
GET /api/medium/articles/:username
```
Fetches articles from Medium RSS feed for the specified user.

### PDF Export
```
POST /api/export/pdf
```
Generates a PDF from the resume data.

Request body:
```json
{
  "resumeData": {
    "personalInfo": { "name": "...", "title": "..." },
    "theme": "classic",
    "sections": [...]
  }
}
```

## Deployment

### Frontend (Vercel)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Deploy with default settings

### Backend (PythonAnywhere / Railway)
1. Upload `api/app.py` to your Python hosting service
2. Install dependencies: `flask flask-cors weasyprint requests feedparser`
3. Set environment variable: `FLASK_PORT=5001`
4. Update frontend to point to your backend URL

## Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/    # UI components
│   │   ├── contexts/      # React contexts
│   │   ├── pages/         # Page components
│   │   └── lib/           # Utilities
│   └── public/
├── api/                    # Flask backend
│   └── app.py
├── server/                 # Express proxy server
│   └── routes.ts
└── shared/                 # Shared TypeScript types
    └── schema.ts
```

## Features Showcase

### Drag-and-Drop
- Intuitive section reordering
- Visual feedback during drag
- Smooth animations

### Theme System
- **Classic Professional**: Traditional, corporate-friendly design with serif headings
- **Modern Minimal**: Clean, contemporary aesthetic with bold accent colors
- Instant theme switching with no data loss

### Smart Integrations
- GitHub: Displays repository name, description, language, and star count
- Medium: Shows article title, excerpt, and publication date
- Automatic data fetching with loading states

### PDF Generation
- Server-side rendering for consistent output
- Theme-aware styling (colors match selected theme)
- Professional formatting suitable for job applications

## Browser Support
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## License
MIT

## Credits
Built for Full Stack Web Development Assignment

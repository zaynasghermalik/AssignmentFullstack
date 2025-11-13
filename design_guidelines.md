# Design Guidelines: Dynamic Resume & Portfolio Builder

## Design Approach
**Utility-Focused Application** - This is a productivity tool where functionality and clarity take precedence. The design should be clean, professional, and support the core drag-and-drop resume building workflow without visual distractions.

## Template Theme System

### Theme 1: Classic Professional
- **Primary Color**: Navy #1E3A8A
- **Accent Color**: Sky Blue #38BDF8
- **Typography**: Serif font for headings (e.g., Merriweather, Lora), clean sans-serif for body text (e.g., Open Sans, Roboto)
- **Character**: Traditional, corporate-friendly, timeless elegance

### Theme 2: Modern Minimal
- **Primary Color**: Charcoal #374151
- **Accent Color**: Lime #84CC16
- **Typography**: Inter or Poppins throughout for a contemporary feel
- **Character**: Clean, bold, contemporary aesthetic

## Layout & Spacing
- **Spacing System**: Use Tailwind units of 2, 4, 6, and 8 (p-2, m-4, gap-6, py-8)
- **Containers**: max-w-6xl for main content areas, max-w-4xl for resume preview
- **Grid**: Two-column layout for builder interface - left sidebar for controls (w-80), right side for live preview (flex-1)

## Typography Hierarchy
**Theme-Specific Implementation**:
- Headings: text-3xl (section titles), text-2xl (subsections), text-xl (card headers)
- Body: text-base for primary content, text-sm for metadata/supporting info
- Weight: font-bold for headings, font-semibold for emphasis, font-normal for body

## Core Components

### Builder Interface
- **Section Cards**: Draggable cards with grab handle icon on left, section content in center, edit/delete actions on right
- **Control Sidebar**: Theme switcher toggle, add section dropdown, export buttons (PDF/JSON), import button
- **Live Preview Panel**: Real-time resume rendering that updates as sections are reordered or edited

### Resume Sections
- **About Me**: Large text area with character count, optional profile image upload placeholder
- **Experience**: Timeline-style entries with company, role, dates, description fields
- **Projects**: Grid display (2 columns on desktop) showing GitHub repos with repo name, description, stars, language
- **Medium Articles**: List view with article title, publication date, reading time, excerpt
- **Contact**: Simple form-style display with icon + text pairs (email, phone, LinkedIn, GitHub)

### Navigation & Controls
- **Top Bar**: App logo/title on left, theme toggle in center, export actions on right
- **Drag Handles**: Six-dot icon (⋮⋮) in accent color on hover
- **Action Buttons**: Rounded buttons (rounded-lg) with clear hierarchy - primary actions in accent color, secondary in neutral

## Interactions & States
- **Drag-and-Drop**: Subtle lift effect (shadow-lg) during drag, dotted border placeholder for drop zone
- **Hover States**: Subtle background color change (hover:bg-gray-50 or theme equivalent) on interactive elements
- **Form Inputs**: Consistent border styling (border-2), focus ring in accent color
- **No Animations**: Keep interface snappy and professional - avoid distracting transitions

## Data Display Components
- **GitHub Repos**: Card layout with repository icon, name as heading, description text, metadata row (language badge, star count)
- **Medium Posts**: Clean list items with publication date badge, title (text-lg font-semibold), excerpt (text-sm text-gray-600)
- **Empty States**: Centered icon + message + action button when no content exists

## Responsive Behavior
- **Desktop (lg:)**: Full two-column builder interface
- **Tablet (md:)**: Stacked layout - controls above preview
- **Mobile (base)**: Single column, collapsible sidebar, touch-friendly drag handles (larger hit areas)

## Accessibility
- Form labels for all inputs
- ARIA labels for drag handles and icon buttons
- Keyboard navigation support for reordering (arrow keys)
- Sufficient color contrast in both themes (WCAG AA minimum)

## No Hero/Marketing Elements
This is a tool interface, not a marketing site. Launch directly into the builder interface with minimal onboarding. A simple welcome message or quick-start tooltip is sufficient for first-time users.
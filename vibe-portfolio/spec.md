## Project Specification: Vibe Portfolio

### 1. Goals and Non-Functional Requirements

- **Primary goal**: Personal portfolio web application to showcase resume/CV, AI-focused projects, and personal hobbies with a sleek, modern, dark-mode aesthetic.
- **Audience**: Recruiters, hiring managers, technical peers, and collaborators.
- **Key qualities**:
  - **Responsive** across desktop, tablet, and mobile.
  - **Fast** perceived performance, minimal blocking calls.
  - **Accessible** (semantic structure, keyboard navigation, sensible contrast).
  - **Maintainable** via clear separation of concerns and module boundaries.
  - **Extensible** for future sections (e.g., blog, publications).

### 2. High-Level Architecture

- **Client-only web application**:
  - Single-page-application style navigation between sections (Navbar anchors or equivalent).
  - All content rendered on the client; external APIs called directly from the client.
- **Core segments**:
  - **Shell/Layout** (app container, shared theme, layout scaffolding).
  - **Primary sections**:
    - `Navbar`
    - `Hero` (intro + highlight)
    - `Resume` (education, experience, skills)
    - `GitHub Projects` (driven by GitHub REST API)
    - `Hobbies / F1 Dashboard` (static + optional data-driven widgets)
  - **Infrastructure**:
    - API service modules (GitHub, optional weather).
    - Shared UI primitives (buttons, cards, layout, typography).
    - Shared hooks (data fetching, viewport, theme toggle, etc.).

### 3. File and Directory Structure

All paths are specified relative to the project root (`vibe-portfolio`).

- **Root**
  - `README.md` – project overview (existing).
  - `spec.md` – this architecture and design specification.
  - `package.json` – project metadata and dependencies.
  - `tsconfig.json` / `jsconfig.json` – language tooling config.
  - `public/` – static assets.
    - `favicon.ico`
    - `robots.txt`
    - `manifest.json`
    - `assets/`
      - `avatar/` – profile photos or illustrations.
      - `logos/` – icons for technologies, GitHub, F1, etc.
      - `backgrounds/` – hero and section background imagery.
  - `src/`
    - `index.[jt]sx` – SPA entry point.
    - `App.[jt]sx` – top-level app shell; composes all sections.
    - `routes/` (optional; if routing is used)
      - `RootLayout.[jt]sx` – root layout with navbar and outlet.
      - `HomePage.[jt]sx` – main single-page layout using sections.
    - `components/`
      - `layout/`
        - `Navbar.[jt]sx`
        - `Footer.[jt]sx`
        - `Section.[jt]sx` – generic section wrapper for consistent spacing and IDs.
      - `sections/`
        - `HeroSection.[jt]sx`
        - `ResumeSection.[jt]sx`
        - `ProjectsSection.[jt]sx`
        - `HobbiesSection.[jt]sx`
        - `F1DashboardSection.[jt]sx` – contained within or composed by `HobbiesSection`.
      - `projects/`
        - `ProjectGrid.[jt]sx`
        - `ProjectCard.[jt]sx`
        - `ProjectFilters.[jt]sx` – optional, for filtering AI/dynamic programming work.
      - `resume/`
        - `ResumeTimeline.[jt]sx`
        - `ResumeItem.[jt]sx`
        - `SkillsCloud.[jt]sx`
      - `hobbies/`
        - `HobbyList.[jt]sx`
        - `HobbyCard.[jt]sx`
        - `F1RaceSchedule.[jt]sx`
        - `F1TrackCard.[jt]sx`
      - `ui/` – design system primitives.
        - `Button.[jt]sx`
        - `Card.[jt]sx`
        - `Badge.[jt]sx`
        - `Icon.[jt]sx`
        - `Avatar.[jt]sx`
        - `Skeleton.[jt]sx` – loading placeholders.
        - `ThemeToggle.[jt]sx` – dark/light mode switch.
    - `styles/`
      - `globals.css` or equivalent global stylesheet.
      - `theme.css` or theme tokens (color, typography, spacing).
    - `data/` – static configuration and content.
      - `personalProfile.ts` – name, tagline, intro blurb, contact links.
      - `resume.ts` – jobs, education, skills, certifications.
      - `hobbies.ts` – rock climbing, F1, travel, etc.
      - `f1Tracks.ts` – curated track data for the F1 dashboard.
      - `featureFlags.ts` – toggling optional features (e.g., weather widgets).
    - `api/`
      - `github.ts` – GitHub REST API integration.
      - `weather.ts` – optional weather API integration (Indianapolis, Miami).
    - `hooks/`
      - `useGithubProjects.ts`
      - `useWeather.ts`
      - `useTheme.ts`
      - `useSectionInView.ts` – for scroll-spy navbar highlighting and animations.
    - `context/`
      - `ThemeContext.[jt]sx`
      - `GithubContext.[jt]sx` – optional if lifting project data globally.
    - `utils/`
      - `formatters.ts` – helpers for dates, locations, languages.
      - `githubMappers.ts` – mapping GitHub API response into internal models.
      - `weatherMappers.ts`
      - `constants.ts` – shared constants (API endpoints, default usernames, cities).
      - `logging.ts` – basic logging for API errors and diagnostics.
    - `types/`
      - `github.ts` – strongly typed GitHub models.
      - `weather.ts`
      - `resume.ts`
      - `hobbies.ts`
    - `tests/` (optional; structure mirrors `src/`)
      - `components/…`
      - `api/…`

### 4. Core Components and Responsibilities

#### 4.1 Navbar

- **Purpose**: Persistent navigation across major sections and quick access to external links (GitHub, LinkedIn, email).
- **Responsibilities**:
  - Display site title / personal branding (name and role).
  - Render navigation links to `Hero`, `Resume`, `Projects`, and `Hobbies/F1`.
  - Track and highlight the currently visible section using scroll position.
  - Expose a theme toggle (dark/light) via `ThemeToggle` component.
  - Collapse into a mobile-friendly menu on small screens.
- **Inputs**:
  - Static configuration of sections (IDs, labels).
  - Theme state and toggle callback from `ThemeContext`.
- **Outputs / Side Effects**:
  - Scroll to sections when nav items are activated.
  - Update active nav item based on `useSectionInView` hook.

#### 4.2 Hero Section

- **Purpose**: First impression of the portfolio; highlight identity and focus areas (AI and dynamic programming).
- **Responsibilities**:
  - Show name, role, one-line tagline, and location (Purdue University in Indianapolis).
  - Present a concise summary of interests (AI, dynamic programming, rock climbing, F1, travel).
  - Offer primary call-to-action (e.g., “View Projects” or “Download Resume”).
  - Optionally display an avatar or stylized illustration consistent with dark-mode aesthetic.
- **Inputs**:
  - Data from `personalProfile` module.
- **Outputs**:
  - Invokes scrolling to `Projects` / `Resume` sections on CTA actions.

#### 4.3 Resume Section

- **Purpose**: Structured representation of education, experience, projects, and skills.
- **Responsibilities**:
  - Render chronological timeline of education and work experience.
  - Surface AI/dynamic programming-related experience prominently.
  - Show skills grouped (languages, frameworks, AI/ML, tools).
  - Provide link(s) to downloadable CV/Resume file (hosted in `public/assets`).
- **Inputs**:
  - `resume` data module (jobs, roles, descriptions, time ranges).
  - Static asset URLs for downloadable documents.
- **Outputs**:
  - Pure UI; does not directly trigger external API calls.

#### 4.4 GitHub Projects Section

- **Purpose**: Dynamically showcase public repositories and, in particular, AI and dynamic programming projects, fetched via GitHub REST API.
- **Responsibilities**:
  - Fetch public repositories for a configured GitHub username.
  - Filter and/or prioritize AI-related and dynamic programming projects.
  - Provide key details (name, description, topics/tags, stars, primary language, last updated).
  - Provide direct links to GitHub repository pages.
  - Show loading and error states gracefully.
- **Inputs**:
  - GitHub username and configuration from `constants` or `personalProfile`.
  - Data from `useGithubProjects` hook.
- **Outputs**:
  - Displays data via `ProjectGrid` / `ProjectCard`.
  - Optionally exposes filters (e.g., “All”, “AI”, “Dynamic Programming”).

#### 4.5 Hobbies / F1 Dashboard Section

- **Purpose**: Express personality and interests while keeping the aesthetic cohesive and professional.
- **Responsibilities**:
  - Static representation of hobbies: rock climbing/bouldering, F1, travel (especially Miami).
  - F1 dashboard:
    - Present curated list of favorite tracks, drivers, or recent races.
    - Display visual cards for tracks (e.g., layout image, location, personal notes).
  - Support subtle Easter eggs or visual nods (e.g., small terminal-like widgets, track mini-cards).
- **Inputs**:
  - `hobbies` and `f1Tracks` static data modules.
  - Optional weather data (see Weather Data Flow below) to connect Miami/Indianapolis to the hobby narrative.
- **Outputs**:
  - Pure UI; optionally consumes weather data as props but does not initiate API calls itself.

### 5. External API Integrations and Data Flow

#### 5.1 GitHub REST API

- **Objective**: Automatically fetch and render public repositories and spotlight AI/dynamic programming projects.

- **Configuration**:
  - GitHub username stored in a single source of truth (e.g., `constants` or `personalProfile`).
  - Base API URL and optional query parameters defined in `api/github` and `types/github`.

- **Data Models**:
  - Raw GitHub response types defined in `types/github`.
  - Internal `Project` model defined in `types/github` or `types/projects`:
    - Core fields (id, name, htmlUrl, description, topics, primaryLanguage, stargazersCount, updatedAt, isAiProject, isDynamicProgrammingProject, etc.).

- **Request Flow**:
  1. `ProjectsSection` mounts.
  2. `ProjectsSection` calls `useGithubProjects`.
  3. `useGithubProjects`:
     - Reads GitHub username and configuration from `constants` or `personalProfile`.
     - Uses `api/github` to perform network calls.
  4. `api/github`:
     - Constructs API request(s) to GitHub (e.g., `GET /users/{username}/repos` with suitable query parameters).
     - Handles HTTP errors and response parsing.
  5. `githubMappers`:
     - Map GitHub responses into internal `Project` models.
     - Derive `isAiProject` and `isDynamicProgrammingProject` flags (using repo topics, names, or descriptions).
  6. `useGithubProjects`:
     - Exposes `{ projects, loading, error }` (and optionally `filteredProjects`) to components.
  7. `ProjectsSection`:
     - Renders `Skeleton` placeholders when `loading`.
     - Renders error UI when `error`.
     - Passes `projects` to `ProjectGrid` and related components.

- **Caching / Performance**:
  - Lightweight in-memory caching within `useGithubProjects` or `GithubContext` to avoid refetching on every navigation.
  - Conditional refetch strategy (e.g., refetch on interval or on demand).

- **Error Handling**:
  - Network failure or GitHub rate-limiting:
    - Log via `logging` utilities.
    - Render fallback message and maybe show a static “featured projects” subset from local data as backup.

#### 5.2 Optional Weather API (Indianapolis and Miami)

- **Objective**: Provide contextual weather information for locations relevant to the author (e.g., Purdue in Indianapolis and Miami travel planning), potentially surfaced in Hero or Hobbies/F1 sections.

- **Configuration**:
  - Weather provider base URL and API key configured in environment variables.
  - Default city/location definitions in `constants` or a dedicated config module.

- **Data Models**:
  - Raw provider response types in `types/weather`.
  - Internal `WeatherSnapshot` model (city, temperature, condition, iconCode, observationTime).

- **Request Flow**:
  1. A section that wants weather data (e.g., `HeroSection` or `HobbiesSection`) uses `useWeather`.
  2. `useWeather`:
     - Accepts location identifiers (e.g., `"Indianapolis"`, `"Miami"`).
     - Calls `api/weather` with appropriate query parameters.
  3. `api/weather`:
     - Constructs HTTP request to the weather provider.
     - Parses response and handles HTTP errors.
  4. `weatherMappers`:
     - Convert raw weather data into internal `WeatherSnapshot` models.
  5. `useWeather`:
     - Exposes `{ weather, loading, error }` to consuming components.
  6. Consuming section:
     - Renders weather widgets when `weather` is available.
     - Shows skeleton or hides widget when `loading` or `error`.

- **Feature Flagged Behavior**:
  - Weather widgets are controlled by `featureFlags` to keep the core portfolio independent from external weather services.
  - If disabled or if the API is unavailable, UI gracefully omits weather components.

### 6. State Management and Context

- **Theme**:
  - Central `ThemeContext` manages current theme (dark/light) and toggle function.
  - `Navbar` and layout components consume this context to apply visual state and toggle behavior.

- **Projects Data (GitHub)**:
  - Option A: `useGithubProjects` hook owns fetching state per usage.
  - Option B (optional): `GithubContext` centralizes fetch and shares across sections if reused.

- **Section Visibility**:
  - `useSectionInView` hook observes section DOM elements, providing currently visible section ID.
  - `Navbar` consumes this to highlight active section.

### 7. Accessibility and UX Considerations

- **Keyboard navigation**:
  - All interactive elements focusable in a logical order.
  - Skip-to-content link from top of the page.
- **Color and contrast**:
  - Dark-mode palette designed to exceed contrast thresholds for primary text and controls.
  - Clear hover/focus states on nav items and buttons.
- **Animation**:
  - Motion kept subtle, with respect for reduced-motion user preferences.
  - Scroll and reveal animations bounded to avoid performance issues.

### 8. Extensibility and Future Enhancements

- **Future sections**:
  - Blog, publications, or teaching sections can be added as new `sections/*` modules and wired into navigation using the same pattern.
- **Additional integrations**:
  - LinkedIn posts, Medium articles, or ArXiv publications can be integrated via additional `api/*` modules and hooks.
- **Theming**:
  - Support for multiple “vibes” (e.g., terminal, F1-themed, minimalist) by adjusting shared tokens and Theme context, without changing core section logic.


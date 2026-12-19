[![code style: prettier](https://img.shields.io/badge/code_style-prettier-ff69b4.svg?style=flat-square)](https://github.com/prettier/prettier)
[![CI](https://github.com/nawaphonOHM/resume/actions/workflows/CI.yml/badge.svg)](https://github.com/nawaphonOHM/resume/actions/workflows/CI.yml)
[![Angular](https://img.shields.io/badge/Angular-22.3-DD0031.svg?style=flat-square&logo=angular&logoColor=white)](https://angular.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0.2-3178C6.svg?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.4-06B6D4.svg?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Vitest-5.1-6E9F18.svg?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-22-339933.svg?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)

## Key Features

- **Angular 22 Signals Architecture**: Standalone component model with default `OnPush` change detection, fine-grained Signal state (`signal`, `computed`, `effect`, `linkedSignal`, `resource`, `httpResource`), Signal inputs/outputs (`input.required`, `output`), and native control flow (`@if`, `@for`, `@switch`, `@defer`).
- **Inverted Dependency Injection**: Strict decoupling of data tokens, utility functions, physical constants, and UI components via 101 exported token/helper declarations in `src/app/helper/injection-token/`.
- **Resilient Résumé API Data Layer**: Nine concurrent `httpResource` requests unwrap API envelopes, aggregate into a profile signal, and retry transient failures with token-configured backoff.
- **Fallback Video Page**: Unmatched routes lazy-load a responsive YouTube player with enforced iframe attributes, focus restoration, and a direct YouTube link.
- **Per-Instance Hero Clock Transitions**: Each hero selects one transition style (`slide-fade`, `opacity-pulse`, or `soft-glow`); code-badge coordinates and status luminance update through signals.
- **Project Logo Normalization**: Recognized legacy logo URLs are normalized to canonical asset URLs while preserving object identity when no change is needed.
- **Live UTC+7 Bangkok Clock & Dynamic Status Favicon**: Real-time availability engine that tracks working hours in Asia/Bangkok time, drives status dot harmonic luminance oscillation ($f = 0.5\text{ Hz}$), and dynamically selects an asset-hosted favicon using an encoded status JSON query.
- **Physics-Driven Orbital Badges**: Hero section code badge kinematics computed in 60fps frame loops via time-dependent parametric trigonometry with zero default phase offsets ($x = r \cos(\omega t)$, $y = r \sin(\omega t)$) and injectable phase tokens, with starter positions seeded by current Unix epoch time in seconds (`Date.now() / 1000`), continuous animation time integration ($`t = t_{\text{unixStart}} + t_{\text{elapsed}}`$), and deterministic frequency derived from the calendar day of the month ($f = \text{dayOfMonth} / 3600\text{ Hz}$).
- **Client-Side OpenCV.js CLAHE Image Enhancement**: Shared contrast optimization for technology and online-link icons using WebAssembly CLAHE in CIE $L^{\ast}a^{\ast}b^{\ast}$ color space with cooperative idle scheduling (`requestIdleCallback`) and explicit C++ memory management.
- **Accessible Online Links**: A responsive navigation icon row reveals traced vector SVG artwork on hover or keyboard focus; generated SVG passes a strict safety allowlist, and failures fall back to the original artwork while retaining labels and destinations in native print.
- **Smart Image Zoom Previews**: Image preview overlay powered by Angular CDK Overlay with `ResizeObserver`-driven downscale detection and automatic viewport collision containment.
- **Resilient Streaming PDF Download & Pre-Flight Verification**: User-triggered résumé PDF download featuring pre-flight remote asset availability verification (`HEAD` request), reactive availability status signaling (`isAvailable`), accessible confirmation alert dialog (`ResumePdfConfirmDialog`) for proceeding with unverified or unavailable assets, Angular `HttpClient` event streaming with real-time percentage progress tracking, and automatic object URL cleanup.
- **Material 3 Theme System & Print Foundation**: CSS `@property` color token interpolation supporting Light, Dark, and System modes with dedicated A4 print layout stylesheets and WCAG AA accessibility compliance.

## Technology Stack

| Category                      | Technology / Package                                                                                  | Version                 | Purpose / Architectural Role                                                         |
| :---------------------------- | :---------------------------------------------------------------------------------------------------- | :---------------------- | :----------------------------------------------------------------------------------- |
| **Core Framework**            | [Angular](https://angular.dev/) (`@angular/core`)                                                     | `^22.3.0`               | Reactive web application framework with Signals & standalone components              |
| **UI Components**             | [Angular Material](https://material.angular.io/) (`@angular/material`)                                | `^22.3.0`               | Material 3 UI component system (buttons, navigation, progress spinners)              |
| **Component CDK**             | [Angular CDK](https://material.angular.io/cdk/categories) (`@angular/cdk`)                            | `^22.3.0`               | Overlay popovers, accessibility primitives, and layout utilities                     |
| **Angular Forms**             | [`@angular/forms`](https://angular.dev/guide/forms)                                                   | `^22.3.0`               | Angular form APIs                                                                    |
| **YouTube Player**            | [`@angular/youtube-player`](https://angular.dev/)                                                     | `^22.2.7`               | Angular YouTube iframe player used by the fallback video page                        |
| **Styling Engine**            | [Tailwind CSS](https://tailwindcss.com/) (`tailwindcss`, `@tailwindcss/postcss`)                      | `^4.3.4` / `^4.3.5`     | Utility-first CSS v4 engine with `@theme inline` and custom properties               |
| **Programming Language**      | [TypeScript](https://www.typescriptlang.org/) (`typescript`)                                          | `~6.0.2`                | Strongly-typed JavaScript with strict type checking and modern ECMAScript features   |
| **Build & Dev Tooling**       | [Angular CLI & Build](https://angular.dev/tools/cli) (`@angular/build`, `@angular/cli`)               | `^22.3.0`               | Application bundler and Vite/esbuild development server                              |
| **Build & Dev Tooling**       | [`@angular-devkit/core`](https://angular.dev/tools/cli)                                               | `^22.3.0`               | Angular CLI development-kit utilities                                                |
| **Unit Testing**              | [Vitest](https://vitest.dev/) (`vitest`, `@angular/build:unit-test`, `jsdom`)                         | `^5.1.0`                | High-performance unit test runner executing in simulated DOM environment             |
| **Unit Testing**              | [`jsdom`](https://github.com/jsdom/jsdom)                                                             | `^31.0.1`               | Simulated DOM environment for unit tests                                             |
| **Accessibility Testing**     | [`axe-core`](https://github.com/dequelabs/axe-core)                                                   | `^4.14.1`               | Automated accessibility checks                                                       |
| **Reactive Streams**          | [RxJS](https://rxjs.dev/) (`rxjs`)                                                                    | `~7.8.0`                | Asynchronous event streams, HTTP progress event observation, and timers              |
| **Code Formatting**           | [Prettier](https://prettier.io/) (`prettier`)                                                         | `^3.10.1`               | Multi-language code formatter for TypeScript, HTML, SCSS, JSON, and Markdown         |
| **Dependency Analysis**       | [Skott](https://github.com/antoine-coulon/skott) (`skott`)                                            | `^0.35.12`              | Architectural dependency graph visualization and cycle detection                     |
| **Linting & Static Analysis** | [Angular ESLint](https://github.com/angular-eslint/angular-eslint) (`angular-eslint`)                 | `22.8.0`                | Angular-aware linting rules for TypeScript and templates                             |
| **Linting & Static Analysis** | [ESLint](https://eslint.org/) (`eslint`)                                                              | `^10.13.0`              | Core JavaScript and TypeScript linting engine                                        |
| **Linting & Static Analysis** | [TypeScript ESLint](https://typescript-eslint.io/) (`typescript-eslint`)                              | `8.72.1`                | TypeScript-aware parser and type-checked linting configurations                      |
| **Linting & Static Analysis** | [ESLint JavaScript](https://github.com/eslint/eslint) (`@eslint/js`)                                  | `^10.0.1`               | Recommended baseline ESLint JavaScript configurations                                |
| **Computer Vision**           | [OpenCV.js](https://docs.opencv.org/4.13.0/) (`@techstark/opencv-js` via CDN)                         | `4.13.0` (jsDelivr ESM) | Client-side WebAssembly CLAHE contrast enhancement pipeline                          |
| **Vector Tracing**            | [ImageTracer.js](https://github.com/jankovicsandras/imagetracerjs) (`imagetracerjs`, jsDelivr `+esm`) | Unpinned CDN ESM        | Traces optimized online-link PNG pixels into SVG artwork                             |
| **SVG Icon Registry**         | [`@angular/material/icon`](https://material.angular.dev/components/icon/overview) (`MatIconRegistry`) | `^22.3.0`               | Registers validated SVG literals for decorative online-link overlays                 |
| **Iconography**               | [Google Material Icons](https://fonts.google.com/icons) (`material-icons`)                            | `^1.13.14`              | Material design system icon font                                                     |
| **Runtime Environment**       | [Node.js](https://nodejs.org/)                                                                        | `22` (devcontainer)     | CI uses repository variable `NODE_VERSION`; the devcontainer is based on Node.js 22  |
| **Package Manager**           | [npm](https://www.npmjs.com/)                                                                         | `10.9.8`                | Project package manager and script execution engine                                  |
| **Continuous Integration**    | [GitHub Actions](https://github.com/features/actions) (`.github/workflows/CI.yml`)                    | N/A                     | On PRs to `master`, runs format checks, lint, unit tests, and a lockfile-dirty guard |

## Requirements & Prerequisites

- **Node.js**: Use the version configured by the CI repository variable `NODE_VERSION`; the devcontainer uses a Node.js 22 image. `package.json` does not constrain the Node.js version.
- **npm**: Version `10.9.8` or compatible npm 10+.
- **Browser Compatibility**: Modern evergreen browsers supporting WebAssembly, Canvas 2D rasterization, CSS Custom Properties with `@property` registration, and ES2022+ modules.

## Getting Started

### 1. Clone & Install Dependencies

```bash
npm ci
```

### 2. Start Local Development Server

```bash
npm start
```

Navigate to `http://localhost:4200/`. The development server supports live reloading and hot module replacement as source files are modified.

## Architecture & Core Design Patterns

The application is structured around modern Angular standalone architecture, fine-grained Signal reactivity, Inverted Dependency Injection via modular `InjectionToken`s, computer vision algorithms, and real-time kinematic calculations.

```mermaid
graph TD
    subgraph Shell["app/ — Application Shell"]
        MAIN["main.ts"]
        APP["App (app.ts)"]
        APP_CONFIG["appConfig (app.config.ts)"]
        ROUTES["routes (app.routes.ts)"]
        PARENT_ROUTE["Parent route path ''<br/>provides ThemeService"]
    end

    subgraph Features["Feature Modules (lazy-loaded routes)"]
        subgraph ResumeFeature["resume/"]
            subgraph ResumePageMod["resume-page/"]
                RESUME_PAGE["ResumePage<br/>resume-page.ts"]
                CDK_SCROLL["CDK ScrollDispatcher & ViewportRuler<br/>Scanline Collision Scroll-Spy"]
                subgraph PdfDialogMod["dialog/resume-pdf-confirm-dialog/"]
                    PDF_DIALOG["ResumePdfConfirmDialog<br/>dialog/resume-pdf-confirm-dialog/"]
                end
                subgraph PdfServiceMod["service/resume-pdf/"]
                    PDF_SERVICE["ResumePdfService<br/>HEAD pre-flight & GET stream"]
                end
            end
            subgraph NavMod["resume-navigation/"]
                NAV["ResumeNavigation"]
                subgraph OnlineIconMod["online-link-icon/"]
                    ONLINE_ICON["OnlineLinkIcon"]
                    ONLINE_PIPELINE["OnlineLinkArtworkService"]
                    ICON_REGISTRY["MatIconRegistry.addSvgIconLiteral"]
                    ENHANCED_OVERLAY["Decorative mat-icon overlay"]
                end
            end
            subgraph HeroMod["hero-section/"]
                HERO["HeroSection"]
                HERO_INTRO["HeroIntroSlide · Core skills"]
            end
            subgraph SummaryMod["summary-section/"]
                SUMMARY["SummarySection"]
            end
            subgraph ExperienceMod["experience-timeline/"]
                EXPERIENCE["ExperienceTimeline"]
                subgraph TechIconMod["technology-icon/"]
                    TECHNOLOGY_ICON["TechnologyIconComponent"]
                end
            end
            subgraph EducationMod["education-section/"]
                EDUCATION["EducationSection"]
            end
            subgraph ZoomPreviewMod["image-zoom-preview/"]
                ZOOM_PREVIEW["ImageZoomPreview"]
                subgraph ZoomServiceMod["service/"]
                    ZOOM_SERVICE["ImageZoomService"]
                end
            end
        end
        subgraph VideoFeature["video-page/"]
            VIDEO_PAGE["VideoPage<br/>video-page.ts"]
        end
    end

    subgraph Helper["helper/ — Shared Infrastructure"]
        subgraph CoreMod["core/"]
            RESUME_DATA_SERVICE["ResumeDataService<br/>aggregates ResumeProfile"]
            CONTRAST_SERVICE["LogoContrastService<br/>shared technology and link logo processing"]
        end
        subgraph DirectiveMod["directive/"]
            ZOOM_DIRECTIVE["ImageZoomDirective"]
        end
        subgraph InterceptorMod["interceptor/"]
            RETRY_INTERCEPTOR["resumeApiRetryInterceptor"]
        end
        subgraph TokenMod["injection-token/"]
            subgraph ResumeTokens["prefix/resume"]
                API_BASE_URL["RESUME_DATA_API_BASE_URL<br/>default: current origin"]
                PDF_URL["RESUME_PDF_DOWNLOAD_URL"]
                PDF_NAME["RESUME_PDF_FILENAME"]
                SECTIONS_TOKEN["RESUME_SECTIONS"]
            end
            subgraph HeroStatusTokens["prefix/hero-code · status · utc-plus-seven"]
                HERO_MATH["HERO_CODE_* & Kinematics Tokens"]
                STATUS_MATH["STATUS_LUMINANCE_* & UTC+7 Tokens"]
            end
            subgraph VisionTokens["prefix/clahe · open-cv"]
                CONTRAST_TOKENS["CLAHE, OpenCV & Color Tokens"]
            end
            subgraph OverlayTokens["overlay tokens"]
                OVERLAY_TOKENS["VIEWPORT_MARGIN, ORIGIN_GAP Tokens"]
            end
            subgraph TracingFns["image tracing functions"]
                PNG_DECODE["DECODE_PNG_TO_IMAGE_DATA"]
                TRACER_LOAD["LOAD_ONLINE_LINK_IMAGE_TRACER"]
                TRACE_IMAGE["TRACE_IMAGE_DATA"]
                SAMPLE_BACKGROUND["SAMPLE_IMAGE_BACKGROUND"]
                SVG_SAFETY["IS_SAFE_TRACED_SVG allowlist"]
            end
        end
    end

    subgraph External["External Services & CDN Runtimes"]
        RESUME_API["Résumé API<br/>/api/v1/names, titles, details, links,<br/>experiences, experiences/summary, educations<br/>/api/v2/summaries, skills"]
        PROJECT_ASSETS["https://ohm-mho.space/assets<br/>Configurable project asset host"]
        OPENCV_CDN["jsDelivr CDN<br/>@techstark/opencv-js 4.13.0"]
        IMAGETRACER_CDN["jsDelivr CDN<br/>imagetracerjs (+esm, unpinned)"]
    end

    %% Bootstrap & routing
    MAIN --> APP
    MAIN --> APP_CONFIG
    APP_CONFIG --> ROUTES
    ROUTES --> PARENT_ROUTE
    PARENT_ROUTE -->|child path: ''| RESUME_PAGE
    PARENT_ROUTE -->|child path: '**'| VIDEO_PAGE

    %% Page composition
    RESUME_PAGE --> NAV
    NAV --> ONLINE_ICON
    NAV -.->|themeToggled| RESUME_PAGE
    NAV -.->|downloadRequested| RESUME_PAGE
    RESUME_PAGE -.->|confirm on unavailable| PDF_DIALOG
    RESUME_PAGE --> HERO
    HERO --> HERO_INTRO
    HERO_INTRO --> TECHNOLOGY_ICON
    RESUME_PAGE --> SUMMARY
    RESUME_PAGE --> EXPERIENCE
    RESUME_PAGE --> EDUCATION
    RESUME_PAGE --> PDF_SERVICE
    RESUME_PAGE --> CDK_SCROLL
    EXPERIENCE --> TECHNOLOGY_ICON

    %% Image zoom
    EXPERIENCE -.->|appImageZoom| ZOOM_DIRECTIVE
    EDUCATION -.->|appImageZoom| ZOOM_DIRECTIVE
    TECHNOLOGY_ICON -.->|appImageZoom| ZOOM_DIRECTIVE
    ZOOM_DIRECTIVE --> ZOOM_SERVICE
    ZOOM_SERVICE -->|CDK Overlay| ZOOM_PREVIEW

    %% Icon pipeline
    TECHNOLOGY_ICON --> CONTRAST_SERVICE
    ONLINE_ICON --> ONLINE_PIPELINE
    ONLINE_PIPELINE --> CONTRAST_SERVICE
    CONTRAST_SERVICE -->|optimized logo PNG| ONLINE_PIPELINE
    ONLINE_PIPELINE --> PNG_DECODE
    ONLINE_PIPELINE --> TRACER_LOAD
    PNG_DECODE --> TRACE_IMAGE
    TRACER_LOAD --> TRACE_IMAGE
    TRACE_IMAGE --> ONLINE_PIPELINE
    ONLINE_PIPELINE --> SAMPLE_BACKGROUND
    SAMPLE_BACKGROUND --> ONLINE_ICON
    ONLINE_ICON --> SVG_SAFETY
    SVG_SAFETY --> ICON_REGISTRY
    ICON_REGISTRY --> ENHANCED_OVERLAY

    %% Data & tokens
    RESUME_DATA_SERVICE -->|9 httpResource GET requests| RETRY_INTERCEPTOR
    RETRY_INTERCEPTOR -->|X-Api-Type: resume-data| RESUME_API
    RESUME_DATA_SERVICE --> RESUME_PAGE
    API_BASE_URL --> RESUME_DATA_SERVICE
    PDF_URL --> PDF_SERVICE
    PDF_NAME --> PDF_SERVICE
    SECTIONS_TOKEN --> RESUME_PAGE
    SECTIONS_TOKEN --> NAV
    HERO_MATH --> HERO
    STATUS_MATH --> HERO
    CONTRAST_TOKENS --> CONTRAST_SERVICE
    OVERLAY_TOKENS --> ZOOM_SERVICE

    %% External assets & CDNs
    PDF_SERVICE -.->|HEAD check & GET stream| PROJECT_ASSETS
    CONTRAST_SERVICE -.->|lazy ESM import| OPENCV_CDN
    TRACER_LOAD -.->|lazy ESM import| IMAGETRACER_CDN
    EXPERIENCE -.->|remote images| PROJECT_ASSETS
    EDUCATION -.->|remote images| PROJECT_ASSETS
    TECHNOLOGY_ICON -.->|remote icons| PROJECT_ASSETS
    HERO -.->|dynamic favicon with encoded status JSON| PROJECT_ASSETS
```

### 1. Modern Angular 22 Architecture & Reactivity Principles

The application fully embraces modern Angular 22 standalone architecture, fine-grained Signal reactivity, and ergonomic framework primitives:

- **Standalone Components by Default**: All components, directives, and pipes in the codebase are standalone. Modern Angular eliminates `NgModule` declarations and treats standalone as the default, avoiding redundant `standalone: true` decorator flags.
- **OnPush Change Detection by Default**: In Angular v22+, `ChangeDetectionStrategy.OnPush` is the default change detection strategy across the application. Components operate with optimal performance and zoneless readiness without explicit `changeDetection` decorator boilerplate.
- **Signal-Based Reactive State Management**:
  - **Writable Signals (`signal`)**: Reactive state containers for component and service state (`activeSection`, `currentInstant`, `downloadProgress`, `renderAllSections`).
  - **Derived Reactive State (`computed`)**: Pure computations (such as theme dark/light status, active section navigation, dynamic fallback presentations, and photometry) recalculate on-demand when dependent signals change.
  - **Linked Reactive State (`linkedSignal`)**: `TechnologyIconComponent` employs `linkedSignal` to automatically reset image loading state whenever the underlying logo image source URL changes:
    ```typescript
    protected readonly isLoading = linkedSignal<string, boolean>({
      source: () => this.presentation().logo.src,
      computation: () => true,
    });
    ```
  - **Asynchronous Data Resources (`resource`, `httpResource`)**: `TechnologyIconComponent` uses `resource()` with `params` and `loader` definitions for asynchronous OpenCV CLAHE optimization; `ResumeDataService` uses nine `httpResource`s for API-backed résumé data.
  - **Reactive Side Effects (`effect`)**: `HeroSection` uses `effect()` to synchronize the dynamic availability status color with `document.head` favicon links via `FaviconService`, and `ImageZoomDirective` uses `effect()` to cleanly tear down CDK overlay preview state on cleanup.
- **Signal-Based Inputs & Outputs**: All components consume props via `input.required<T>()` and `input<T>()`, and emit events using `output<T>()`, eliminating legacy `@Input` and `@Output` decorators.
- **Modern `@Service()` Decorators & Functional Injection**:
  - Root-provided services such as `FaviconService` use the modern Angular v22 `@Service()` decorator instead of legacy `@Injectable({ providedIn: 'root' })`.
  - `ThemeService` opts out of automatic provisioning with `@Service({ autoProvided: false })` and is provided by the empty-path parent route that contains the lazy résumé page.
  - Dependencies are injected cleanly at the declaration site via `inject()` rather than constructor injection parameters.
- **Component Host Properties**: Component and directive host classes, style bindings, accessibility attributes, and window event listeners (such as `'(window:beforeprint)': 'prepareForNativePrint()'`) are declared directly in the `host` metadata object of the `@Component` and `@Directive` decorators instead of deprecated `@HostBinding` or `@HostListener` decorators.
- **Native Control Flow & Progressive Deferral (`@defer`)**:
  - All Angular HTML templates use native `@if`, `@else`, `@for (item of items; track item.id)`, and `@switch` blocks, avoiding legacy structural directives (`*ngIf`, `*ngFor`).
  - Deferred section components (`ExperienceTimeline` and `EducationSection`) use viewport-driven template deferral via `@defer (on viewport; when renderAllSections())` with accessible `@placeholder` skeleton spinners and graceful `@error` fallback UI blocks. Core skills render as chips in the About `HeroIntroSlide`.
- **Angular CDK Primitives**:
  - `@angular/cdk/scrolling`: `ScrollDispatcher` and `ViewportRuler` power the scanline collision and distance model for real-time viewport tracking.
  - `@angular/cdk/overlay` & `@angular/cdk/portal`: `Overlay`, `OverlayRef`, and `ComponentPortal` power the smart image zoom preview popover with connected positioning strategies.

### Routing, Runtime Configuration & Fallback Video Page

The empty-path parent route provides `ThemeService` to both lazy-loaded children: `''` loads `ResumePage`, while `'**'` loads `VideoPage`. `app.config.ts` enables in-memory anchor scrolling and scroll-position restoration, reloads same-URL navigations, and registers browser global error listeners. Before initial navigation, its app initializer reads the root element's computed CSS `scroll-padding-top` and uses that value as the `ViewportScroller` offset.

#### Fallback Video Page

The YouTube player is rendered only when its host is at least `MINIMUM_PLAYER_WIDTH` (200px); its height follows the 16:9 ratio with that same minimum. Because YouTube creates and may rewrite its iframe, observers reapply the configured `PLAYER_FRAME_TITLE` and `strict-origin-when-cross-origin` referrer policy when needed. The page initially focuses its main landmark, then restores focus there after player loading only if the iframe still owns focus and the user has not already interacted. Autoplay is attempted after the player is ready and remains subject to browser policy; a direct YouTube link and a résumé return link remain available.

### Résumé API Data Layer

`ResumeDataService` issues nine independent `httpResource` GETs for names, titles, summary records (`GET /api/v2/summaries`), details, links, skills (`GET /api/v2/skills`), experiences, experience summary (`GET /api/v1/experiences/summary`), and educations. Each request sends `X-Api-Type: resume-data`; the `UNWRAP_API_RESPONSE` token unwraps a full `{ data, success, timestamp }` envelope and otherwise leaves raw input unchanged for backward compatibility. The experience-summary resource additionally requires the unwrapped value to be a string, so malformed payloads follow the standard resource error path.

The service's derived signals report whether any resource is loading or has failed, expose the first error in resource declaration order, and calculate `progress` as the percentage of the nine resources that have resolved. `profile` remains undefined until all nine have values, and `reloadAll()` reloads every resource. Each v2 skill `{ url }` filename is resolved through the safe logo filename resolver and shared asset URL builder into `{IMAGE_ASSET_ORIGIN}/assets/{filename}`; its display label is humanized from the filename. Unsafe or unresolvable skill URLs are skipped. Recognized legacy project-logo URLs are normalized to the shared asset origin during profile aggregation. Explicit path-map entries take precedence; otherwise, any single filename under `/company-logos/` is accepted when its once-decoded value contains only ASCII letters, digits, dots, underscores, or hyphens and is not `.` or `..`. Nested paths, malformed escapes, encoded separators or percent signs, query/fragment-bearing sources, and untrusted absolute origins are not normalized. Normalization affects only the derived profile, leaving raw API resources unchanged; logo objects that need no change retain their identity.

`resumeApiRetryInterceptor` applies only to tagged résumé API requests and retries transient failures with the configured `RESUME_API_RETRY_COUNT`, `RESUME_API_RETRY_DELAY_MS`, `RESUME_API_RETRY_DELAY_MULTIPLIER`, and `RESUME_API_RETRY_JITTER_MS` tokens. For one-based retry number `n`, the delay is `base × multiplier^(n − 1) + jitter`; retries add a `?retry=n` parameter to distinguish attempts in caches.

### Adding Online Links

Add a record to the list returned by `GET /api/v1/links`; the client renders every destination through the same link component, without recognizing brands by label. The `logo` field is optional—omit it to show the generic link icon. When supplying a logo, include its actual positive pixel dimensions and the surface tone behind the source artwork:

```json
{
  "label": "Portfolio",
  "url": "https://portfolio.example.com",
  "logo": {
    "src": "https://assets.example.com/portfolio.svg",
    "width": 96,
    "height": 96,
    "surface": "dark"
  }
}
```

Use an `https://` destination and a browser-loadable logo image. Canvas-based enhancement requires the image to be same-origin or served with CORS headers that permit the résumé site to read its pixels; otherwise the original logo remains the fallback. Set `surface` to `"light"` or `"dark"` to describe the logo's existing background, and keep `width` and `height` aligned with its intrinsic dimensions.

### 2. Inverted Dependency Injection Architecture

Rather than relying on large monolithic service classes with hardcoded configuration constants, the application adheres to strict **Inverted Dependency Injection (Inverted DI)**. The `src/app/helper/injection-token/` directory contains 101 exported token/helper declarations in non-spec TypeScript files, decoupling parameters, math formulas, timing constants, pure transformation functions, and external asset/CDN URLs:

- **Kinematics, Orbital Badges & Clock Transitions**: `HERO_CODE_R_LEFT`, `HERO_CODE_R_RIGHT`, `HERO_CODE_PHI_LEFT`, `HERO_CODE_PHI_RIGHT`, `HERO_CODE_F`, `HERO_CODE_OMEGA`, `calculateHeroCodePosition`, `HERO_CLOCK_TRANSITIONS`, `heroClockTransitionPicker`.
- **Availability Scheduling & Photometry**: `UTC_PLUS_SEVEN_OFFSET_MS`, `CLOCK_UPDATE_INTERVAL_MS`, `STATUS_LUMINANCE_A`, `STATUS_LUMINANCE_F`, `STATUS_LUMINANCE_OMEGA`, `STATUS_LUMINANCE_PHI`, `calculateStatusLuminance`, `statusColor`, `statusColorForUtcPlusSeven`, `statusFaviconForStatusColor`.
- **Computer Vision, Shared Math & Iconography**: `OPEN_CV_CDN_URL`, `OPEN_CV_LOADER`, `CLAHE_CLIP_LIMIT`, `CLAHE_TILE_PIXEL_TARGET`, `MIN_CLAHE_TILES`, `MAX_CLAHE_TILES`, `IDLE_TIMEOUT_MS`, `RUNTIME_INITIALIZATION_TIMEOUT_MS`, `OPEN_CV_RETRY_COUNT`, `OPEN_CV_RETRY_DELAY_MS`, `OPEN_CV_RETRY_DELAY_MULTIPLIER`, `OPEN_CV_RETRY_JITTER_MS`, `SURFACE_BACKGROUND`, `TECHNOLOGY_ICONS`, `technologyIconsByLabel`, `resolveTechnologyIcon`, `SPRING_ICON`, `GCD`, `dispose`, `normalizeOpenCvExport`, `linearizeChannel`, `relativeLuminance`.
- **Online-Link Vector Tracing & SVG Safety**: `ONLINE_LINK_IMAGE_TRACER_URL`, `ONLINE_LINK_IMAGE_TRACER_LOADER`, `LOAD_ONLINE_LINK_IMAGE_TRACER`, `IS_ONLINE_LINK_IMAGE_TRACER`, `DECODE_PNG_TO_IMAGE_DATA`, `TRACE_IMAGE_DATA`, `TRACING_OPTIONS`, `IS_SAFE_TRACED_SVG`, `IS_SAFE_TRACER_PATH`, `IS_SAFE_COLOR`, `IS_VALID_VIEW_BOX`, `IS_TRACER_DESCRIPTION`, `HAS_ONLY_ATTRIBUTES`, `ROOT_ATTRIBUTES`, `PATH_ATTRIBUTES`, `SVG_NAMESPACE`, `IS_OPACITY`, `IS_POSITIVE_NUMBER`, and `IS_NON_NEGATIVE_NUMBER` configure the jsDelivr tracer boundary, PNG-to-ImageData conversion, SVG tracing, and generated-markup allowlist.
- **Runtime Type Guards & Module Interop**: `IS_RECORD`, `isPromiseLike`, `unwrapDefaultExport`, and `isOpenCvRuntime` validate dynamic module shapes and normalize ESM/CJS default-export wrappers.
- **Overlay & Geometry**: `VIEWPORT_MARGIN`, `IMAGE_MAX_VIEWPORT_RATIO`, `ORIGIN_GAP`, `PANEL_CHROME_PX`, `IMAGE_ZOOM_POSITIONS`, `IMAGE_ZOOM_PREVIEW_DATA`, `DOWNSCALE_TOLERANCE`, `INITIAL_IMAGE_STATE`.
- **Theme & Storage**: `RESUME_THEME_STORAGE_KEY`, `THEME_CLASSES`, `THEME_TRANSITION_CLASS`, `THEME_TRANSITION_DURATION_MS`.
- **PDF & Navigation**: `RESUME_PDF_DOWNLOAD_URL`, `RESUME_PDF_FILENAME`, `RESUME_SECTIONS`, `SECTION_ACTIVATION_RATIO`, `VIEWPORT_EVENT_THROTTLE_MS`.
- **Résumé API & Retry**: `RESUME_DATA_API_BASE_URL` configures the API base URL consumed by `ResumeDataService`; its empty default uses the current origin. `RESUME_API_RETRY_COUNT`, `RESUME_API_RETRY_DELAY_MS`, `RESUME_API_RETRY_DELAY_MULTIPLIER`, and `RESUME_API_RETRY_JITTER_MS` configure the interceptor's retry policy.
- **Project Logos & Assets**: `PROJECT_LOGO_ORIGIN`, `PROJECT_LOGO_FILE_NAMES_BY_PATH`, `PROJECT_LOGO_FILE_NAME_FOR_PATH`, `PROJECT_LOGO_FILE_NAME_FROM_SOURCE`, `IMAGE_ASSET_ORIGIN`, and `assetUrlBuilder` control trusted logo normalization and shared asset URL generation.
- **Fallback Player**: `MINIMUM_PLAYER_WIDTH` and `PLAYER_FRAME_TITLE` configure the YouTube player sizing threshold and iframe title.

**Architectural Benefits:**

1. **Isolated Single Responsibility**: Each file exports exactly one token or pure functional helper.
2. **Granular Testability**: Unit tests can override any single parameter (e.g., `CLAHE_CLIP_LIMIT` or `UTC_PLUS_SEVEN_OFFSET_MS`) in Angular `TestBed` providers without mocking entire classes.
3. **Tree-Shaking & Bundle Optimization**: Unused configurations are automatically pruned during production compilation.

### 3. Hero Section Dual-Rate Temporal Architecture & Live Availability Engine

The Hero Section (`src/app/resume/hero-section/hero-section.ts`) implements an interactive, dual-rate temporal architecture separating discrete temporal state transitions from continuous 60/120 Hz animation physics:

```mermaid
flowchart TD
    subgraph TemporalEngine["Dual-Rate Temporal Architecture (HeroSection)"]
        subgraph DiscreteLoop["1 Hz Discrete Ticker (setInterval: 1000ms)"]
            TICK[1 Hz Interval Timer] --> INSTANT[Update currentInstant Signal]
            INSTANT --> UTC7[Derive UTC+7 DateTime Parts]
            UTC7 --> STAT_SM[Evaluate statusColorForUtcPlusSeven State Machine]
            STAT_SM --> STAT_COL[Compute Status Color: available / limited / unavailable]
            STAT_COL --> FAVICON[FaviconService.setFavicon via effect]
            STAT_COL --> DOT_COLOR[Update --status-dot-color CSS Variable]
            INSTANT --> TOGGLE[Toggle isTickAlternate Signal]
            TOGGLE --> CSS_TICK[Toggle clock tick classes]
            CLOCK_STYLE[Per-instance HERO_CLOCK_TRANSITIONS choice] --> CSS_TICK
        end

        subgraph ContinuousLoop["60/120 Hz Continuous Loop (requestAnimationFrame)"]
            RAF[rAF Frame Callback] --> TIME[Compute High-Res Elapsed Time t]
            TIME --> KINEMATICS[calculateHeroCodePosition: Orbital Kinematics]
            TIME --> PHOTOMETRY[calculateStatusLuminance: Harmonic Oscillation]
            KINEMATICS --> ORBIT_SIGNALS[Left/right position Signals]
            ORBIT_SIGNALS --> CSS_ORBIT[Template style bindings: hero-code coordinates]
            PHOTOMETRY --> LUMINANCE_SIGNAL[statusLuminance Signal]
            LUMINANCE_SIGNAL --> CSS_LUM[Template style binding: --status-dot-luminance]
        end
    end
```

#### A. Discrete 1 Hz Clock Ticker & Per-Instance Transitions

- **Ticker Loop**: Controlled by `CLOCK_UPDATE_INTERVAL_MS = 1000ms`. Every second, the ticker updates the `currentInstant` signal with the current timestamp.
- **Clock Transition Choice**: `heroClockTransitionPicker` selects one of `HERO_CLOCK_TRANSITIONS` (`slide-fade`, `opacity-pulse`, or `soft-glow`) once per component instance. Separately, each tick flips `isTickAlternate`, and the template toggles `hero-clock-tick-a` / `hero-clock-tick-b` classes to animate clock updates.
- **Asia/Bangkok (UTC+7) Availability State Machine**: Evaluates current time using a fixed offset $+7\text{ hours} = 25,200,000\text{ ms}$ (`UTC_PLUS_SEVEN_OFFSET_MS`) to compute candidate availability status:

| Day Type               | Time Window (UTC+7) | Status State  | Semantic Color    | Work Context                  |
| :--------------------- | :------------------ | :------------ | :---------------- | :---------------------------- |
| **Weekdays (Mon–Fri)** | `06:00 – 09:00`     | `limited`     | `#F7A600` (Amber) | Morning flex & preparation    |
|                        | `09:00 – 12:00`     | `available`   | `#92C353` (Green) | Core focus & collaboration    |
|                        | `12:00 – 13:00`     | `limited`     | `#F7A600` (Amber) | Lunch break                   |
|                        | `13:00 – 18:00`     | `available`   | `#92C353` (Green) | Core development & delivery   |
|                        | `18:00 – 22:00`     | `limited`     | `#F7A600` (Amber) | Evening flexible availability |
|                        | `22:00 – 06:00`     | `unavailable` | `#D1D1D1` (Gray)  | Rest & offline                |
| **Weekends (Sat–Sun)** | `06:00 – 22:00`     | `limited`     | `#F7A600` (Amber) | Weekend flexible availability |
|                        | `22:00 – 06:00`     | `unavailable` | `#D1D1D1` (Gray)  | Rest & offline                |

- **Reactive Favicon Synchronization**: An Angular `effect()` listens to the dynamic status color and invokes `FaviconService.setFavicon()`, updating the `<link rel="icon">` element in `document.head` to the corresponding status URL on the configured asset host.

#### B. Continuous 60/120 Hz Orbital Kinematics & Photometric Pulsation

Driven by `requestAnimationFrame` and executed after initial render (`afterNextRender`), the continuous loop updates signal-backed badge coordinates and status luminance; the template binds these values to CSS custom properties:

- **Parametric Circular Orbital Kinematics & Starter Coordinates**:
  The hero code badges orbit continuously around the central avatar along parametric circular paths. At component instantiation, the initial starter coordinates are computed directly from the current Unix epoch timestamp in seconds ($`t_{\text{unixStart}} = \text{Date.now()} / 1000`$), after which continuous frame callbacks advance position at $`t = t_{\text{unixStart}} + t_{\text{elapsed}}`$ (where $`t_{\text{elapsed}} = (t_{\text{current}} - t_{\text{start}}) / 1000`$ via `performance.now()`). With the default phase offsets cancelled to zero ($`\phi_{\text{left}} = \phi_{\text{right}} = 0\text{ rad}`$), the left badge orbital frequency is scaled by the radius ratio ($`r_{\text{right}} / r_{\text{left}}`$):

  ```math
  \begin{aligned}
  \theta_{\text{left}}(t) = \omega\left(f \cdot \frac{r_{\text{right}}}{r_{\text{left}}}\right) \cdot t \\
  x_{\text{left}}(t) = r_{\text{left}} \cdot \cos(\theta_{\text{left}}(t)), \quad y_{\text{left}}(t) = r_{\text{left}} \cdot \sin(\theta_{\text{left}}(t)) \\
  \theta_{\text{right}}(t) = \omega(f) \cdot t \\
  x_{\text{right}}(t) = r_{\text{right}} \cdot \cos(\theta_{\text{right}}(t)), \quad y_{\text{right}}(t) = r_{\text{right}} \cdot \sin(\theta_{\text{right}}(t))
  \end{aligned}
  ```

- **Physical & Mathematical Parameters**:
  - **Orbital Radii ($r$)**: $r_{\text{left}} = 37\%$ (`HERO_CODE_R_LEFT`), $r_{\text{right}} = 50\%$ (`HERO_CODE_R_RIGHT`)
  - **Phase Offsets ($\phi$)**: $\phi_{\text{left}} = 0\text{ rad}$ (`HERO_CODE_PHI_LEFT`), $\phi_{\text{right}} = 0\text{ rad}$ (`HERO_CODE_PHI_RIGHT`) by default; both injection tokens remain overridable for custom phase offsets.
  - **Dynamic Calendar Frequency ($f$)**: Derived from the current day of the month in UTC+7 (`HERO_CODE_F`):

    ```math
    f = \frac{\text{dayOfMonth}}{\text{secondsPerHour}} = \frac{\text{dayOfMonth}}{3600}\text{ Hz}
    ```

    _(e.g., day 1 rotates at $1\text{ rev/hour}$, day 31 rotates at $31\text{ rev/hour}$)_.

  - **Angular Velocity Function ($\omega(f)$)**: $\omega(f) = 2\pi f$ (`HERO_CODE_OMEGA`).

- **Harmonic Status Dot Luminance Pulsation**:
  The status indicator dot pulses with continuous harmonic luminance:

  ```math
  L(t) = \mathrm{clamp}\left(0.5 + A \cdot \cos(\omega t + \phi), 0, 1\right)
  ```

  where $A = 0.5$ (`STATUS_LUMINANCE_A`), $f = 0.5\text{ Hz}$ (`STATUS_LUMINANCE_F`, period $T = 2\text{ s}$), $\omega = \pi\text{ rad/s}$ (`STATUS_LUMINANCE_OMEGA`), and $\phi = 0\text{ rad}$ (`STATUS_LUMINANCE_PHI`).
  The calculated value updates the `statusLuminance` signal, which the hero template binds to `--status-dot-luminance` on the status indicator.

- **Lifecycle & Motion Reduction**:
  - Automatically registered via `afterNextRender` and cleaned up in `DestroyRef.onDestroy(() => { clearInterval(clockTimer); cancelAnimationFrame(rafId); })`.
  - Under `@media (prefers-reduced-motion: reduce)`, coordinates and luminance lock to static defaults ($`x_{\text{left}}=-32.04\%, y_{\text{left}}=-18.5\%, x_{\text{right}}=43.3\%, y_{\text{right}}=25\%, L=0.5`$).

### 4. Client-Side OpenCV.js CLAHE Image Enhancement Pipeline

`LogoContrastService` (`src/app/helper/core/logo-contrast.service.ts`) optimizes technology and online-link logos directly in the user's browser using WebAssembly computer vision:

```mermaid
flowchart TD
    A[SVG Icon URL] --> B[requestIdleCallback Scheduling]
    B --> C[Offscreen Canvas 2D Rasterization willReadFrequently: true]
    D["Lazy Dynamic ESM Import: OpenCV.js (OpenCvRuntime) with Exponential Backoff"]
    C --> D
    D --> E[Alpha Compositing over Surface RGB]
    E --> F[cv.cvtColor: RGBA -> RGB -> CIE Lab]
    F --> G[cv.split: Extract L* Lightness Channel]
    G --> H[cv.CLAHE: clipLimit=2.0, adaptive tileGrid Size]
    H --> I[cv.merge: Recombine Enhanced L* with a* and b* Chrominance]
    I --> J[cv.cvtColor: CIE Lab -> RGB]
    J --> K[Re-blend with Original Alpha Mask]
    K --> L[Evaluate WCAG 2.1 Contrast on Light vs Dark Surfaces]
    L --> M[Select Optimal Card Presentation]
    M --> N[Explicit Native WebAssembly Memory Disposal: 13 C++ Objects]
    N --> O[Canvas toDataURL & Memoization Cache]
```

1. **Cooperative Idle Scheduling**: Defers processing via `requestIdleCallback` (`IDLE_TIMEOUT_MS = 1000ms`), preventing main-thread contention during initial page load.
2. **Lazy ESM Import & Runtime Initialization (`OpenCvRuntime`)**: Dynamically imports `@techstark/opencv-js` (OpenCV.js 4.13.0) from jsDelivr CDN (`https://cdn.jsdelivr.net/npm/@techstark/opencv-js/+esm`) on demand, normalizing and initializing the WebAssembly module into a strongly-typed `OpenCvRuntime` instance via `normalizeOpenCvExport` and `waitForRuntimeInitialization`, utilizing configured retry parameters (`OPEN_CV_RETRY_COUNT = 3`, `OPEN_CV_RETRY_DELAY_MS = 1000ms`, `OPEN_CV_RETRY_DELAY_MULTIPLIER = 1.0`, `OPEN_CV_RETRY_JITTER_MS = 0`) with cache-busting query strings (`?retry=${retry}`).
3. **Canvas 2D Rasterization & Color Space Transformation**:
   - Rasterizes remote SVG icons asynchronously onto an `HTMLCanvasElement` configured with `{ willReadFrequently: true }`.
   - Converts raw 4-channel RGBA pixels $\to$ 3-channel RGB $\to$ CIE $L^{\ast}a^{\ast}b^{\ast}$ (`cv.cvtColor`), decoupling perceptual lightness ($L^{\ast}$) from chromaticity ($a^{\ast}, b^{\ast}$).
4. **Adaptive Tile Grid CLAHE Equalization**:
   Calculates local tile grid dimensions based on target tile pixel size ($16\text{px}$) clamped between $2$ and $8$ tiles:

   ```math
   \text{tileCount}(\text{dimension}) = \max\left(\text{minTiles}, \min\left(\text{maxTiles}, \left\lceil \frac{\text{dimension}}{\text{pixelTarget}} \right\rceil\right)\right)
   ```

   Applies `cv.CLAHE(clipLimit = 2.0, tileGrid)` exclusively to the isolated $L^{\ast}$ channel, equalizing local contrast while preserving original brand colors.

5. **Dual Candidate Surface Scoring via Alpha-Weighted WCAG 2.1 Contrast**:
   Evaluates original and enhanced marks across `LightSurface` (`#ffffff`, RGB `[255, 255, 255]`) and `DarkSurface` (`#0d1b2d`, RGB `[13, 27, 45]`).
   Computes alpha-weighted WCAG 2.1 relative luminance contrast:

   ```math
   \text{Score} = \frac{\sum_{i \in \text{opaque pixels}} \left( \text{Contrast}(L_{\text{fg}, i}, L_{\text{bg}}) \cdot \alpha_i \right)}{\sum_{i \in \text{opaque pixels}} \alpha_i}
   ```

   where $`\text{Contrast}(L_1, L_2) = \frac{\max(L_1, L_2) + 0.05}{\min(L_1, L_2) + 0.05}`$, and relative luminance $`L = 0.2126 R_{\text{lin}} + 0.7152 G_{\text{lin}} + 0.0722 B_{\text{lin}}`$ with standard sRGB gamma linearization.

6. **Strict Native WebAssembly Memory Disposal**:
   JavaScript garbage collection cannot reclaim native C++ allocations in the WebAssembly heap. The service explicitly frees all 13 allocated OpenCV instances (`cv.Mat`, `cv.MatVector`, `cv.Size`, `cv.CLAHE`) in `finally` blocks via `dispose()` and `.delete()`.
7. **Signal Resource Integration**:
   `TechnologyIconComponent` and `OnlineLinkIcon` coordinate shared contrast enhancement using Angular's declarative `resource()` API and reset image failure state reactively via `linkedSignal()`. `OnlineLinkArtworkService` composes optimization, PNG decoding, optional tracing, and background sampling; online links retain their original artwork or a generic icon if processing or image loading fails.

#### Online-Link Vector Tracing & SVG Safety

After contrast optimization, `OnlineLinkArtworkService` decodes the generated PNG into `ImageData`, loads unpinned `imagetracerjs` from jsDelivr, traces vector artwork, and samples its background. `OnlineLinkIcon` registers the traced SVG as a literal with `MatIconRegistry` only after it passes `IS_SAFE_TRACED_SVG` and its path/attribute allowlists:

```mermaid
flowchart LR
  A[ResumeLink logo] --> B[OnlineLinkArtworkService]
  B --> C[LogoContrastService optimize]
  C --> D[Decode PNG to ImageData]
  D --> E[Load imagetracerjs from jsDelivr]
  E --> F[imagedataToSVG and sample background]
  F --> G[OnlineLinkIcon validates SVG allowlist]
  G --> H[MatIconRegistry literal]
  H --> I[Decorative mat-icon overlay]
  B -. fail .-> X[Original artwork]
  G -. reject .-> X
```

Every asynchronous stage checks that the link still refers to the same logo before continuing, so a late decode or CDN response cannot register stale artwork. Decode, import, trace, validation, or registration failures leave the original artwork visible; the enhanced `mat-icon` is decorative and does not replace the link's accessible label or destination.

### 5. Viewport Scroll-Spy Navigation & Scanline Collision System

Located in `ResumePage` (`src/app/resume/resume-page/resume-page.ts`) and `ResumeNavigation` (`src/app/resume/resume-navigation/`):

`ResumeNavigation` owns the profile's ordered online links as a horizontally scrollable icon group in the same toolbar row as the theme toggle. The icons reveal color on hover or keyboard focus, while native print substitutes a text list of labels and URLs; the remote PDF download remains separate.

```mermaid
flowchart TD
    SCROLL[CDK ScrollDispatcher.scrolled] --> MERGE[merge stream]
    RESIZE[CDK ViewportRuler.change] --> MERGE
    MERGE --> THROTTLE[throttleTime: VIEWPORT_EVENT_THROTTLE_MS = 100ms]
    THROTTLE --> SCANLINE[Compute Virtual Activation Scanline: top + height * 0.18]
    SCANLINE --> BOUNDS[Collect Section Bounding Rects in Document Space]
    BOUNDS --> CULL{Frustum Culling: bottom > vp.top AND top < vp.bottom}
    CULL -->|Visible Sections| COLLIDE{Direct Collision: top <= scanline <= bottom}
    COLLIDE -->|Match Found| SET_ACTIVE[activeSection.set: Current Section ID]
    COLLIDE -->|No Direct Match Gap| NEAREST["Sort Visible by |top - scanline|: Select Nearest"]
    NEAREST --> SET_ACTIVE
    SET_ACTIVE --> NAV_PILL[Update Navigation Active State & Indicator Pill]
```

- **Merged Reactive Viewport Stream**:
  Combines scrolling events from CDK `ScrollDispatcher` and viewport resize events from CDK `ViewportRuler`, throttled to $100\text{ms}$ (`VIEWPORT_EVENT_THROTTLE_MS`) to eliminate layout thrashing:
  ```typescript
  merge(
    this.scrollDispatcher.scrolled(this.viewportEventThrottleMs),
    this.viewportRuler.change(this.viewportEventThrottleMs),
  );
  ```
- **Proportional Virtual Scanline Projection**:
  Instead of relying on crude viewport midpoints or static pixel offsets, the algorithm projects an activation scanline at $18\%$ from the viewport top (`SECTION_ACTIVATION_RATIO = 0.18`):

  ```math
  \text{activationLine} = \text{viewport.top} + (\text{viewport.height} \cdot \text{sectionActivationRatio})
  ```

- **Frustum Culling & Document-Space Bounding Evaluation**:
  Extracts document-space bounding rectangles for all registered sections (`RESUME_SECTIONS`: `about`, `experience`, `education`). Sections outside the viewport frustum ($\text{bottom} \le \text{viewport.top} \lor \text{top} \ge \text{viewport.bottom}$) are culled immediately.
- **Collision Detection & Nearest-Neighbor Euclidean Distance Fallback**:
  1. **Direct Collision**: Checks if any visible section bounding box spans the virtual scanline ($\text{top} \le \text{activationLine} \land \text{bottom} \ge \text{activationLine}$).
  2. **Nearest-Neighbor Fallback**: If the scanline falls within inter-section margins or during rapid scrolling momentum, visible sections are sorted by Euclidean distance $|\text{top} - \text{activationLine}|$, selecting the closest section to guarantee continuous, jitter-free navigation highlighting.
- **URL Fragment & Active State Synchronization**:
  Synchronizes with `ActivatedRoute.fragment` to support direct deep-linking and back/forward browser navigation.

### 6. Smart Image Zoom & Angular CDK Overlay System

Located at `src/app/helper/directive/image-zome/image-zoom.directive.ts` and `src/app/resume/image-zoom-preview/`:

- **Downscale Detection via `ResizeObserver`**:
  `ImageZoomDirective` inspects the host image's natural dimensions against its rendered content box (excluding CSS border and padding):

  ```math
  \begin{aligned}
  W_{\text{content}} = W_{\text{bounds}} - (\text{border}_{\text{left}} + \text{border}_{\text{right}} + \text{padding}_{\text{left}} + \text{padding}_{\text{right}}) \\
  H_{\text{content}} = H_{\text{bounds}} - (\text{border}_{\text{top}} + \text{border}_{\text{bottom}} + \text{padding}_{\text{top}} + \text{padding}_{\text{bottom}}) \\
  \text{containedScale} = \min\left(\frac{W_{\text{content}}}{\text{naturalWidth}}, \frac{H_{\text{content}}}{\text{naturalHeight}}\right)
  \end{aligned}
  ```

  An image is marked eligible for zoom if and only if $`\text{containedScale} < 1 - \text{tolerance}`$ (with `DOWNSCALE_TOLERANCE = 0.01`). Full-scale, upscaled, or broken images remain inert.

- **Dual Interaction Ownership**:
  - **Pointer Hover Mode**: `pointerenter` opens a hover-owned overlay with `pointer-events: none` on the overlay pane, preventing mouse cursor trap and flickering. `pointerleave` automatically closes hover ownership.
  - **Mobile Touch Mode**: Tap (`click`) toggles an interactive touch-owned overlay panel.
- **Viewport-Bounded CDK Overlay Placement & Clamping Pipeline**:
  `ImageZoomService` positions previews using connected position strategies (`IMAGE_ZOOM_POSITIONS` trying right, left, bottom, top with `ORIGIN_GAP = 12px`), enforces boundary margins (`VIEWPORT_MARGIN = 16px`), accounts for frame padding/borders (`PANEL_CHROME_PX = 26px`), and clamps maximum viewport share (`IMAGE_MAX_VIEWPORT_RATIO = 0.20`).
  A two-phase clamping pipeline (`applyViewportSizeLimits` and `clampOverlayToViewport`) prevents overflow when wide previews render near scrollbars or viewport edges.
- **Global Dismissals**: Subscribes to outside pointer events, `Escape` keypresses, route navigation, and directive destruction.

### 7. Resilient On-Demand Streaming PDF Download Pipeline

Located at `src/app/resume/resume-page/service/resume-pdf/resume-pdf.service.ts` and `src/app/resume/resume-page/dialog/resume-pdf-confirm-dialog/`:

- **Pre-Flight Remote Asset Availability Verification (`checkAvailability`)**:
  When running in a browser environment (`isPlatformBrowser(this.platformId)`), `ResumePdfService` automatically initiates an asynchronous `HEAD` request to `RESUME_PDF_DOWNLOAD_URL` to verify whether the hosted asset returns an active `2xx` HTTP response status. The state is published via a reactive read-only signal:
  ```typescript
  readonly isAvailable: Signal<boolean | null> = this._isAvailable.asReadonly();
  ```
  where `null` represents verification in progress, `true` confirms asset availability, and `false` handles network errors, non-2xx status codes, or non-browser (SSR) execution.
- **Visual Warning & Responsive Navigation States**:
  `ResumeNavigation` receives the `downloadAvailable` input signal to dynamically adjust its action indicators:
  - When unavailable (`downloadAvailable() === false`), the download trigger displays a `file_download_off` Material icon with a tooltip (_"Resume PDF might be unavailable. Click to confirm download anyway."_) and an accessibility label (_"Download résumé as PDF (file may be unavailable)"_).
  - When verified or checking, standard `download` iconography and labels are shown.
- **Accessible Confirmation Dialog (`ResumePdfConfirmDialog`)**:
  If a user initiates a download while `downloadAvailable() === false`, `ResumePage` intercepts the request and opens `ResumePdfConfirmDialog` configured with `{ role: 'alertdialog', disableClose: true }`:
  - **Modal Persistence (`disableClose: true`)**: Disables outside/backdrop clicks and Escape dismissal to enforce explicit user resolution through modal action buttons.
  - **Cancel**: Emits `false` (`ResumePdfConfirmDialogResult`), aborting the download without triggering network requests or pending progress states.
  - **Continue**: Emits `true`, allowing the user to proceed with the binary streaming request.
- **Single-Flight Request Locking**:
  `ResumePage.downloadResume()` manages the `downloadPending` boolean signal. Concurrent download attempts while a stream is in-flight are rejected immediately to prevent network saturation, while `ResumePdfService` remains responsible for the HTTP stream itself.
- **HTTP Event Streaming & Progress Observation**:
  Streams the résumé PDF from the configured asset host (default: `https://ohm-mho.space/assets/Nawaphon_Isarathanachaikul.pdf`) via Angular `HttpClient` using `{ reportDownloadProgress: true, observe: 'events', responseType: 'blob' }`.
- **Live Percentage Calculation**:
  Observes `HttpEventType.DownloadProgress` events, calculating real-time download percentage as:

  ```math
  \text{percentage} = \min\left(100, \max\left(0, \mathrm{round}\left(\frac{\text{loaded}}{\text{total}} \times 100\right)\right)\right)
  ```

  Emits `null` when `Content-Length` is absent (indeterminate stream).

- **Dynamic Spinner UI States**:
  - Renders `mat-progress-spinner` in `mode="indeterminate"` while establishing the HTTP stream or when the `total` content length is indeterminate.
  - Smoothly transitions to `mode="determinate"` with `[value]="downloadProgress()"` as streamed data arrives.
  - Emits live `aria-busy="true"` and descriptive `aria-label` updates (_"Downloading résumé PDF (45%)"_).
- **Blob Download & Guaranteed Object URL Revocation**:
  Constructs a temporary anchor element to trigger browser file saving (`nawaphon-isarathanachaikul-resume-profile.pdf`), ensuring deterministic `window.URL.revokeObjectURL(objectUrl)` cleanup in a `finally` block.

---

## Styling Architecture & Design Tokens

The styling architecture leverages modern CSS standards, CSS Custom Properties with native `@property` registration, Tailwind CSS v4, Angular Material 3, and dedicated A4 print stylesheets.

```mermaid
flowchart TD
    subgraph CSSProps["CSS @property Registrations (src/styles.scss)"]
        PROP["@property --resume-page, --resume-surface, --resume-brand, etc.<br/>syntax: '<color>', inherits: true"]
    end

    subgraph ThemeEngine["Theme & Color Resolution"]
        LIGHT[":root / .resume-theme-light (Default)"] --> PROP
        DARK[".resume-theme-dark (SASS @each loop)"] --> PROP
        SYSTEM["@media (prefers-color-scheme: dark)"] --> PROP
        TRANS["html.resume-theme-transitioning<br/>250ms CSS color interpolation"] --> PROP
    end

    subgraph Utilities["Styling Consumers"]
        PROP --> TW["Tailwind CSS v4 @theme inline<br/>--color-page, --color-surface, --color-ink, etc."]
        PROP --> MAT["Angular Material 3 Theme (src/material-theme.scss)<br/>mat.theme(primary: $azure-palette, tertiary: $cyan-palette)"]
        PROP --> PRINT["@media print / @page A4 Layout<br/>Forced Light Scheme, Exact Colors, Pagination Breaks"]
    end
```

### 1. CSS `@property` Design Token System

Standard CSS custom properties normally treat color changes as discrete, non-interpolatable string substitutions. By formally registering each semantic custom property with `@property` in `src/styles.scss`, the browser's CSS layout engine understands their computational syntax (`syntax: '<color>'`), allowing smooth color transitions:

```scss
@property --resume-page {
  syntax: '<color>';
  inherits: true;
  initial-value: #f4f7fb;
}

@property --resume-surface {
  syntax: '<color>';
  inherits: true;
  initial-value: #ffffff;
}

@property --resume-text {
  syntax: '<color>';
  inherits: true;
  initial-value: #172033;
}

@property --resume-brand {
  syntax: '<color>';
  inherits: true;
  initial-value: #123b67;
}
```

Registered semantic tokens include:

- Surface & Canvas: `--resume-page`, `--resume-surface`, `--resume-surface-raised`, `--resume-sidebar`
- Typography & Outlines: `--resume-text`, `--resume-muted`, `--resume-border`, `--resume-sidebar-text`
- Brand & Accents: `--resume-brand`, `--resume-brand-strong`, `--resume-brand-soft`, `--resume-accent`
- Interaction & Effects: `--resume-focus`, `--resume-shadow-color`

### 2. Tailwind CSS v4 `@theme inline` Semantic Bridge

Tailwind CSS v4 utilities consume semantic custom properties through `@theme inline` in `src/styles.scss`, establishing a single source of truth without duplicating color constants:

```scss
@theme inline {
  --color-page: var(--resume-page);
  --color-surface: var(--resume-surface);
  --color-surface-raised: var(--resume-surface-raised);
  --color-ink: var(--resume-text);
  --color-muted: var(--resume-muted);
  --color-brand: var(--resume-brand);
  --color-brand-strong: var(--resume-brand-strong);
  --color-brand-soft: var(--resume-brand-soft);
  --color-accent: var(--resume-accent);
  --color-outline: var(--resume-border);
  --color-sidebar: var(--resume-sidebar);
  --color-sidebar-ink: var(--resume-sidebar-text);
  --font-sans: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  --breakpoint-xs: 30rem;
  --container-resume: 75rem;
  --radius-panel: 1.5rem;
  --shadow-soft: var(--resume-shadow);
}
```

### 3. Angular Material 3 Global Theme Configuration

`src/material-theme.scss` configures Angular Material 3 using the modern M3 mixin `@include mat.theme(...)`:

- **Color Palettes**: Primary palette mapped to `mat.$azure-palette`, tertiary accent to `mat.$cyan-palette`, and `theme-type: color-scheme` to harmonize with system/custom modes.
- **Typography**: System font family stack (`system-ui, sans-serif`) with standard weights (regular 400, medium 600, bold 700).
- **Density**: Default density (`0`) ensuring touch-friendly tap targets and high readability.

### 4. Dynamic Theme Switching & Interpolation Lifecycle

Managed by `ThemeService` (`src/app/helper/core/theme.service.ts`) with theme configuration parameters modularized via Angular `InjectionToken`s:

1. **Injected Configuration Tokens**:
   - `RESUME_THEME_STORAGE_KEY`: Browser storage key (`resume-profile-theme`) for persisting user theme preferences.
   - `THEME_CLASSES`: Mutually exclusive root DOM classes (`resume-theme-light`, `resume-theme-dark`).
   - `THEME_TRANSITION_CLASS`: Transient root marker class (`resume-theme-transitioning`).
   - `THEME_TRANSITION_DURATION_MS`: Duration ($250\text{ ms}$) enabling smooth CSS color token interpolation.
2. **State & Persistence**: Theme state is exposed as an Angular Signal (`theme = signal<ResumeTheme>('light')`, `isDark = computed(...)`), persisted to `localStorage` under `RESUME_THEME_STORAGE_KEY` with defensive error handling.
3. **System Preference Synchronization**: Listens to `window.matchMedia('(prefers-color-scheme: dark)')` to follow OS preferences until the user explicitly toggles a choice.
4. **Smooth 250ms Color Interpolation**: On theme toggling, `ThemeService` adds the transient class `THEME_TRANSITION_CLASS` for `THEME_TRANSITION_DURATION_MS` ($250\text{ ms}$), allowing registered `@property` color tokens to interpolate smoothly without JavaScript frame overhead. Rapid toggling debounces the cleanup timer to prevent premature class removal.
5. **Print Lifecycle Coordination**: Automatically intercepts `beforeprint` and `afterprint` window events to apply print-safe light styling (`resume-theme-light`) during printing without modifying user theme preferences or storage.

### 5. Dedicated A4 Print Layout Foundation

When printing or exporting to PDF via browser print dialogs, `src/styles.scss` activates comprehensive print rules:

- **Page Box Geometry**: `@page { size: A4; margin: 11mm 12mm 13mm; }` defining precise A4 boundaries.
- **Deterministic Light Palette**: Forces high-contrast light colors (`--resume-page: #ffffff`, `--resume-text: #172033`, `color-scheme: light !important`) and `print-color-adjust: exact`.
- **Suppression of Transient Overlays & Animations**: Hides Angular CDK overlay containers (`.cdk-overlay-container { display: none !important; }`), decorative background blurs, animated badges, and resets all animations/transitions (`animation: none !important; box-shadow: none !important; transition: none !important;`).
- **Pagination & Page Break Controls**: Applies `break-inside: avoid` on timeline cards, headers, and highlights, and `break-before: page` on major sections to guarantee clean, unfragmented multi-page A4 layouts.
- **Point-Based Typography**: Scales all typography to typographic points (`9pt` body, `26pt` hero h1, `18pt` section h2, `12pt` card h3, `7.5pt`/`6.5pt` metadata and chips).

---

## Accessibility & Inclusive Design

The portfolio is engineered to meet strict accessibility standards:

- **WCAG 2.1 AA Compliance**: All text and interactive controls maintain contrast ratios exceeding the WCAG AA minimums ($4.5:1$ for normal body text, $3.0:1$ for large headings and icons) across both light and dark modes. The application is designed to satisfy automated accessibility check standards.
- **Skip-to-Main-Content Navigation**: An accessible skip link (`<a class="skip-link" routerLink="/" fragment="main-content">Skip to main content</a>`) is rendered at the top of the DOM, hidden offscreen until focused via keyboard navigation, allowing screen reader and keyboard users to bypass header controls directly to `<main id="main-content" tabindex="-1">`.
- **Keyboard Navigation & Focus Management**: High-visibility focus indicators are configured globally via `:focus-visible { outline: 0.1875rem solid var(--resume-focus); outline-offset: 0.1875rem; }`.
- **Screen Reader Announcements & ARIA Live Regions**:
  - The HTML pre-bootstrap splash loader and Angular `@defer` loading placeholders employ `role="status"`, `aria-live="polite"`, `aria-busy="true"`, and descriptive `aria-label` tags to communicate loading states.
  - The PDF download button dynamically announces state transitions, warning indicators for unavailable files, and live progress updates with `aria-label` and `aria-busy` attributes.
  - The PDF confirmation modal (`ResumePdfConfirmDialog`) implements `role="alertdialog"` with `disableClose: true` and focused action buttons for keyboard and screen reader accessibility.
  - Decorative image preview overlays created via the Angular CDK are marked as decorative (`aria-hidden="true"`) to screen readers, with dismissal handled automatically via outside-click or the Escape key.
- **Motion Reduction (`prefers-reduced-motion: reduce`)**:
  - CSS animations, transitions, and smooth scrolling are neutralized globally (`animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important;`).
  - In `HeroSection`, orbital kinematics and the status dot's harmonic luminance clamp positions and brightness to static defaults when reduced motion is detected.

---

## Project Structure

```text
resume/
├── .devcontainer/
│   └── devcontainer.json         # Node.js 22 development container
├── .github/                      # GitHub Actions workflows & repository configuration
│   ├── workflows/
│   │   ├── CI.yml                            # Pull request format, lint, test, and lockfile checks
│   │   └── junie-tag.yml                     # Automated Junie AI agent interaction workflow
│   ├── CODEOWNERS
│   └── dependabot.yml            # Automated dependency update configuration
├── public/
│   └── opencv/                   # Empty static-assets placeholder
├── server/                       # Empty server-side placeholder
├── scripts/
│   └── test-runner.mjs           # Vitest execution runner with timeout & diagnostics
├── src/
│   ├── app/
│   │   ├── helper/               # Fine-grained DI tokens, services, directives, types, and pure functions
│   │   │   ├── core/             # Core services and API-backed résumé data
│   │   │   │   ├── favicon.service.ts         # Dynamic browser tab favicon management
│   │   │   │   ├── favicon.service.spec.ts
│   │   │   │   ├── logo-contrast.service.ts  # Shared technology and online-link logo enhancement
│   │   │   │   ├── logo-contrast.service.spec.ts
│   │   │   │   ├── resume-data.service.ts     # Aggregates the eight résumé API resources
│   │   │   │   ├── resume-data.service.spec.ts
│   │   │   │   ├── theme.service.ts           # Route-scoped Light/Dark/System theme management & persistence
│   │   │   │   └── theme.service.spec.ts
│   │   │   ├── directive/        # Custom Angular directives
│   │   │   │   └── image-zome/   # Image zoom hover & touch directive
│   │   │   │       ├── image-zoom.directive.ts
│   │   │   │       └── image-zoom.directive.spec.ts
│   │   │   ├── injection-token/  # 100 exported token/helper declarations
│   │   │   │   ├── prefix/                 # Grouped token families
│   │   │   │   │   ├── clahe/
│   │   │   │   │   ├── hero-clock/
│   │   │   │   │   ├── hero-code/          # Kinematic orbit parameters and position helpers
│   │   │   │   │   ├── image/
│   │   │   │   │   ├── image-asset/
│   │   │   │   │   ├── is/
│   │   │   │   │   │   ├── is-api-response.function.ts
│   │   │   │   │   │   └── is-api-response.function.spec.ts
│   │   │   │   │   ├── online-link-image-tracer/
│   │   │   │   │   ├── open-cv/
│   │   │   │   │   ├── project-logo/
│   │   │   │   │   ├── resume/
│   │   │   │   │   ├── status/             # Availability scheduling and luminance
│   │   │   │   │   ├── technology/
│   │   │   │   │   ├── theme/
│   │   │   │   │   └── utc-plus-seven/
│   │   │   │   ├── unwrap-api-response.function.ts
│   │   │   │   ├── unwrap-api-response.function.spec.ts
│   │   │   │   └── ...                     # Other root-level tokens and helpers
│   │   │   ├── interceptor/      # HTTP interceptors
│   │   │   │   ├── resume-api-retry.interceptor.ts
│   │   │   │   └── resume-api-retry.interceptor.spec.ts
│   │   │   ├── interface/        # Strongly-typed data structures & models
│   │   │   │   ├── brand-logo/            # Company and technology logo interfaces
│   │   │   │   ├── candidate/             # Candidate contact and bio schema
│   │   │   │   ├── card-surface/          # Light/Dark candidate surface evaluation
│   │   │   │   ├── disposable/            # WebAssembly resource cleanup interfaces
│   │   │   │   ├── experience/            # Work experience & employment data models
│   │   │   │   ├── open-cv-runtime/       # OpenCV.js WebAssembly runtime contract
│   │   │   │   ├── resume-profile/        # Complete résumé profile data model
│   │   │   │   ├── api-response/          # API response envelope contract
│   │   │   │   ├── asset-url-builder/     # Shared asset URL generation contract
│   │   │   │   ├── online-link-artwork/   # Original and enhanced link artwork
│   │   │   │   ├── online-link-image-tracer/ # ImageTracer module contract
│   │   │   │   ├── online-link-image-tracer-options/ # Vector tracing options
│   │   │   │   ├── logo-presentation/      # Optimized logo and selected surface
│   │   │   │   ├── optimized-online-link-artwork/ # Online-link enhancement result
│   │   │   │   ├── rasterized-icon/       # Rasterized icon image contract
│   │   │   │   └── ...
│   │   │   └── type/             # TypeScript union types & type aliases
│   │   │       ├── card-surfaces.type.ts
│   │   │       ├── colors.type.ts
│   │   │       ├── download-progress-callback.type.ts
│   │   │       ├── image-zoom-payload.type.ts
│   │   │       ├── resume-pdf-confirm-dialog-result.type.ts
│   │   │       ├── resume-theme.type.ts
│   │   │       ├── status-color.type.ts
│   │   │       ├── asset-status.type.ts
│   │   │       ├── hero-clock-transistion.type.ts
│   │   │       ├── image-asset-path.type.ts
│   │   │       ├── image-zoom-activation.type.ts
│   │   │       ├── online-link-image-tracer-loader.type.ts
│   │   │       ├── resume-section-id.type.ts
│   │   │       ├── logo-background-color.type.ts
│   │   │       ├── open-cv-loader.type.ts
│   │   │       └── ...
│   │   ├── resume/               # Routed page & presentational feature components
│   │   │   ├── education-section/         # Academic background & degree history
│   │   │   │   ├── education-section.ts
│   │   │   │   ├── education-section.html
│   │   │   │   └── education-section.scss
│   │   │   ├── experience-timeline/       # Professional work experience timeline
│   │   │   │   ├── technology-icon/       # Standalone tech icon using shared OpenCV CLAHE
│   │   │   │   │   ├── technology-icon.ts
│   │   │   │   │   ├── technology-icon.html
│   │   │   │   │   ├── technology-icon.spec.ts
│   │   │   │   │   └── technology-icons.spec.ts
│   │   │   │   ├── experience-timeline.ts
│   │   │   │   ├── experience-timeline.html
│   │   │   │   └── experience-timeline.scss
│   │   │   ├── hero-section/              # Hero header with orbital code badge physics
│   │   │   │   ├── hero-section.ts
│   │   │   │   ├── hero-section.html
│   │   │   │   ├── hero-section.scss
│   │   │   │   └── hero-section.spec.ts
│   │   │   ├── image-zoom-preview/        # CDK Overlay zoomed image preview modal
│   │   │   │   ├── service/
│   │   │   │   │   ├── image-zoom.service.ts
│   │   │   │   │   └── image-zoom.service.spec.ts
│   │   │   │   ├── image-zoom-preview.ts
│   │   │   │   ├── image-zoom-preview.html
│   │   │   │   ├── image-zoom-preview.scss
│   │   │   │   └── image-zoom-preview.spec.ts
│   │   │   ├── resume-navigation/         # Navigation, online links & PDF download trigger
│   │   │   │   ├── online-link-icon/      # Accessible link artwork, tracing & contrast processing
│   │   │   │   │   ├── online-link-icon.ts
│   │   │   │   │   ├── online-link-icon.html
│   │   │   │   │   ├── online-link-icon.scss
│   │   │   │   │   ├── online-link-artwork.service.ts
│   │   │   │   │   ├── online-link-artwork.service.spec.ts
│   │   │   │   │   └── online-link-icon.spec.ts
│   │   │   │   ├── resume-navigation.ts
│   │   │   │   ├── resume-navigation.html
│   │   │   │   ├── resume-navigation.scss
│   │   │   │   └── resume-navigation.spec.ts
│   │   │   ├── resume-page/               # Main routed container component
│   │   │   │   ├── dialog/
│   │   │   │   │   └── resume-pdf-confirm-dialog/
│   │   │   │   │       ├── resume-pdf-confirm-dialog.ts
│   │   │   │   │       ├── resume-pdf-confirm-dialog.html
│   │   │   │   │       └── resume-pdf-confirm-dialog.spec.ts
│   │   │   │   ├── service/resume-pdf/
│   │   │   │   │   ├── resume-pdf.service.ts
│   │   │   │   │   └── resume-pdf.service.spec.ts
│   │   │   │   ├── resume-page.ts
│   │   │   │   ├── resume-page.html
│   │   │   │   ├── resume-page.scss
│   │   │   │   └── resume-page.spec.ts
│   │   │   └── summary-section/           # Executive summary & core competencies
│   │   │       ├── summary-section.ts
│   │   │       ├── summary-section.html
│   │   │       └── summary-section.scss
│   │   ├── video-page/           # Fallback page for unmatched routes
│   │   │   ├── directive/        # Player and main-content host directives
│   │   │   ├── testing/          # YouTube iframe API test double
│   │   │   ├── video-page.ts
│   │   │   ├── video-page.html
│   │   │   ├── video-page.scss
│   │   │   └── video-page.spec.ts
│   │   ├── app.config.ts         # Application configuration & root providers
│   │   ├── app.html              # Root shell template with splash loader
│   │   ├── app.routes.ts         # Lazy-loaded application route table
│   │   ├── app.routes.spec.ts
│   │   ├── app.scss              # Root shell layout styles
│   │   ├── app.spec.ts
│   │   └── app.ts                # Root AppComponent
│   ├── test-setup.ts             # CI environment detection & headless IntersectionObserver mock
│   ├── test-setup.spec.ts        # Test setup verification suite
│   ├── index.html                # HTML entry point with pre-bootstrap splash loader
│   ├── main.ts                   # Angular application bootstrap entry point
│   ├── material-theme.scss       # Angular Material 3 global theme & typography
│   └── styles.scss               # Global design tokens, Tailwind v4, A4 print, a11y
├── test/
│   └── fixtures/
│       └── resume-profile.ts       # Synthetic typed profile shared by specs
├── .editorconfig
├── .postcssrc.json
├── .prettierignore
├── .prettierrc
├── angular.json                  # Angular CLI workspace & target configuration
├── eslint.config.js              # Flat ESLint configuration with Angular-ESLint & TypeScript-ESLint
├── package.json                  # Project metadata, dependencies, and npm scripts
├── tsconfig.app.json             # TypeScript compiler configuration for application
├── tsconfig.json                 # Base TypeScript compiler options
└── tsconfig.spec.json            # TypeScript compiler configuration for unit tests
```

---

## Static Assets & External Hosting

Project-owned images, recognized project logos returned by the résumé API, status favicons, and the downloadable résumé PDF use the shared asset URL builder. Its default origin is `https://ohm-mho.space`, and files are requested as flattened paths such as `https://ohm-mho.space/assets/mysql.svg` and `https://ohm-mho.space/assets/Nawaphon_Isarathanachaikul.pdf`.

- **Origin configuration**: `IMAGE_ASSET_ORIGIN` defaults to `https://ohm-mho.space`. Override this Angular injection token with the asset service's origin, for example `{ provide: IMAGE_ASSET_ORIGIN, useValue: 'https://assets.example.com' }`; the builder removes trailing slashes and appends `/assets/`. It does not configure or deploy the external asset service.
- **Link logos**: `GET /api/v1/links` may return a bare filename in `logo.src`, such as `github.svg` or `linkedin.svg`. For profile links, `ResumeDataService` resolves safe single-segment filenames and supported legacy logo paths to `{IMAGE_ASSET_ORIGIN}/assets/{filename}`; it preserves link metadata and the raw API resource. The separate asset service must publish each corresponding file (including `linkedin.svg`) at that URL for the image to load.
- **Filename paths**: Asset filenames are encoded as a single path segment, without their former category directories. `ResumeDataService` normalizes known legacy project-logo paths from root-relative URLs or the trusted `https://ohm-mho.space` origin. Unknown, third-party, malformed, credentialed, query/fragment, and already migrated URLs remain unchanged. Company and education logo handling continues to use only the legacy path resolver.
- **Status favicons**: All statuses use `https://ohm-mho.space/assets/favicon.svg?%7B%22status%22%3A%22{status}%22%7D`, where `{status}` is `available`, `limited`, or `unavailable`. The compact JSON object is percent-encoded as the entire query string; an unknown status color falls back to `unavailable`.
- **Résumé PDF**: `RESUME_PDF_DOWNLOAD_URL` defaults to the PDF filename under the configured asset origin and can be overridden independently. The external host must support the application's `HEAD` availability check and `GET` download.
- **External hosting and CORS**: The asset service is deployed separately and must provide every referenced file with suitable content types and cross-origin permissions; frontend URL normalization does not deploy or create missing assets. Cross-origin `GET`/`HEAD` access must be allowed for the deployed application origin; image responses used by Canvas-based contrast processing must also include CORS headers that permit pixel access. A smoke check on 2026-11-12 found the technology SVG and encoded favicon returned `200 image/svg+xml` without `Access-Control-Allow-Origin`; the PDF `HEAD` returned `405` (`Allow: GET`) and its `GET` returned `403`. The external service must address these failures before Canvas processing or PDF availability/downloads can work.
- **External WebAssembly Runtime**: OpenCV.js 4.13.0 remains dynamically imported on demand from `https://cdn.jsdelivr.net/npm/@techstark/opencv-js/+esm` (jsDelivr CDN) and initialized as `OpenCvRuntime`.
- **External Vector-Tracing Runtime**: ImageTracer.js (`imagetracerjs`) is dynamically loaded on demand from `https://cdn.jsdelivr.net/npm/imagetracerjs/+esm` (unpinned jsDelivr ESM). CDN failures, malformed modules, decode/trace errors, or rejected SVG output leave the original online-link artwork visible.

---

## Editing Résumé Content

The application does not bundle a static résumé profile. `ResumeDataService` aggregates the API responses for `GET /api/v1/names`, `/api/v1/titles`, `/api/v2/summaries`, `/api/v1/details`, `/api/v1/links`, `/api/v2/skills`, `/api/v1/experiences`, and `/api/v1/educations` into the typed `ResumeProfile` described by `src/app/helper/interface/resume-profile/resume-profile.interface.ts`. Each summary item contains `title`, `detail`, and numeric `order_number`; the service sorts summary items by `order_number`. Update résumé content in the backend API resources rather than duplicating it in component templates.

`GET /api/v2/skills` returns items containing an SVG filename in `url`, for example `{ "url": "apache-kafka.svg" }`. The frontend safely resolves that filename to `{IMAGE_ASSET_ORIGIN}/assets/apache-kafka.svg` and derives the visible label (`Apache Kafka`) from the filename, so skill names and icons can be changed through the API and asset service without frontend edits.

`RESUME_DATA_API_BASE_URL` defaults to an empty string, so those relative API paths use the current origin. Override the token when the API is hosted elsewhere, for example `{ provide: RESUME_DATA_API_BASE_URL, useValue: 'https://api.example.com' }`. The synthetic profile in `test/fixtures/resume-profile.ts` is test-only and is not a production content source.

> **Privacy Notice**: The candidate phone value must remain `"Available on request"`. Do not add a private phone number, a `tel:` link, or unredacted personal contact information anywhere in the codebase.

---

## Development & Build Commands

All primary development workflows, validation tasks, and build commands are managed through scripts defined in `package.json`:

| Command                        | Script / Invocation                                | Description                                                                              |
| :----------------------------- | :------------------------------------------------- | :--------------------------------------------------------------------------------------- |
| `npm start`                    | `ng serve`                                         | Launch the local Angular development server on `http://localhost:4200` with live reload. |
| `npm run build`                | `ng build --configuration production`              | Compile the static production deployment bundle to `dist/resume/browser/`.               |
| `npm run test:ci`              | `ng test --watch=false`                            | Execute the full Vitest unit test suite once in headless non-watching mode.              |
| `npm run test:not-ci`          | `ng test --watch=true --configuration development` | Run Vitest unit tests in continuous watch mode with development configuration.           |
| `npm run check-format`         | `prettier --check .`                               | Verify repository code formatting compliance against Prettier rules.                     |
| `npm run formatting`           | `prettier --write .`                               | Automatically format all TypeScript, HTML, SCSS, JSON, and Markdown files.               |
| `npm run lint`                 | `ng lint`                                          | Lint all TypeScript and HTML template files via `angular-eslint` and `eslint`.           |
| `npm run ng -- <args>`         | `ng <args>`                                        | Execute raw Angular CLI commands directly.                                               |
| `node scripts/test-runner.mjs` | `scripts/test-runner.mjs`                          | Run unit tests with process timeout enforcement and structured failure diagnostics.      |

### Code Quality & Static Type Checking

This repository enforces code hygiene, architectural integrity, and runtime correctness through strict TypeScript compiler options, automated Prettier formatting, and a robust ESLint configuration (`eslint.config.js`):

- **Flat ESLint Configuration (`eslint.config.js`)**:
  - `languageOptions.parserOptions.projectService: true` for type-checked linting.
  - `eslint.configs.recommended`, `tseslint.configs.strictTypeChecked`, and `tseslint.configs.stylisticTypeChecked`.
  - `angular.configs.tsRecommended` for TypeScript files and `angular.processInlineTemplates` processor.
  - `angular.configs.templateRecommended` and `angular.configs.templateAccessibility` for HTML template files.
  - Custom selector rules: `@angular-eslint/directive-selector` (camelCase with `app` prefix) and `@angular-eslint/component-selector` (kebab-case with `app` prefix).
- **TypeScript Strictness**: `tsconfig.json` compiler options.
- **Automated Formatting**: Prettier configuration.

- **Strict TypeScript Compiler Settings**: `tsconfig.json` enables `noImplicitOverride: true`, `noPropertyAccessFromIndexSignature: true`, `noImplicitReturns: true`, `noFallthroughCasesInSwitch: true`, `isolatedModules: true`, and `verbatimModuleSyntax: true`.
- **Angular Template Strictness**: Angular compiler options enforce `strictInjectionParameters: true` and `strictInputAccessModifiers: true`.
- **Formatting Enforcement**: Prettier guarantees uniform code styling across all TypeScript, HTML, SCSS, JSON, and Markdown files (`npm run check-format` in CI).

---

## Vitest Unit Testing & Custom Test Runner

The project uses [Vitest](https://vitest.dev/) via `@angular/build:unit-test` and `jsdom` for fast, headless unit testing. The test suite thoroughly exercises components, services, custom directives, fine-grained injection tokens, mathematical functions, contrast enhancement routines, and streaming PDF download progress.

### Test Execution Commands

```bash
# Execute the full unit test suite once in non-watching mode
npm run test:ci

# Run tests in continuous watch mode
npm run test:not-ci

# Run tests via the custom diagnostic wrapper with timeout guard
node scripts/test-runner.mjs

# Run tests with a custom timeout (e.g., 60 seconds) and Vitest argument filters
TEST_TIMEOUT_MS=60000 node scripts/test-runner.mjs src/app/helper/
```

### Custom Test Runner Architecture (`scripts/test-runner.mjs`)

The `scripts/test-runner.mjs` script acts as a resilient process supervisor and diagnostic extractor for local execution and CI pipelines:

1. **Process Management & Timeout Enforcement**:
   - Reads the timeout duration from `process.env.TEST_TIMEOUT_MS` (default: `120000` ms / 2 minutes).
   - Spawns `npx ng test --watch=false [args]` as a child process.
   - If execution exceeds the allocated timeout, sends `SIGTERM`, waits $3000\text{ ms}$, issues a fallback `SIGKILL` if still unresponsive, and exits with status code `124`.
2. **Real-Time Streaming & Stream Capture**:
   - Pipes `stdout` and `stderr` directly to the parent terminal in real-time while accumulating output chunks in memory for post-execution analysis.
3. **Automated Diagnostic & Failure Extraction**:
   - Parses the captured output to extract total execution duration and Vitest summary lines (`Test Files`, `Tests`, `Vitest run`).
   - On test failure, automatically parses and extracts the exact failed test blocks (`⎯+ Failed Tests ... ⎯+`) or failure lines (`FAIL`, `AssertionError`) into an isolated diagnostic block at the end of the run, eliminating terminal scrolling.

### Test Suite Structure & Coverage Map

The test suite contains **46 spec files** and **473 unit tests** validating key architectural invariants (count from `npm run test:ci`):

| Test Suite File                                                                                          | Scope & Invariants Verified                                                                                                                                                                                                                                         |
| :------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/test-setup.spec.ts`                                                                                 | Verifies CI environment detection via `isCiEnvironment()` and headless `MockIntersectionObserver` DOM mock lifecycle.                                                                                                                                               |
| `src/app/app.spec.ts`                                                                                    | Root component instantiation, document title setting, and splash screen lifecycle.                                                                                                                                                                                  |
| `src/app/app.routes.spec.ts`                                                                             | Nested route configuration and lazy-loading, route-scoped `ThemeService` resolution, root activation, and fragment/history scrolling.                                                                                                                               |
| `src/app/helper/core/favicon.service.spec.ts`                                                            | Dynamic SVG favicon element selection, creation, and reactive URL synchronization.                                                                                                                                                                                  |
| `src/app/helper/core/theme.service.spec.ts`                                                              | Theme resolution hierarchy (localStorage $\to$ media query $\to$ light default), transition classes, and persistence.                                                                                                                                               |
| `src/app/helper/directive/image-zome/image-zoom.directive.spec.ts`                                       | Image downscale threshold detection ($< 1 - \text{tolerance}$), mouse hover triggers, and touch tap interactions.                                                                                                                                                   |
| `src/app/helper/injection-token/prefix/hero-code/hero-code-position.function.spec.ts`                    | Cartesian orbit coordinates in percentage units, dynamic calendar frequency scaling, and parametric circular trajectory calculations.                                                                                                                               |
| `src/app/helper/injection-token/prefix/status/status-favicon-for-status-color.function.spec.ts`          | Availability status colors to encoded asset favicon URLs, including unavailable fallback behavior.                                                                                                                                                                  |
| `src/app/helper/core/logo-contrast.service.spec.ts`                                                      | Shared OpenCV.js logo enhancement, lazy loading, CLAHE processing, WCAG contrast scoring, caching, fallback, and WASM memory cleanup.                                                                                                                               |
| `src/app/resume/experience-timeline/technology-icon/technology-icon.spec.ts`                             | Technology icon component rendering, reactive surface contrast score binding, and fallback image states.                                                                                                                                                            |
| `src/app/resume/experience-timeline/technology-icon/technology-icons.spec.ts`                            | SVG icon mappings and contrast evaluation across light and dark candidate surfaces.                                                                                                                                                                                 |
| `src/app/resume/hero-section/hero-section.spec.ts`                                                       | Dual-rate loop coordination: 1 Hz Bangkok clock ticker, Unix epoch seconds-initialized orbital starter coordinates (`Date.now() / 1000`), continuous 60/120 Hz orbital kinematics ($`t = t_{\text{unixStart}} + t_{\text{elapsed}}`$), and reduced-motion clamping. |
| `src/app/resume/hero-section/hero-intro-slide/hero-intro-slide.spec.ts`                                  | Intro slide title IDs, accessible Core skills chips, decorative icons, and clone-safe labelling.                                                                                                                                                                    |
| `src/app/resume/image-zoom-preview/image-zoom-preview.spec.ts`                                           | Overlay preview component rendering, natural aspect ratio calculations, and keyboard/touch dismissal.                                                                                                                                                               |
| `src/app/resume/image-zoom-preview/service/image-zoom.service.spec.ts`                                   | CDK Overlay creation, `FlexibleConnectedPositionStrategy` configuration, viewport margin clamping, and backdrop cleanup.                                                                                                                                            |
| `src/app/resume/resume-navigation/resume-navigation.spec.ts`                                             | Navigation bar section tracking, theme toggle emission, and accessible PDF download button state indicators.                                                                                                                                                        |
| `src/app/resume/resume-page/dialog/resume-pdf-confirm-dialog/resume-pdf-confirm-dialog.spec.ts`          | Accessible confirmation dialog (`role="alertdialog"`), keyboard focus trapping, and modal dismissal actions.                                                                                                                                                        |
| `src/app/resume/resume-page/service/resume-pdf/resume-pdf.service.spec.ts`                               | HTTP `HEAD` pre-flight verification, chunked `DownloadProgress` byte streaming, and `URL.revokeObjectURL` cleanup.                                                                                                                                                  |
| `src/app/resume/resume-page/resume-page.spec.ts`                                                         | CDK `ScrollDispatcher` scanline collision detection, Euclidean distance sorting, and single-flight PDF download locking.                                                                                                                                            |
| `src/app/helper/core/resume-data.service.spec.ts`                                                        | Nine-resource aggregation, profile/logo normalization, loading and error state, progress, and reload behavior.                                                                                                                                                      |
| `src/app/helper/interceptor/resume-api-retry.interceptor.spec.ts`                                        | Tagged request filtering, transient error classification, retry limits, backoff, and cache-busting parameters.                                                                                                                                                      |
| `src/app/helper/injection-token/asset-url-builder.function.spec.ts`                                      | Configured asset URL construction for files and directories.                                                                                                                                                                                                        |
| `src/app/helper/injection-token/prefix/skill/skill-label-from-file-name.function.spec.ts`                | Filename extension stripping, word splitting, uppercase acronyms, and humanized skill labels.                                                                                                                                                                       |
| `app/helper/injection-token/prefix/unwrap/unwrap-api-response.function.spec.ts`                          | API envelope `data` extraction, falsy payloads, raw-payload fallback, and injected predicate behavior.                                                                                                                                                              |
| `src/app/helper/injection-token/prefix/is/is-api-response.function.spec.ts`                              | Full API envelope detection and rejection of incomplete or invalid payloads.                                                                                                                                                                                        |
| `src/app/helper/injection-token/prefix/project-logo/project-logo-file-name-from-source.function.spec.ts` | Root-relative and trusted-origin project-logo resolution, including rejected URL forms.                                                                                                                                                                             |
| `src/app/resume/experience-timeline/experience-timeline.spec.ts`                                         | Experience record rendering, date/location content, and the technology icon list.                                                                                                                                                                                   |
| `src/app/resume/resume-navigation/online-link-icon/online-link-icon.spec.ts`                             | Original/enhanced logo presentation, jsDelivr CDN boundary, malformed-module rejection, ImageTracer tracing, SVG safety, stale-request guards, accessibility, and fallback behavior.                                                                                |
| `src/app/resume/resume-navigation/online-link-icon/online-link-artwork.service.spec.ts`                  | Generic online-link logo optimization, decode/trace failures, server rendering, and cancellation between asynchronous pipeline stages.                                                                                                                              |
| `src/app/resume/summary-section/summary-section.spec.ts`                                                 | Summary section content rendering and accessible presentation.                                                                                                                                                                                                      |
| `src/app/resume/education-section/education-section.spec.ts`                                             | Education record content, institution artwork, and section rendering.                                                                                                                                                                                               |
| `src/app/video-page/video-page.spec.ts`                                                                  | Responsive player sizing, iframe attributes, autoplay/focus guards, and accessibility checks.                                                                                                                                                                       |
| `src/app/video-page/directive/main-content.directive.spec.ts`                                            | Main landmark focus target and host-element behavior.                                                                                                                                                                                                               |
| `src/app/video-page/directive/player-host.directive.spec.ts`                                             | Player host element access used for sizing and iframe observation.                                                                                                                                                                                                  |

---

## Code Commenting & TSDoc Standards

Comments are used selectively to preserve architectural context, explain mathematical behavior, and document lifecycle or platform constraints where those details are not obvious from the code:

### 1. Architectural Context in JSDoc/TSDoc Block Headers

TSDoc headers describe the purpose, contracts, or lifecycle of components and helpers when those details need context; straightforward declarations keep documentation concise:

```typescript
/**
 * Standalone Angular component rendering a single technology brand icon with dynamic,
 * client-side contrast optimization via OpenCV.js CLAHE processing.
 *
 * Evaluates the brand mark against light and dark card surfaces using WCAG 2.1 relative
 * luminance contrast scoring and determines whether local contrast enhancement is required.
 */
```

### 2. Multi-Stage Pipeline ASCII Diagrams

Structured diagrams can help explain complex asynchronous workflows and image-processing pipelines when prose alone obscures the data flow:

```typescript
/**
 * Image Contrast Processing Pipeline:
 *
 *   [Raw SVG / PNG Icon]
 *            │
 *            ▼ (Offscreen Canvas 2D Rasterization with willReadFrequently: true)
 *   [RGBA Pixel Buffer]
 *            │
 *            ▼ (cv.cvtColor: RGBA -> RGB -> CIE L*a*b*)
 *   [CIE L*a*b* Mat (Split into L*, a*, b* Channels)]
 *            │
 *            ▼ (cv.createCLAHE: Adaptive Histogram Equalization on L* channel)
 *   [Enhanced L* Channel Mat]
 *            │
 *            ▼ (cv.merge & cv.cvtColor: L*a*b* -> RGB -> RGBA)
 *   [Dual Candidate Surface Contrast Evaluation (Light vs Dark)]
 *            │
 *            ▼
 *   [Optimal Surface & CLAHE Canvas Data URL Emitted]
 */
```

### 3. Mathematical & Physics Algorithmic Formulations

Mathematical formulas (including LaTeX notation and formatted equation blocks) are used where algorithm behavior depends on parameter meanings, angular velocities, or boundary limits:

```typescript
/**
 * Computes the 2D Cartesian offset (x, y) for an orbiting badge at normalized time t.
 *
 * Mathematical Model:
 *   θ(t) = ω · t + φ, where φ = 0 rad by default
 *   x(t) = r · cos(θ(t))
 *   y(t) = r · sin(θ(t))
 *
 * @param t - Elapsed timestamp in seconds.
 * @param radius - Orbit radius multiplier (r).
 * @param omega - Angular velocity in radians per second (ω = 2πf).
 * @param phase - Optional initial phase offset in radians (φ); defaults to 0 rad.
 * @returns 2D Cartesian coordinate object { x, y } in percentage units.
 */
```

### 4. `@remarks` Deep-Dive & Architectural Subtlety Blocks

The `@remarks` tag provides additional context for nuanced technical decisions, platform constraints, and browser quirks:

```typescript
/**
 * @remarks
 * Downscale detection compares the image's rendered content box (excluding border and padding)
 * against its natural pixel dimensions. If either dimension is scaled down by more than the
 * configured tolerance (e.g., scale < 1 - DOWNSCALE_TOLERANCE), the zoom preview is enabled.
 */
```

### 5. Deterministic Memory Hygiene & Lifecycle Annotations

Comments describe cleanup protocols, `finally` teardowns, and `DestroyRef` lifecycles where resources such as WebAssembly objects, DOM overlays, Blob URLs, or long-lived event streams are created:

```typescript
/**
 * @remarks
 * WebAssembly Memory Management:
 * OpenCV.js (OpenCvRuntime) creates native C++ heap objects that are NOT garbage collected by JavaScript.
 * All allocated `cv.Mat`, `cv.MatVector`, `cv.Size`, and `cv.CLAHE` instances must be
 * deterministically released using `.delete()` in a `finally` block or via `dispose()`.
 */
```

### 6. Structured Parameter (`@param`) and Return (`@returns`) Documentation

Parameter and return documentation is added when a helper's arguments, units, coordinate system, or result contract are not self-evident.

### 7. Defensive & Privacy Annotations

Inline comments call out privacy constraints, SSR platform guards (`isPlatformBrowser`), and fallback branches when they explain an important boundary or non-obvious choice.

### 8. Rationale Comments for Non-Obvious Control Flow

Comments focus on intent and invariants rather than restating operations. Recent examples explain `VideoPage` focus restoration and iframe observation, `ResumeDataService` identity-preserving logo normalization and aggregate state semantics, trusted-origin logo URL checks, retry backoff and cache-busting, and `OnlineLinkIcon`'s separate original/enhanced image failure paths. The online-link tracing code also documents stale-request guards and the SVG-safety allowlist required before the sanitizer bypass. The test runner documents its Vitest failure-block matcher, timeout exit status, and graceful-then-forced process termination.

---

## Production Build & Static Deployment

`npm run build` creates the static browser application in `dist/resume/browser/`. The résumé remains at `/`, including its fragment navigation, and every unmatched path renders the video fallback without changing the requested URL.

### Client-Side Routes and Deep Links

The Angular router handles unmatched paths after the application has loaded. Configure the production static host to serve `index.html` for direct requests and reloads of application paths so those URLs can reach the client-side router. This repository does not include a host-specific rewrite configuration; add the equivalent rule for the hosting provider you use.

Keep API and static-asset requests routed to their intended handlers when applying the SPA fallback. Verify deployment by requesting a nested unmatched URL directly and confirming that the app shell loads, while API endpoints and existing assets remain unaffected.

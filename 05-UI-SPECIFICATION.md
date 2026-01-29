# UI/UX Specification: Foundry v1.0

## Document Metadata
- **Version:** 1.0
- **Date:** 2026-01-29
- **Author:** Agent 5 (UI/UX Specification)
- **Status:** Complete
- **Framework:** Agent Specification Framework v2.1
- **Constitution:** Inherited from Agent 0
- **Application:** Foundry - Multi-Tenant Data Preparation Platform
- **Target Platform:** Replit with React 18 + Vite + shadcn/ui

---

## Table of Contents

1. [UI Architecture Overview](#1-ui-architecture-overview)
2. [Mandatory Infrastructure Components](#2-mandatory-infrastructure-components)
3. [UI Page Summary](#3-ui-page-summary)
4. [Page Inventory (Authoritative)](#4-page-inventory-authoritative)
5. [Route-Page Parity Verification](#5-route-page-parity-verification)
6. [Page-API Dependency Matrix](#6-page-api-dependency-matrix)
7. [Navigation Components Specification](#7-navigation-components-specification)
8. [Design System Foundation](#8-design-system-foundation)
9. [Component Library Specification](#9-component-library-specification)
10. [Page Specifications](#10-page-specifications)
11. [Form Specifications](#11-form-specifications)
12. [Email Template Specifications](#12-email-template-specifications)
13. [Error States and Edge Cases](#13-error-states-and-edge-cases)
14. [Accessibility Requirements](#14-accessibility-requirements)
15. [Performance Requirements](#15-performance-requirements)
16. [Machine-Readable Routes-Pages Manifest](#16-machine-readable-routes-pages-manifest)
17. [Assumption Register](#17-assumption-register)

---

## 1. UI ARCHITECTURE OVERVIEW

### 1.1 Architecture References

**ADR References:**
- **ADR-001:** React 18.2 + Vite frontend architecture
- **ADR-002:** PostgreSQL database with pg driver
- **ADR-003:** TanStack Query v5 for API state management
- **ADR-004:** Tailwind CSS + shadcn/ui component library
- **ADR-005:** JWT authentication with role-based access control
- **ADR-006:** Response envelope pattern for consistent API responses
- **ADR-012:** ErrorBoundary component for error handling

### 1.2 Technology Stack

**Framework Stack (Constitution-Mandated):**
- **Framework:** React 18.2 (ADR-001)
- **Build Tool:** Vite 5.x (ADR-001)
- **Language:** TypeScript 5.x strict mode (ADR-001)
- **Router:** Wouter 3.x (ADR-001)
- **State Management:** TanStack Query v5 (ADR-003)
- **Styling:** Tailwind CSS 3.x (ADR-004)
- **Component Library:** shadcn/ui (ADR-004)
- **Forms:** React Hook Form 7.x (ADR-004)
- **Icons:** lucide-react (ADR-004)

### 1.3 Folder Structure Policy

**Policy:** FLEXIBLE (Section 2.4.1 compliance)

**Rationale:** Pages can be logically grouped by feature area while maintaining clear organization. All pages must exist but can be organized for maintainability.

**Recommended Structure:**
```
client/src/
├── pages/
│   ├── auth/           # Authentication pages
│   ├── projects/       # Project management pages
│   ├── sources/        # Data source pages
│   ├── processing/     # Processing configuration pages
│   ├── datasets/       # Dataset management pages
│   ├── schemas/        # Custom schema pages
│   ├── settings/       # Settings pages
│   └── DashboardPage.tsx
├── components/
│   ├── ui/            # shadcn/ui components
│   ├── layout/        # Layout components
│   ├── navigation/    # Navigation components
│   └── features/      # Feature-specific components
├── lib/
│   ├── api.ts         # API client
│   ├── auth.ts        # Auth utilities
│   └── utils.ts       # Utility functions
└── types/             # TypeScript types
```

### 1.4 Authentication Context Structure

**User Type Definition (matches API response - ADR-005):**
```typescript
interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'owner' | 'admin' | 'member';  // Top-level field
  organization: {                        // Top-level field
    id: string;
    name: string;
    slug: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  refreshToken: () => Promise<void>;
}
```

**Critical:** `role` and `organization` are TOP-LEVEL fields in the User object to match API response structure. Do not nest them.

---

## 2. MANDATORY INFRASTRUCTURE COMPONENTS

### 2.1 ErrorBoundary Component (CRITICAL - v34)

**[CRITICAL - BLOCKING]** Per ADR-012, ALL React applications MUST implement ErrorBoundary component to prevent application crashes.

**Why ErrorBoundary is Mandatory:**
- **Without ErrorBoundary:** Any component error crashes entire application, showing blank white screen to users, zero error information, no recovery option, complete application failure
- **With ErrorBoundary:** Graceful error handling, user-friendly fallback UI, error logging for debugging, recovery option (refresh), production-ready error handling

**Build Process Enforcement:**
This requirement is BLOCKING in Build Prompt v24 Step 0.7d. The build process will:
1. Create `scripts/verify-error-boundary.sh` verification script
2. Execute verification before Phase 1 implementation begins
3. **STOP THE BUILD** if ErrorBoundary is missing or incomplete
4. Verify ErrorBoundary wraps App component in main.tsx

### 2.2 ErrorBoundary Implementation Checklist (REQUIRED)

**[CRITICAL] Implementation Steps:**

1. **Create Component File:** `client/src/components/ErrorBoundary.tsx` MUST be created FIRST before any page components
2. **Use Class Component:** MUST extend React.Component (functional components cannot catch errors)
3. **Implement getDerivedStateFromError:** Static method that returns new state when error occurs
4. **Implement componentDidCatch:** Lifecycle method for error logging
5. **Create Fallback UI:** User-friendly error message with refresh button
6. **Wrap App Component:** In `client/src/main.tsx`, wrap `<App />` with `<ErrorBoundary>`
7. **Test Error Handling:** Throw test error to verify ErrorBoundary catches it
8. **Verify Implementation:** Run `bash scripts/verify-error-boundary.sh`

### 2.3 ErrorBoundary Template (REQUIRED)

**File:** `client/src/components/ErrorBoundary.tsx`

```typescript
import { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Application error:', error);
    console.error('Error info:', errorInfo);
    // TODO: Send to error tracking service in production
  }

  handleReset = (): void => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <div className="max-w-md w-full space-y-4 text-center">
            <div className="flex justify-center">
              <AlertCircle className="h-16 w-16 text-destructive" />
            </div>
            <h1 className="text-2xl font-bold">Something went wrong</h1>
            <p className="text-muted-foreground">
              We encountered an unexpected error. Please try refreshing the page.
            </p>
            {this.state.error && (
              <div className="text-sm text-left bg-muted p-3 rounded-md overflow-auto max-h-32">
                <code>{this.state.error.message}</code>
              </div>
            )}
            <div className="space-y-2">
              <Button onClick={this.handleReset} className="w-full">
                Return to Dashboard
              </Button>
              <Button
                variant="outline"
                onClick={() => window.location.reload()}
                className="w-full"
              >
                Refresh Page
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

### 2.4 ErrorBoundary Usage Pattern

**Main Entry Point:** `client/src/main.tsx`

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
```

**Alternative Location (if not using main.tsx):** `client/src/App.tsx`

```typescript
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppRoutes } from './routes';

export function App() {
  return (
    <ErrorBoundary>
      <AppRoutes />
    </ErrorBoundary>
  );
}
```

### 2.5 ErrorBoundary Verification Commands

**Manual Verification:**
```bash
# 1. Check ErrorBoundary file exists
test -f client/src/components/ErrorBoundary.tsx && echo "✓ File exists" || echo "✗ File missing"

# 2. Verify class component pattern
grep -q "class ErrorBoundary extends Component" client/src/components/ErrorBoundary.tsx && echo "✓ Class component" || echo "✗ Not class component"

# 3. Verify getDerivedStateFromError method
grep -q "getDerivedStateFromError" client/src/components/ErrorBoundary.tsx && echo "✓ getDerivedStateFromError" || echo "✗ Missing method"

# 4. Verify componentDidCatch method
grep -q "componentDidCatch" client/src/components/ErrorBoundary.tsx && echo "✓ componentDidCatch" || echo "✗ Missing method"

# 5. Verify App is wrapped (check main.tsx OR App.tsx)
if grep -q "<ErrorBoundary>" client/src/main.tsx 2>/dev/null || grep -q "<ErrorBoundary>" client/src/App.tsx 2>/dev/null; then
  echo "✓ App wrapped in ErrorBoundary"
else
  echo "✗ App not wrapped"
fi
```

**Automated Verification (Build Prompt v24 Step 0.7d):**
```bash
# This script is created and executed by Build Prompt v24
bash scripts/verify-error-boundary.sh
# Build STOPS if this script fails
```

### 2.6 Common ErrorBoundary Mistakes (v34)

**[X] WRONG - Functional Component:**
```typescript
// Functional components CANNOT catch errors
export function ErrorBoundary({ children }) {
  const [hasError, setHasError] = useState(false);
  // This won't work!
}
```

**[OK] CORRECT - Class Component:**
```typescript
export class ErrorBoundary extends Component<Props, State> {
  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error(error, errorInfo);
  }
}
```

**[X] WRONG - Not Wrapping App:**
```typescript
// App not wrapped - errors will crash
ReactDOM.createRoot(root).render(<App />);
```

**[OK] CORRECT - Wrapped App:**
```typescript
ReactDOM.createRoot(root).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
```

### 2.7 ErrorBoundary Cross-References

**Framework Integration:**
- **Agent 2 v30 ADR-012:** ErrorBoundary architectural decision
- **Agent 6 v52 Pattern 23:** ErrorBoundary implementation pattern
- **Agent 7 v48:** verify-error-boundary.sh verification script
- **Agent 8 v41 Pattern 51:** ErrorBoundary integration audit
- **Build Prompt v24 Step 0.7d:** Automated verification during build

**Quality Gates:**
- **Phase 0:** Verification script created in `scripts/verify-error-boundary.sh`
- **Phase 1 Step 1:** ErrorBoundary component created FIRST
- **Phase 1 Step 7:** App wrapped in ErrorBoundary
- **Phase 1 End:** Verification script runs and MUST pass

---

## 3. UI PAGE SUMMARY

### 3.1 Total Page Count

**[CRITICAL]** This is the AUTHORITATIVE page count for implementation.

**Total Pages:** 25 pages

**Per-Area Breakdown:**
- **Authentication:** 5 pages (Login, Register, Forgot Password, Reset Password, Email Verification)
- **Dashboard:** 1 page (Main Dashboard)
- **Projects:** 4 pages (List, Detail, Create, Edit)
- **Sources:** 3 pages (List, Add File, Add API)
- **Processing:** 3 pages (Configuration, Status, Logs)
- **Datasets:** 3 pages (List, Detail, Preview)
- **Schemas:** 2 pages (List, Detail)
- **Settings:** 4 pages (Profile, Organization, Team, Security)

### 3.2 Page Count Verification

**Verification Command:**
```bash
# Count must match EXACTLY
EXPECTED=25
ACTUAL=$(find client/src/pages -name "*.tsx" -type f | wc -l)

if [ "$ACTUAL" -ne "$EXPECTED" ]; then
  echo "[X] Page count mismatch!"
  echo "   Expected: $EXPECTED pages (per UI Specification)"
  echo "   Found: $ACTUAL pages in client/src/pages/"
  echo ""
  echo "Missing pages:"
  # List expected pages here if count doesn't match
  exit 1
else
  echo "[✓] Page count verified: $ACTUAL pages"
  exit 0
fi
```

### 3.3 Per-Area File Existence Checks

**Authentication Pages:**
```bash
test -f client/src/pages/auth/LoginPage.tsx && echo "✓ LoginPage" || echo "✗ Missing LoginPage"
test -f client/src/pages/auth/RegisterPage.tsx && echo "✓ RegisterPage" || echo "✗ Missing RegisterPage"
test -f client/src/pages/auth/ForgotPasswordPage.tsx && echo "✓ ForgotPasswordPage" || echo "✗ Missing ForgotPasswordPage"
test -f client/src/pages/auth/ResetPasswordPage.tsx && echo "✓ ResetPasswordPage" || echo "✗ Missing ResetPasswordPage"
test -f client/src/pages/auth/EmailVerificationPage.tsx && echo "✓ EmailVerificationPage" || echo "✗ Missing EmailVerificationPage"
```

**Dashboard:**
```bash
test -f client/src/pages/DashboardPage.tsx && echo "✓ DashboardPage" || echo "✗ Missing DashboardPage"
```

**Projects:**
```bash
test -f client/src/pages/projects/ProjectsListPage.tsx && echo "✓ ProjectsListPage" || echo "✗ Missing ProjectsListPage"
test -f client/src/pages/projects/ProjectDetailPage.tsx && echo "✓ ProjectDetailPage" || echo "✗ Missing ProjectDetailPage"
test -f client/src/pages/projects/CreateProjectPage.tsx && echo "✓ CreateProjectPage" || echo "✗ Missing CreateProjectPage"
test -f client/src/pages/projects/EditProjectPage.tsx && echo "✓ EditProjectPage" || echo "✗ Missing EditProjectPage"
```

**Sources:**
```bash
test -f client/src/pages/sources/SourcesListPage.tsx && echo "✓ SourcesListPage" || echo "✗ Missing SourcesListPage"
test -f client/src/pages/sources/AddFileSourcePage.tsx && echo "✓ AddFileSourcePage" || echo "✗ Missing AddFileSourcePage"
test -f client/src/pages/sources/AddAPISourcePage.tsx && echo "✓ AddAPISourcePage" || echo "✗ Missing AddAPISourcePage"
```

**Processing:**
```bash
test -f client/src/pages/processing/ConfigurationPage.tsx && echo "✓ ConfigurationPage" || echo "✗ Missing ConfigurationPage"
test -f client/src/pages/processing/ProcessingStatusPage.tsx && echo "✓ ProcessingStatusPage" || echo "✗ Missing ProcessingStatusPage"
test -f client/src/pages/processing/ProcessingLogsPage.tsx && echo "✓ ProcessingLogsPage" || echo "✗ Missing ProcessingLogsPage"
```

**Datasets:**
```bash
test -f client/src/pages/datasets/DatasetsListPage.tsx && echo "✓ DatasetsListPage" || echo "✗ Missing DatasetsListPage"
test -f client/src/pages/datasets/DatasetDetailPage.tsx && echo "✓ DatasetDetailPage" || echo "✗ Missing DatasetDetailPage"
test -f client/src/pages/datasets/DatasetPreviewPage.tsx && echo "✓ DatasetPreviewPage" || echo "✗ Missing DatasetPreviewPage"
```

**Schemas:**
```bash
test -f client/src/pages/schemas/SchemasListPage.tsx && echo "✓ SchemasListPage" || echo "✗ Missing SchemasListPage"
test -f client/src/pages/schemas/SchemaDetailPage.tsx && echo "✓ SchemaDetailPage" || echo "✗ Missing SchemaDetailPage"
```

**Settings:**
```bash
test -f client/src/pages/settings/SettingsProfilePage.tsx && echo "✓ SettingsProfilePage" || echo "✗ Missing SettingsProfilePage"
test -f client/src/pages/settings/SettingsOrganizationPage.tsx && echo "✓ SettingsOrganizationPage" || echo "✗ Missing SettingsOrganizationPage"
test -f client/src/pages/settings/SettingsTeamPage.tsx && echo "✓ SettingsTeamPage" || echo "✗ Missing SettingsTeamPage"
test -f client/src/pages/settings/SettingsSecurityPage.tsx && echo "✓ SettingsSecurityPage" || echo "✗ Missing SettingsSecurityPage"
```

---

## 4. PAGE INVENTORY (AUTHORITATIVE)

**[CRITICAL]** This table is the SINGLE SOURCE OF TRUTH for pages. Implementation MUST create exactly 25 .tsx files as specified.

| # | Page Name | File Path | Route Path | Auth | Purpose |
|---|-----------|-----------|------------|------|---------|
| 1 | Login | `pages/auth/LoginPage.tsx` | `/login` | Public | User authentication |
| 2 | Register | `pages/auth/RegisterPage.tsx` | `/register` | Public | New user registration |
| 3 | Forgot Password | `pages/auth/ForgotPasswordPage.tsx` | `/forgot-password` | Public | Request password reset |
| 4 | Reset Password | `pages/auth/ResetPasswordPage.tsx` | `/reset-password` | Public | Complete password reset |
| 5 | Email Verification | `pages/auth/EmailVerificationPage.tsx` | `/verify-email` | Public | Confirm email address |
| 6 | Dashboard | `pages/DashboardPage.tsx` | `/` | Protected | Main application dashboard |
| 7 | Projects List | `pages/projects/ProjectsListPage.tsx` | `/projects` | Protected | View all projects |
| 8 | Project Detail | `pages/projects/ProjectDetailPage.tsx` | `/projects/:projectId` | Protected | View single project |
| 9 | Create Project | `pages/projects/CreateProjectPage.tsx` | `/projects/new` | Protected | Create new project |
| 10 | Edit Project | `pages/projects/EditProjectPage.tsx` | `/projects/:projectId/edit` | Protected | Edit project details |
| 11 | Sources List | `pages/sources/SourcesListPage.tsx` | `/projects/:projectId/sources` | Protected | View project sources |
| 12 | Add File Source | `pages/sources/AddFileSourcePage.tsx` | `/projects/:projectId/sources/file` | Protected | Upload file source |
| 13 | Add API Source | `pages/sources/AddAPISourcePage.tsx` | `/projects/:projectId/sources/api` | Protected | Connect API source |
| 14 | Processing Configuration | `pages/processing/ConfigurationPage.tsx` | `/projects/:projectId/configure` | Protected | Configure processing |
| 15 | Processing Status | `pages/processing/ProcessingStatusPage.tsx` | `/projects/:projectId/processing` | Protected | Monitor processing jobs |
| 16 | Processing Logs | `pages/processing/ProcessingLogsPage.tsx` | `/projects/:projectId/logs` | Protected | View processing logs |
| 17 | Datasets List | `pages/datasets/DatasetsListPage.tsx` | `/datasets` | Protected | View all datasets |
| 18 | Dataset Detail | `pages/datasets/DatasetDetailPage.tsx` | `/datasets/:datasetId` | Protected | View dataset details |
| 19 | Dataset Preview | `pages/datasets/DatasetPreviewPage.tsx` | `/datasets/:datasetId/preview` | Protected | Preview dataset records |
| 20 | Schemas List | `pages/schemas/SchemasListPage.tsx` | `/schemas` | Protected | View custom schemas |
| 21 | Schema Detail | `pages/schemas/SchemaDetailPage.tsx` | `/schemas/:schemaId` | Protected | View schema details |
| 22 | Settings Profile | `pages/settings/SettingsProfilePage.tsx` | `/settings/profile` | Protected | User profile settings |
| 23 | Settings Organization | `pages/settings/SettingsOrganizationPage.tsx` | `/settings/organization` | Protected | Organization settings |
| 24 | Settings Team | `pages/settings/SettingsTeamPage.tsx` | `/settings/team` | Protected | Team management |
| 25 | Settings Security | `pages/settings/SettingsSecurityPage.tsx` | `/settings/security` | Protected | Security settings |

**Total Pages: 25** (This is the authoritative count)

---

## 5. ROUTE-PAGE PARITY VERIFICATION

### 5.1 Purpose

Prevent placeholder pages where the same component is used for multiple unrelated routes (e.g., `<Route path="/settings/profile" element={<ProjectsPage />} />`).

### 5.2 Verification Rules

**Rule 1:** Every route MUST have a dedicated page component
**Rule 2:** Page component name MUST match route purpose
**Rule 3:** No page component should be reused for unrelated routes

### 5.3 Route-Component Mapping

**Authentication Routes:**
```typescript
<Route path="/login" element={<LoginPage />} />
<Route path="/register" element={<RegisterPage />} />
<Route path="/forgot-password" element={<ForgotPasswordPage />} />
<Route path="/reset-password" element={<ResetPasswordPage />} />
<Route path="/verify-email" element={<EmailVerificationPage />} />
```

**Protected Routes:**
```typescript
<Route path="/" element={<DashboardPage />} />
<Route path="/projects" element={<ProjectsListPage />} />
<Route path="/projects/new" element={<CreateProjectPage />} />
<Route path="/projects/:projectId" element={<ProjectDetailPage />} />
<Route path="/projects/:projectId/edit" element={<EditProjectPage />} />
<Route path="/projects/:projectId/sources" element={<SourcesListPage />} />
<Route path="/projects/:projectId/sources/file" element={<AddFileSourcePage />} />
<Route path="/projects/:projectId/sources/api" element={<AddAPISourcePage />} />
<Route path="/projects/:projectId/configure" element={<ConfigurationPage />} />
<Route path="/projects/:projectId/processing" element={<ProcessingStatusPage />} />
<Route path="/projects/:projectId/logs" element={<ProcessingLogsPage />} />
<Route path="/datasets" element={<DatasetsListPage />} />
<Route path="/datasets/:datasetId" element={<DatasetDetailPage />} />
<Route path="/datasets/:datasetId/preview" element={<DatasetPreviewPage />} />
<Route path="/schemas" element={<SchemasListPage />} />
<Route path="/schemas/:schemaId" element={<SchemaDetailPage />} />
<Route path="/settings/profile" element={<SettingsProfilePage />} />
<Route path="/settings/organization" element={<SettingsOrganizationPage />} />
<Route path="/settings/team" element={<SettingsTeamPage />} />
<Route path="/settings/security" element={<SettingsSecurityPage />} />
```

### 5.4 Anti-Pattern Detection

**Check for Wrong Component Usage:**
```bash
# Extract all route definitions from App.tsx
grep -o 'path="[^"]*" element={<[^>]*Page' client/src/App.tsx | \
  awk '{print $1, $2}' | \
  sort > routes-components.txt

# Check for duplicate component usage (same component for different routes)
awk '{print $2}' routes-components.txt | sort | uniq -d

# If any duplicates found, these are likely placeholder pages
# Expected: No output (all components unique per route)
```

---

## 6. PAGE-API DEPENDENCY MATRIX

### 6.1 Purpose

Ensure API endpoints exist before implementing pages that consume them. Prevents broken pages.

### 6.2 Matrix Structure

**Format:** `Page → Required API Endpoints`

### 6.3 Authentication Pages

**LoginPage:**
- `POST /api/auth/login`
- Verification: `grep -q "router.post('/login'" server/routes/auth.routes.ts`

**RegisterPage:**
- `POST /api/auth/register`
- Verification: `grep -q "router.post('/register'" server/routes/auth.routes.ts`

**ForgotPasswordPage:**
- `POST /api/auth/password-reset/request`
- Verification: `grep -q "router.post('/password-reset/request'" server/routes/auth.routes.ts`

**ResetPasswordPage:**
- `POST /api/auth/password-reset/reset`
- Verification: `grep -q "router.post('/password-reset/reset'" server/routes/auth.routes.ts`

**EmailVerificationPage:**
- `POST /api/auth/verify-email`
- Verification: `grep -q "router.post('/verify-email'" server/routes/auth.routes.ts`

### 6.4 Dashboard & Projects

**DashboardPage:**
- `GET /api/dashboard/overview`
- `GET /api/dashboard/recent-activity`
- Verification: `grep -q "router.get('/overview'" server/routes/dashboard.routes.ts`

**ProjectsListPage:**
- `GET /api/projects`
- `DELETE /api/projects/:projectId`
- Verification: `grep -q "router.get('/', projectsController.list)" server/routes/projects.routes.ts`

**ProjectDetailPage:**
- `GET /api/projects/:projectId`
- Verification: `grep -q "router.get('/:projectId'" server/routes/projects.routes.ts`

**CreateProjectPage:**
- `POST /api/projects`
- Verification: `grep -q "router.post('/', projectsController.create)" server/routes/projects.routes.ts`

**EditProjectPage:**
- `GET /api/projects/:projectId`
- `PATCH /api/projects/:projectId`
- Verification: `grep -q "router.patch('/:projectId'" server/routes/projects.routes.ts`

### 6.5 Sources

**SourcesListPage:**
- `GET /api/projects/:projectId/sources`
- `DELETE /api/sources/:sourceId`
- Verification: `grep -q "router.get('/', sourcesController.list)" server/routes/sources.routes.ts`

**AddFileSourcePage:**
- `POST /api/sources/file`
- Verification: `grep -q "router.post('/file'" server/routes/sources.routes.ts`

**AddAPISourcePage:**
- `POST /api/sources/api`
- `POST /api/sources/api/test-connection`
- Verification: `grep -q "router.post('/api'" server/routes/sources.routes.ts`

### 6.6 Processing

**ConfigurationPage:**
- `GET /api/configurations/:sourceId`
- `POST /api/configurations`
- `PATCH /api/configurations/:configId`
- Verification: `grep -q "router.post('/', configurationsController.create)" server/routes/configurations.routes.ts`

**ProcessingStatusPage:**
- `GET /api/processing-jobs`
- `GET /api/processing-jobs/:jobId`
- `POST /api/processing-jobs/:jobId/cancel`
- Verification: `grep -q "router.get('/', processingController.list)" server/routes/processing.routes.ts`

**ProcessingLogsPage:**
- `GET /api/processing-jobs/:jobId/logs`
- Verification: `grep -q "router.get('/:jobId/logs'" server/routes/processing.routes.ts`

### 6.7 Datasets

**DatasetsListPage:**
- `GET /api/datasets`
- `DELETE /api/datasets/:datasetId`
- Verification: `grep -q "router.get('/', datasetsController.list)" server/routes/datasets.routes.ts`

**DatasetDetailPage:**
- `GET /api/datasets/:datasetId`
- `GET /api/datasets/:datasetId/download`
- `GET /api/datasets/:datasetId/stats`
- Verification: `grep -q "router.get('/:datasetId'" server/routes/datasets.routes.ts`

**DatasetPreviewPage:**
- `GET /api/datasets/:datasetId/preview`
- Verification: `grep -q "router.get('/:datasetId/preview'" server/routes/datasets.routes.ts`

### 6.8 Schemas

**SchemasListPage:**
- `GET /api/custom-schemas`
- Verification: `grep -q "router.get('/', schemasController.list)" server/routes/schemas.routes.ts`

**SchemaDetailPage:**
- `GET /api/custom-schemas/:schemaId`
- Verification: `grep -q "router.get('/:schemaId'" server/routes/schemas.routes.ts`

### 6.9 Settings

**SettingsProfilePage:**
- `GET /api/auth/me`
- `PATCH /api/users/:userId`
- Verification: `grep -q "router.patch('/:userId'" server/routes/users.routes.ts`

**SettingsOrganizationPage:**
- `GET /api/organizations/:organizationId`
- `PATCH /api/organizations/:organizationId`
- Verification: `grep -q "router.patch('/:organizationId'" server/routes/organizations.routes.ts`

**SettingsTeamPage:**
- `GET /api/organizations/:organizationId/members`
- `POST /api/invitations`
- `DELETE /api/invitations/:invitationId`
- Verification: `grep -q "router.get('/:organizationId/members'" server/routes/organizations.routes.ts`

**SettingsSecurityPage:**
- `POST /api/auth/change-password`
- Verification: `grep -q "router.post('/change-password'" server/routes/auth.routes.ts`

### 6.10 Verification Script

```bash
#!/bin/bash
# verify-page-api-dependencies.sh

MISSING_ENDPOINTS=()

# Check each endpoint exists in route files
check_endpoint() {
  local route_file=$1
  local pattern=$2
  local description=$3
  
  if ! grep -q "$pattern" "$route_file" 2>/dev/null; then
    MISSING_ENDPOINTS+=("$description → $pattern in $route_file")
  fi
}

# Authentication endpoints
check_endpoint "server/routes/auth.routes.ts" "router.post('/login'" "POST /api/auth/login"
check_endpoint "server/routes/auth.routes.ts" "router.post('/register'" "POST /api/auth/register"

# Projects endpoints
check_endpoint "server/routes/projects.routes.ts" "router.get('/', projectsController.list)" "GET /api/projects"
check_endpoint "server/routes/projects.routes.ts" "router.post('/', projectsController.create)" "POST /api/projects"

# Sources endpoints
check_endpoint "server/routes/sources.routes.ts" "router.get('/', sourcesController.list)" "GET /api/sources"
check_endpoint "server/routes/sources.routes.ts" "router.post('/file'" "POST /api/sources/file"

# Datasets endpoints
check_endpoint "server/routes/datasets.routes.ts" "router.get('/', datasetsController.list)" "GET /api/datasets"
check_endpoint "server/routes/datasets.routes.ts" "router.get('/:datasetId/preview'" "GET /api/datasets/:datasetId/preview"

if [ ${#MISSING_ENDPOINTS[@]} -eq 0 ]; then
  echo "✓ All required API endpoints exist"
  exit 0
else
  echo "✗ Missing API endpoints:"
  printf '%s\n' "${MISSING_ENDPOINTS[@]}"
  exit 1
fi
```

---

## 7. NAVIGATION COMPONENTS SPECIFICATION

### 7.1 Feature Group Detection

**Settings Feature Group:** 4 pages (≥3, requires navigation component)
- Settings Profile (`/settings/profile`)
- Settings Organization (`/settings/organization`)
- Settings Team (`/settings/team`)
- Settings Security (`/settings/security`)

**Navigation Component Required:** `SettingsNavigation.tsx`

### 7.2 Settings Navigation Component

**File:** `client/src/components/navigation/SettingsNavigation.tsx`

**Navigation Type:** Horizontal Tabs (settings-style)

**Path-to-Label Mapping:**
| Path | Label | Icon | Order |
|------|-------|------|-------|
| `/settings/profile` | Profile | User | 1 |
| `/settings/organization` | Organization | Building2 | 2 |
| `/settings/team` | Team | Users | 3 |
| `/settings/security` | Security | Shield | 4 |

**Role-Based Visibility:**
- **Profile:** All roles (owner, admin, member)
- **Organization:** Owner, Admin only
- **Team:** Owner, Admin only
- **Security:** All roles (owner, admin, member)

**Template:**
```typescript
import { Link, useLocation } from 'wouter';
import { User, Building2, Users, Shield } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: string[];
}

const navItems: NavItem[] = [
  { path: '/settings/profile', label: 'Profile', icon: User, roles: ['owner', 'admin', 'member'] },
  { path: '/settings/organization', label: 'Organization', icon: Building2, roles: ['owner', 'admin'] },
  { path: '/settings/team', label: 'Team', icon: Users, roles: ['owner', 'admin'] },
  { path: '/settings/security', label: 'Security', icon: Shield, roles: ['owner', 'admin', 'member'] },
];

export function SettingsNavigation() {
  const [location] = useLocation();
  const { user } = useAuth();

  const visibleItems = navItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  return (
    <nav className="border-b border-border mb-6">
      <div className="flex space-x-6">
        {visibleItems.map(item => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <Link
              key={item.path}
              href={item.path}
              className={cn(
                'flex items-center gap-2 px-3 py-3 border-b-2 text-sm font-medium transition-colors',
                isActive
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
```

### 7.3 Page Integration Pattern

**All settings pages MUST import and render SettingsNavigation:**

```typescript
import { SettingsNavigation } from '@/components/navigation/SettingsNavigation';

export function SettingsProfilePage() {
  return (
    <div className="container max-w-5xl py-6">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>
      <SettingsNavigation />
      {/* Page content */}
    </div>
  );
}
```

### 7.4 Navigation Verification

```bash
# Verify navigation component exists
test -f client/src/components/navigation/SettingsNavigation.tsx && \
  echo "✓ SettingsNavigation component exists" || \
  echo "✗ Missing SettingsNavigation component"

# Verify all settings pages import navigation
for page in SettingsProfilePage SettingsOrganizationPage SettingsTeamPage SettingsSecurityPage; do
  if grep -q "import.*SettingsNavigation" "client/src/pages/settings/${page}.tsx" 2>/dev/null; then
    echo "✓ $page imports SettingsNavigation"
  else
    echo "✗ $page missing SettingsNavigation import"
  fi
done

# Verify role-based filtering
grep -q "item.roles.includes(user.role)" client/src/components/navigation/SettingsNavigation.tsx && \
  echo "✓ Role-based visibility implemented" || \
  echo "✗ Missing role-based visibility"
```

---

## 8. DESIGN SYSTEM FOUNDATION

### 8.1 Color System (shadcn/ui CSS Variables)

**File:** `client/src/index.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 221.2 83.2% 53.3%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 217.2 91.2% 59.8%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 224.3 76.3% 48%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

### 8.2 Typography Scale

**Headings:**
```typescript
// Use Tailwind classes
h1: 'text-4xl font-bold'       // 36px, bold
h2: 'text-3xl font-bold'       // 30px, bold
h3: 'text-2xl font-semibold'   // 24px, semibold
h4: 'text-xl font-semibold'    // 20px, semibold
h5: 'text-lg font-medium'      // 18px, medium
h6: 'text-base font-medium'    // 16px, medium
```

**Body Text:**
```typescript
large: 'text-lg'               // 18px
default: 'text-base'           // 16px
small: 'text-sm'               // 14px
tiny: 'text-xs'                // 12px
```

### 8.3 Spacing System

**Use Tailwind's spacing scale:**
```typescript
xs: 'p-2'    // 8px
sm: 'p-3'    // 12px
md: 'p-4'    // 16px
lg: 'p-6'    // 24px
xl: 'p-8'    // 32px
2xl: 'p-12'  // 48px
```

### 8.4 Border Radius

```typescript
sm: 'rounded-sm'     // 2px
default: 'rounded'   // 4px
md: 'rounded-md'     // 6px
lg: 'rounded-lg'     // 8px
xl: 'rounded-xl'     // 12px
full: 'rounded-full' // 9999px
```

### 8.5 Shadows

```typescript
sm: 'shadow-sm'      // Small elevation
default: 'shadow'    // Default elevation
md: 'shadow-md'      // Medium elevation
lg: 'shadow-lg'      // Large elevation
xl: 'shadow-xl'      // Extra large elevation
```

### 8.6 Layout Containers

**Page Container:**
```typescript
className="container max-w-7xl mx-auto px-4 py-6"
```

**Card Container:**
```typescript
<Card className="p-6">
  {/* Content */}
</Card>
```

**Form Container:**
```typescript
<div className="max-w-md mx-auto">
  {/* Form */}
</div>
```

---

## 9. COMPONENT LIBRARY SPECIFICATION

### 9.1 shadcn/ui Components

**Required Components (install via shadcn/ui CLI):**

```bash
npx shadcn-ui@latest add button
npx shadcn-ui@latest add card
npx shadcn-ui@latest add input
npx shadcn-ui@latest add label
npx shadcn-ui@latest add form
npx shadcn-ui@latest add select
npx shadcn-ui@latest add textarea
npx shadcn-ui@latest add checkbox
npx shadcn-ui@latest add radio-group
npx shadcn-ui@latest add switch
npx shadcn-ui@latest add table
npx shadcn-ui@latest add badge
npx shadcn-ui@latest add alert
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add dropdown-menu
npx shadcn-ui@latest add toast
npx shadcn-ui@latest add tabs
npx shadcn-ui@latest add separator
npx shadcn-ui@latest add skeleton
npx shadcn-ui@latest add progress
npx shadcn-ui@latest add avatar
```

### 9.2 Common Component Patterns

**Button Variants:**
```typescript
import { Button } from '@/components/ui/button';

// Primary action
<Button>Save Changes</Button>

// Secondary action
<Button variant="outline">Cancel</Button>

// Destructive action
<Button variant="destructive">Delete</Button>

// Ghost (subtle)
<Button variant="ghost">Learn More</Button>

// Link style
<Button variant="link">View Details</Button>

// Sizes
<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>

// With icon
<Button>
  <Plus className="mr-2 h-4 w-4" />
  Create Project
</Button>
```

**Card Component:**
```typescript
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';

<Card>
  <CardHeader>
    <CardTitle>Project Name</CardTitle>
    <CardDescription>Last updated 2 hours ago</CardDescription>
  </CardHeader>
  <CardContent>
    {/* Content */}
  </CardContent>
  <CardFooter>
    {/* Actions */}
  </CardFooter>
</Card>
```

**Form Component (with React Hook Form):**
```typescript
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface FormValues {
  name: string;
  description: string;
}

export function ProjectForm() {
  const form = useForm<FormValues>();

  const onSubmit = (data: FormValues) => {
    console.log(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Project Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter project name" {...field} />
              </FormControl>
              <FormDescription>
                Choose a descriptive name for your project
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <Button type="submit">Create Project</Button>
      </form>
    </Form>
  );
}
```

**Dialog (Modal) Component:**
```typescript
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

<Dialog>
  <DialogTrigger asChild>
    <Button>Open Dialog</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Confirm Action</DialogTitle>
      <DialogDescription>
        Are you sure you want to delete this project?
      </DialogDescription>
    </DialogHeader>
    {/* Dialog content */}
    <DialogFooter>
      <Button variant="outline">Cancel</Button>
      <Button variant="destructive">Delete</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

**Table Component:**
```typescript
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Status</TableHead>
      <TableHead>Created</TableHead>
      <TableHead className="text-right">Actions</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {projects.map(project => (
      <TableRow key={project.id}>
        <TableCell>{project.name}</TableCell>
        <TableCell>
          <Badge>{project.status}</Badge>
        </TableCell>
        <TableCell>{project.createdAt}</TableCell>
        <TableCell className="text-right">
          <Button variant="ghost" size="sm">Edit</Button>
        </TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
```

### 9.3 Custom Components

**Empty State:**
```typescript
import { FileText, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="rounded-full bg-muted p-3 mb-4">
        <Icon className="h-6 w-6 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-6 max-w-sm">
        {description}
      </p>
      {action && (
        <Button onClick={action.onClick}>
          <Plus className="mr-2 h-4 w-4" />
          {action.label}
        </Button>
      )}
    </div>
  );
}
```

**Loading Skeleton:**
```typescript
import { Skeleton } from '@/components/ui/skeleton';

export function ProjectCardSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  );
}
```

**Status Badge:**
```typescript
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: 'completed' | 'running' | 'failed' | 'queued';
}

const statusConfig = {
  completed: { label: 'Completed', className: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' },
  running: { label: 'Running', className: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' },
  failed: { label: 'Failed', className: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' },
  queued: { label: 'Queued', className: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300' },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <Badge className={cn('font-medium', config.className)}>
      {config.label}
    </Badge>
  );
}
```

---

## 10. PAGE SPECIFICATIONS

### 10.1 Authentication Pages

#### 10.1.1 LoginPage

**Route:** `/login` (Public)
**File:** `client/src/pages/auth/LoginPage.tsx`

**API Dependencies:**
- `POST /api/auth/login`

**Layout:**
- Centered card (max-width: 400px)
- Logo/brand at top
- Email and password fields
- "Remember me" checkbox
- "Forgot password?" link
- Login button
- "Don't have an account? Register" link

**Fields:**
- Email (type: email, required, validation: valid email format)
- Password (type: password, required, min: 8 characters)

**States:**
- Initial: Empty form
- Submitting: Button disabled, loading spinner
- Error: Error message below form
- Success: Redirect to dashboard

**Error Messages:**
- Invalid credentials: "Invalid email or password"
- Network error: "Unable to connect. Please try again."

**Navigation:**
- Forgot Password link → `/forgot-password`
- Register link → `/register`
- After login → `/` (dashboard)

**Template:**
```typescript
import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/lib/auth';

interface LoginFormValues {
  email: string;
  password: string;
  rememberMe: boolean;
}

export function LoginPage() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<LoginFormValues>({
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false
    }
  });

  const onSubmit = async (data: LoginFormValues) => {
    try {
      setError(null);
      await login(data.email, data.password);
      setLocation('/');
    } catch (err) {
      setError('Invalid email or password');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Welcome to Foundry</h1>
          <p className="text-muted-foreground mt-2">Sign in to your account</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <FormField
              control={form.control}
              name="email"
              rules={{ required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email format' } }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="name@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              rules={{ required: 'Password is required', minLength: { value: 8, message: 'Password must be at least 8 characters' } }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex items-center justify-between">
              <FormField
                control={form.control}
                name="rememberMe"
                render={({ field }) => (
                  <FormItem className="flex items-center space-x-2">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="text-sm font-normal">Remember me</FormLabel>
                  </FormItem>
                )}
              />
              <Link href="/forgot-password" className="text-sm text-primary hover:underline">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
        </Form>

        <p className="text-center text-sm text-muted-foreground">
          Don't have an account?{' '}
          <Link href="/register" className="text-primary hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
```

#### 10.1.2 RegisterPage

**Route:** `/register` (Public)
**File:** `client/src/pages/auth/RegisterPage.tsx`

**API Dependencies:**
- `POST /api/auth/register`

**Layout:**
- Centered card (max-width: 500px)
- Logo/brand at top
- First name, last name, email, password, confirm password fields
- Organization name field
- Terms of service checkbox
- Register button
- "Already have an account? Login" link

**Fields:**
- First Name (required, min: 2 characters)
- Last Name (required, min: 2 characters)
- Email (type: email, required, validation: valid email format)
- Password (type: password, required, min: 8 characters, must contain: 1 uppercase, 1 number)
- Confirm Password (must match password)
- Organization Name (required, min: 3 characters)
- Terms of Service (checkbox, required)

**Validation Rules:**
- Password strength indicator (weak/medium/strong)
- Real-time validation on blur
- Confirm password must match

**States:**
- Initial: Empty form
- Submitting: Button disabled, loading spinner
- Error: Error message below form
- Success: Show success message "Check your email to verify your account"

**Error Messages:**
- Email exists: "An account with this email already exists"
- Weak password: "Password must contain at least 8 characters, 1 uppercase letter, and 1 number"
- Password mismatch: "Passwords do not match"

**Navigation:**
- Login link → `/login`
- After registration → Show success message (don't auto-redirect)

#### 10.1.3 ForgotPasswordPage

**Route:** `/forgot-password` (Public)
**File:** `client/src/pages/auth/ForgotPasswordPage.tsx`

**API Dependencies:**
- `POST /api/auth/password-reset/request`

**Layout:**
- Centered card (max-width: 400px)
- Email field
- Send reset link button
- Back to login link

**Fields:**
- Email (type: email, required)

**States:**
- Initial: Email form
- Submitting: Button disabled, loading spinner
- Success: "Check your email for reset instructions"
- Error: Error message

**Navigation:**
- Back to Login link → `/login`

#### 10.1.4 ResetPasswordPage

**Route:** `/reset-password` (Public with token query param)
**File:** `client/src/pages/auth/ResetPasswordPage.tsx`

**API Dependencies:**
- `POST /api/auth/password-reset/reset`

**Query Parameters:**
- `token` (required): Reset token from email link

**Layout:**
- Centered card (max-width: 400px)
- New password field
- Confirm new password field
- Reset password button

**Fields:**
- New Password (type: password, required, min: 8 characters)
- Confirm New Password (must match new password)

**States:**
- Initial: Password form (if valid token)
- Invalid token: Error message "Invalid or expired reset link"
- Submitting: Button disabled, loading spinner
- Success: "Password reset successful. You can now log in."

**Navigation:**
- After success → Redirect to `/login`

#### 10.1.5 EmailVerificationPage

**Route:** `/verify-email` (Public with token query param)
**File:** `client/src/pages/auth/EmailVerificationPage.tsx`

**API Dependencies:**
- `POST /api/auth/verify-email`

**Query Parameters:**
- `token` (required): Verification token from email link

**Layout:**
- Centered card (max-width: 400px)
- Status message (verifying → success/failure)
- Continue to dashboard button (on success)

**States:**
- Verifying: Loading spinner, "Verifying your email..."
- Success: Success icon, "Email verified successfully!"
- Failure: Error icon, "Invalid or expired verification link"

**Navigation:**
- Continue button (success) → `/login`

---

### 10.2 Dashboard Page

#### 10.2.1 DashboardPage

**Route:** `/` (Protected)
**File:** `client/src/pages/DashboardPage.tsx`

**API Dependencies:**
- `GET /api/dashboard/overview`
- `GET /api/dashboard/recent-activity`

**Layout Structure:**
```
[Header: Welcome back, {firstName}]
[Overview Cards Row]
  - Total Projects
  - Datasets Generated
  - Processing Jobs
  - Data Processed (GB)
[Recent Activity Section]
  - Activity feed (last 10 items)
[Quick Actions Section]
  - Create Project button
  - View Datasets button
```

**Overview Cards:**
- **Total Projects:** Count + "View all" link → `/projects`
- **Datasets Generated:** Count + "View all" link → `/datasets`
- **Processing Jobs:** Count with status breakdown + "View status" link → `/projects/:id/processing`
- **Data Processed:** Size in GB

**Recent Activity Feed:**
- Show last 10 activities
- Activity types: Project created, Source added, Processing completed, Dataset generated
- Each item shows: Icon, description, timestamp, link to resource

**Quick Actions:**
- Primary button: "Create New Project" → `/projects/new`
- Secondary button: "View All Datasets" → `/datasets`

**Empty States:**
- No projects: "Get started by creating your first project"
- No recent activity: "Your recent activity will appear here"

**Template Structure:**
```typescript
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Database, FolderKanban, Activity, HardDrive } from 'lucide-react';
import { Link } from 'wouter';
import { useAuth } from '@/lib/auth';

interface DashboardOverview {
  totalProjects: number;
  datasetsGenerated: number;
  processingJobs: {
    total: number;
    running: number;
    completed: number;
    failed: number;
  };
  dataProcessedGB: number;
}

export function DashboardPage() {
  const { user } = useAuth();
  
  const { data: overview, isLoading } = useQuery<DashboardOverview>({
    queryKey: ['dashboard', 'overview'],
    queryFn: () => fetch('/api/dashboard/overview').then(res => res.json())
  });

  const { data: activity } = useQuery({
    queryKey: ['dashboard', 'activity'],
    queryFn: () => fetch('/api/dashboard/recent-activity').then(res => res.json())
  });

  return (
    <div className="container max-w-7xl py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Welcome back, {user?.firstName}</h1>
        <p className="text-muted-foreground mt-1">Here's what's happening with your projects</p>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.totalProjects || 0}</div>
            <Link href="/projects" className="text-xs text-primary hover:underline">
              View all projects
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Datasets Generated</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.datasetsGenerated || 0}</div>
            <Link href="/datasets" className="text-xs text-primary hover:underline">
              View all datasets
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Processing Jobs</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.processingJobs.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              {overview?.processingJobs.running || 0} running
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Data Processed</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.dataProcessedGB || 0} GB</div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-4 mb-8">
        <Link href="/projects/new">
          <Button size="lg">
            <Plus className="mr-2 h-4 w-4" />
            Create New Project
          </Button>
        </Link>
        <Link href="/datasets">
          <Button variant="outline" size="lg">
            View All Datasets
          </Button>
        </Link>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Activity feed implementation */}
        </CardContent>
      </Card>
    </div>
  );
}
```

---

### 10.3 Projects Pages

#### 10.3.1 ProjectsListPage

**Route:** `/projects` (Protected)
**File:** `client/src/pages/projects/ProjectsListPage.tsx`

**API Dependencies:**
- `GET /api/projects`
- `DELETE /api/projects/:projectId`

**Layout:**
- Header with "Create Project" button
- Project cards grid (3 columns on desktop)
- Each card shows: name, description, status, created date, actions menu

**Project Card Structure:**
```
[Card]
  [Header: Project Name]
  [Description (truncated to 2 lines)]
  [Metadata Row]
    - Status badge
    - Created date
    - Source count
  [Actions Row]
    - View button
    - Edit button (dropdown)
    - Delete button (dropdown, confirmation dialog)
```

**States:**
- Loading: Skeleton cards
- Empty: "No projects yet. Create your first project."
- Error: Error message with retry button

**Actions:**
- Create Project button → `/projects/new`
- View project card → `/projects/:projectId`
- Edit from menu → `/projects/:projectId/edit`
- Delete from menu → Confirmation dialog, then DELETE API call

**Filtering/Sorting:**
- Search by name
- Filter by status (active, archived)
- Sort by: Created date (newest/oldest), Name (A-Z)

#### 10.3.2 ProjectDetailPage

**Route:** `/projects/:projectId` (Protected)
**File:** `client/src/pages/projects/ProjectDetailPage.tsx`

**API Dependencies:**
- `GET /api/projects/:projectId`
- `GET /api/projects/:projectId/sources`
- `GET /api/projects/:projectId/processing-jobs`
- `GET /api/projects/:projectId/datasets`

**Layout:**
```
[Header Row]
  - Project name (editable)
  - Status badge
  - Actions dropdown (Edit, Delete)

[Tabs Navigation]
  - Overview
  - Sources
  - Processing
  - Datasets

[Tab Content Area]
```

**Overview Tab:**
- Project description
- Created/updated dates
- Statistics: Total sources, processing runs, datasets generated

**Sources Tab:**
- List of data sources
- "Add Source" button → dropdown menu (File/API)
- Each source card shows: Type icon, name, status, size/record count

**Processing Tab:**
- Latest processing job status
- "Configure Processing" button → `/projects/:projectId/configure`
- "Start Processing" button (if configured)
- Processing history table

**Datasets Tab:**
- List of generated datasets
- Each row: Dataset name, created date, size, download button

**Navigation:**
- Add File Source → `/projects/:projectId/sources/file`
- Add API Source → `/projects/:projectId/sources/api`
- Configure Processing → `/projects/:projectId/configure`
- View Processing Status → `/projects/:projectId/processing`
- Edit Project → `/projects/:projectId/edit`

#### 10.3.3 CreateProjectPage

**Route:** `/projects/new` (Protected)
**File:** `client/src/pages/projects/CreateProjectPage.tsx`

**API Dependencies:**
- `POST /api/projects`

**Layout:**
- Centered form (max-width: 600px)
- Project details form
- Create/Cancel buttons

**Form Fields:**
- Project Name (required, max: 100 characters)
- Description (optional, textarea, max: 500 characters)

**Validation:**
- Name: Required, 2-100 characters
- Description: Optional, max 500 characters

**States:**
- Initial: Empty form
- Submitting: Button disabled, loading spinner
- Success: Redirect to project detail page
- Error: Error message above form

**Navigation:**
- Cancel button → `/projects`
- After create → `/projects/:projectId`

**Template Structure:**
```typescript
import { useForm } from 'react-hook-form';
import { useLocation } from 'wouter';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';

interface ProjectFormValues {
  name: string;
  description: string;
}

export function CreateProjectPage() {
  const [, setLocation] = useLocation();
  const form = useForm<ProjectFormValues>({
    defaultValues: {
      name: '',
      description: ''
    }
  });

  const createProjectMutation = useMutation({
    mutationFn: (data: ProjectFormValues) => 
      fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(res => res.json()),
    onSuccess: (data) => {
      setLocation(`/projects/${data.data.id}`);
    }
  });

  const onSubmit = (data: ProjectFormValues) => {
    createProjectMutation.mutate(data);
  };

  return (
    <div className="container max-w-2xl py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Create New Project</h1>
        <p className="text-muted-foreground mt-1">
          Set up a new data preparation project
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="name"
            rules={{ 
              required: 'Project name is required',
              minLength: { value: 2, message: 'Name must be at least 2 characters' },
              maxLength: { value: 100, message: 'Name must be less than 100 characters' }
            }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Project Name</FormLabel>
                <FormControl>
                  <Input placeholder="My Data Project" {...field} />
                </FormControl>
                <FormDescription>
                  Choose a descriptive name for your project
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            rules={{ maxLength: { value: 500, message: 'Description must be less than 500 characters' } }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description (Optional)</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Describe the purpose of this project..."
                    className="resize-none"
                    rows={4}
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Provide context about this project's goals
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex gap-3">
            <Button 
              type="submit" 
              disabled={createProjectMutation.isPending}
            >
              {createProjectMutation.isPending ? 'Creating...' : 'Create Project'}
            </Button>
            <Button 
              type="button" 
              variant="outline"
              onClick={() => setLocation('/projects')}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
```

#### 10.3.4 EditProjectPage

**Route:** `/projects/:projectId/edit` (Protected)
**File:** `client/src/pages/projects/EditProjectPage.tsx`

**API Dependencies:**
- `GET /api/projects/:projectId`
- `PATCH /api/projects/:projectId`

**Layout:**
- Same as CreateProjectPage but pre-filled with existing data
- Additional "Delete Project" button (destructive, with confirmation)

**Form Fields:**
- Project Name (required, pre-filled)
- Description (optional, pre-filled)

**States:**
- Loading: Show skeleton while fetching project
- Loaded: Form with data
- Submitting: Button disabled
- Success: Redirect to project detail
- Error: Error message

**Navigation:**
- Cancel button → `/projects/:projectId`
- After save → `/projects/:projectId`
- After delete → `/projects`

---

### 10.4 Sources Pages

#### 10.4.1 SourcesListPage

**Route:** `/projects/:projectId/sources` (Protected)
**File:** `client/src/pages/sources/SourcesListPage.tsx`

**API Dependencies:**
- `GET /api/projects/:projectId/sources`
- `DELETE /api/sources/:sourceId`

**Layout:**
- Header with "Add Source" dropdown button
- Sources table or card grid
- Each source shows: Type icon, name, status, size/records, upload date, actions

**Add Source Dropdown:**
- "Upload File" → `/projects/:projectId/sources/file`
- "Connect API" → `/projects/:projectId/sources/api`

**Source Card Structure:**
```
[Card]
  [Icon (File or API)]
  [Name]
  [Type badge (CSV, Excel, JSON, Teamwork Desk API)]
  [Metadata]
    - Size/Record count
    - Upload date
    - Status
  [Actions]
    - View details
    - Delete (with confirmation)
```

**States:**
- Loading: Skeleton cards
- Empty: "No data sources yet. Add your first source to get started."
- Error: Error message with retry

**Navigation:**
- Add File → `/projects/:projectId/sources/file`
- Add API → `/projects/:projectId/sources/api`

#### 10.4.2 AddFileSourcePage

**Route:** `/projects/:projectId/sources/file` (Protected)
**File:** `client/src/pages/sources/AddFileSourcePage.tsx`

**API Dependencies:**
- `POST /api/sources/file` (multipart/form-data)

**Layout:**
- File upload dropzone
- Supported formats: CSV, Excel, JSON
- Max file size: 50MB
- File preview after upload
- Upload button

**File Upload Flow:**
1. User drops file or clicks to browse
2. Validate file type and size
3. Show file preview (name, size, type)
4. User confirms upload
5. Upload with progress indicator
6. Success: Redirect to sources list

**File Preview:**
- File name
- File size
- File type icon
- "Change file" button

**Validation:**
- File type: Must be CSV, XLSX, XLS, or JSON
- File size: Max 50MB
- Show error if validation fails

**States:**
- Initial: Empty dropzone
- File selected: Preview with upload button
- Uploading: Progress bar
- Success: Redirect to sources list
- Error: Error message with retry

**Navigation:**
- Cancel button → `/projects/:projectId/sources`
- After upload → `/projects/:projectId/sources`

**Template Structure:**
```typescript
import { useState } from 'react';
import { useParams, useLocation } from 'wouter';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';

export function AddFileSourcePage() {
  const { projectId } = useParams();
  const [, setLocation] = useLocation();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    validateAndSetFile(droppedFile);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      validateAndSetFile(selectedFile);
    }
  };

  const validateAndSetFile = (file: File) => {
    const validTypes = ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/json'];
    const maxSize = 50 * 1024 * 1024; // 50MB

    if (!validTypes.includes(file.type)) {
      setError('Invalid file type. Please upload CSV, Excel, or JSON files.');
      return;
    }

    if (file.size > maxSize) {
      setError('File is too large. Maximum size is 50MB.');
      return;
    }

    setError(null);
    setFile(file);
  };

  const handleUpload = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('projectId', projectId!);

    try {
      setUploading(true);
      // Simulate progress (replace with actual upload progress)
      const interval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const response = await fetch('/api/sources/file', {
        method: 'POST',
        body: formData
      });

      clearInterval(interval);
      setProgress(100);

      if (!response.ok) throw new Error('Upload failed');

      setTimeout(() => {
        setLocation(`/projects/${projectId}/sources`);
      }, 500);
    } catch (err) {
      setError('Failed to upload file. Please try again.');
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="container max-w-2xl py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Upload Data File</h1>
        <p className="text-muted-foreground mt-1">
          Upload a CSV, Excel, or JSON file to use as a data source
        </p>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!file && (
        <div
          className="border-2 border-dashed border-border rounded-lg p-12 text-center hover:border-primary transition-colors cursor-pointer"
          onDrop={handleFileDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => document.getElementById('file-input')?.click()}
        >
          <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Drop your file here</h3>
          <p className="text-sm text-muted-foreground mb-4">
            or click to browse
          </p>
          <p className="text-xs text-muted-foreground">
            Supports CSV, Excel, JSON • Max 50MB
          </p>
          <input
            id="file-input"
            type="file"
            className="hidden"
            accept=".csv,.xlsx,.xls,.json"
            onChange={handleFileSelect}
          />
        </div>
      )}

      {file && !uploading && (
        <div className="border border-border rounded-lg p-6">
          <div className="flex items-start gap-4">
            <FileText className="h-8 w-8 text-muted-foreground" />
            <div className="flex-1">
              <h3 className="font-semibold">{file.name}</h3>
              <p className="text-sm text-muted-foreground">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setFile(null)}>
              Change
            </Button>
          </div>

          <div className="flex gap-3 mt-6">
            <Button onClick={handleUpload}>
              <Upload className="mr-2 h-4 w-4" />
              Upload File
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setLocation(`/projects/${projectId}/sources`)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {uploading && (
        <div className="space-y-4">
          <div className="text-center">
            <p className="text-sm font-medium mb-2">Uploading {file?.name}...</p>
            <Progress value={progress} className="w-full" />
            <p className="text-xs text-muted-foreground mt-2">{progress}%</p>
          </div>
        </div>
      )}
    </div>
  );
}
```

#### 10.4.3 AddAPISourcePage

**Route:** `/projects/:projectId/sources/api` (Protected)
**File:** `client/src/pages/sources/AddAPISourcePage.tsx`

**API Dependencies:**
- `POST /api/sources/api`
- `POST /api/sources/api/test-connection`

**Layout:**
- API connector selection (initially only Teamwork Desk)
- OAuth flow for Teamwork Desk
- Test connection button
- Save button

**Teamwork Desk Connector Form:**
- Subdomain (required)
- API Key (required, password field)
- "Test Connection" button
- Connection status indicator

**Test Connection Flow:**
1. User enters credentials
2. Clicks "Test Connection"
3. API call to validate credentials
4. Show success/failure message
5. If success, enable "Save" button

**States:**
- Initial: Empty form
- Testing: Button disabled, loading spinner
- Test Success: Green checkmark, "Connection successful"
- Test Failure: Red X, error message
- Saving: Button disabled
- Success: Redirect to sources list
- Error: Error message

**Navigation:**
- Cancel button → `/projects/:projectId/sources`
- After save → `/projects/:projectId/sources`

---

### 10.5 Processing Pages

#### 10.5.1 ConfigurationPage

**Route:** `/projects/:projectId/configure` (Protected)
**File:** `client/src/pages/processing/ConfigurationPage.tsx`

**API Dependencies:**
- `GET /api/projects/:projectId/sources`
- `GET /api/configurations?sourceId=:sourceId`
- `POST /api/configurations`
- `PATCH /api/configurations/:configId`

**Layout:**
```
[Header: Configure Processing]

[Section 1: Select Source]
- Dropdown to select data source
- (Only shown if multiple sources exist)

[Section 2: PII Detection Rules]
- Toggle switches for PII types:
  - Email addresses
  - Phone numbers
  - SSN
  - Credit card numbers
- Masking strategy dropdown (Full mask, Partial mask, Hash)

[Section 3: Schema Normalization]
- Field mapping table
- Source field → Target field mapping
- Role identification (agent/customer)

[Section 4: Quality Filters]
- Checkboxes:
  - Remove empty records
  - Remove duplicate records
  - Minimum field completeness (slider 0-100%)

[Section 5: Output Format]
- Radio buttons:
  - JSONL
  - Q&A Pairs
  - Both

[Actions]
- "Preview Configuration" button (shows sample output)
- "Save Configuration" button
- "Save and Start Processing" button
- "Cancel" button
```

**PII Detection UI:**
```typescript
<div className="space-y-4">
  <h3 className="text-lg font-semibold">PII Detection</h3>
  <div className="space-y-3">
    <div className="flex items-center justify-between">
      <div>
        <Label>Email Addresses</Label>
        <p className="text-sm text-muted-foreground">Detect and mask email addresses</p>
      </div>
      <Switch checked={config.detectEmail} onCheckedChange={(v) => setConfig({...config, detectEmail: v})} />
    </div>
    {/* Repeat for other PII types */}
  </div>
  
  <div>
    <Label>Masking Strategy</Label>
    <Select value={config.maskingStrategy} onValueChange={(v) => setConfig({...config, maskingStrategy: v})}>
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="full">Full Mask (example@email.com → ***@***.***)</SelectItem>
        <SelectItem value="partial">Partial Mask (example@email.com → ex***@email.com)</SelectItem>
        <SelectItem value="hash">Hash (example@email.com → a3f5d...)</SelectItem>
      </SelectContent>
    </Select>
  </div>
</div>
```

**Field Mapping Table:**
```
| Source Field | Target Field | Role |
|--------------|--------------|------|
| from         | message      | Customer |
| body         | message      | -        |
| reply        | message      | Agent    |
```

**States:**
- Loading: Skeleton while fetching sources
- No sources: "Add a data source first"
- Form: Configuration form
- Previewing: Modal with sample data
- Saving: Button disabled
- Success: Redirect to project detail or start processing
- Error: Error message

**Navigation:**
- Cancel → `/projects/:projectId`
- Save → `/projects/:projectId`
- Save and Start Processing → `/projects/:projectId/processing`

#### 10.5.2 ProcessingStatusPage

**Route:** `/projects/:projectId/processing` (Protected)
**File:** `client/src/pages/processing/ProcessingStatusPage.tsx`

**API Dependencies:**
- `GET /api/projects/:projectId/processing-jobs`
- `GET /api/processing-jobs/:jobId`
- `POST /api/processing-jobs/:jobId/cancel`

**Layout:**
```
[Header]
  - Processing Status
  - "Start New Processing" button (if none running)

[Current Job Card] (if job running)
  - Job ID
  - Status badge (Running/Completed/Failed)
  - Progress bar
  - Records processed count
  - Estimated time remaining
  - "Cancel Job" button
  - "View Logs" link

[Processing History Table]
  - Columns: Status, Started, Completed, Records, Duration, Actions
  - Actions: View details, View logs, Download dataset (if completed)
```

**Current Job Status:**
```typescript
<Card>
  <CardHeader>
    <CardTitle className="flex items-center justify-between">
      <span>Current Processing Job</span>
      <StatusBadge status={job.status} />
    </CardTitle>
  </CardHeader>
  <CardContent className="space-y-4">
    <div>
      <div className="flex justify-between text-sm mb-2">
        <span>Progress</span>
        <span>{job.processedRecords} / {job.totalRecords} records</span>
      </div>
      <Progress value={(job.processedRecords / job.totalRecords) * 100} />
    </div>
    
    <div className="flex justify-between text-sm">
      <span>Estimated time remaining</span>
      <span>{job.estimatedTimeRemaining}</span>
    </div>
    
    <div className="flex gap-3">
      <Button variant="outline" onClick={() => setLocation(`/projects/${projectId}/logs`)}>
        View Logs
      </Button>
      <Button variant="destructive" onClick={handleCancel}>
        Cancel Job
      </Button>
    </div>
  </CardContent>
</Card>
```

**History Table Row:**
- Status icon (checkmark/x/loading)
- Job ID (truncated)
- Start time
- Duration
- Records processed
- Actions: View logs, Download dataset

**States:**
- Loading: Skeleton
- No jobs: "No processing jobs yet. Configure and start processing."
- Running job: Show current job card + history
- No running job: Show history only + "Start Processing" button
- Error: Error message

**Auto-refresh:**
- Poll every 5 seconds when job is running
- Stop polling when no running jobs

**Navigation:**
- Start Processing → `/projects/:projectId/configure`
- View Logs → `/projects/:projectId/logs`
- Download Dataset → Trigger download

#### 10.5.3 ProcessingLogsPage

**Route:** `/projects/:projectId/logs` (Protected)
**File:** `client/src/pages/processing/ProcessingLogsPage.tsx`

**API Dependencies:**
- `GET /api/processing-jobs/:jobId/logs`

**Layout:**
```
[Header]
  - Processing Logs
  - Job ID dropdown (select job)
  - Refresh button

[Logs View]
  - Console-style log viewer
  - Each log entry shows: Timestamp, Level, Message
  - Color-coded by level (info/warning/error)
  - Auto-scroll to bottom
  - Search/filter logs
```

**Log Entry Format:**
```
[2026-01-29 10:23:45] INFO: Starting PII detection...
[2026-01-29 10:23:46] INFO: Processing record 1 of 1000
[2026-01-29 10:23:47] WARNING: Empty field detected in record 5
[2026-01-29 10:23:50] ERROR: Failed to process record 10: Invalid format
```

**Log Level Colors:**
- INFO: Default text color
- WARNING: Yellow
- ERROR: Red
- DEBUG: Muted gray

**Features:**
- Auto-scroll toggle
- Search logs (by text)
- Filter by level
- Download logs as .txt file

**States:**
- Loading: Loading spinner
- Loaded: Log entries displayed
- No logs: "No logs available for this job"
- Error: Error message

**Navigation:**
- Back button → `/projects/:projectId/processing`

---

### 10.6 Datasets Pages

#### 10.6.1 DatasetsListPage

**Route:** `/datasets` (Protected)
**File:** `client/src/pages/datasets/DatasetsListPage.tsx`

**API Dependencies:**
- `GET /api/datasets`
- `DELETE /api/datasets/:datasetId`

**Layout:**
```
[Header: Datasets]

[Filters Bar]
  - Search by name
  - Filter by project
  - Filter by format (JSONL/Q&A)
  - Sort by: Created date, Size

[Datasets Table]
  - Columns: Name, Project, Format, Size, Records, Created, Actions
  - Actions: View, Preview, Download, Delete
```

**Dataset Row:**
- Dataset name (clickable → detail page)
- Project name (clickable → project detail)
- Format badge (JSONL/Q&A Pairs)
- Size (MB)
- Record count
- Created date (relative, e.g. "2 hours ago")
- Actions dropdown: View details, Preview, Download, Delete

**States:**
- Loading: Skeleton rows
- Empty: "No datasets yet. Process a project to generate datasets."
- Error: Error message with retry

**Actions:**
- View → `/datasets/:datasetId`
- Preview → `/datasets/:datasetId/preview`
- Download → Trigger file download
- Delete → Confirmation dialog, then DELETE API call

**Pagination:**
- If > 20 datasets, show pagination
- Page size: 20 items

**Navigation:**
- Dataset name click → `/datasets/:datasetId`
- Project name click → `/projects/:projectId`

#### 10.6.2 DatasetDetailPage

**Route:** `/datasets/:datasetId` (Protected)
**File:** `client/src/pages/datasets/DatasetDetailPage.tsx`

**API Dependencies:**
- `GET /api/datasets/:datasetId`
- `GET /api/datasets/:datasetId/stats`
- `GET /api/datasets/:datasetId/download`

**Layout:**
```
[Header]
  - Dataset name
  - Format badge
  - Actions: Download, Delete

[Metadata Card]
  - Project name (link)
  - Format
  - Size
  - Record count
  - Created date
  - Processing job ID (link to logs)

[Statistics Card]
  - PII detected: Count + breakdown by type
  - Quality score
  - Processing duration
  - Deduplication: Records removed

[Lineage Card]
  - Source → Configuration → Processing → Dataset
  - Visual flow diagram

[Actions]
  - "Download Dataset" button (primary)
  - "Preview Records" button
  - "Regenerate" button (secondary)
  - "Delete" button (destructive)
```

**Metadata Display:**
```typescript
<div className="grid gap-4 md:grid-cols-2">
  <Card>
    <CardHeader>
      <CardTitle>Dataset Information</CardTitle>
    </CardHeader>
    <CardContent className="space-y-3">
      <div className="flex justify-between">
        <span className="text-sm text-muted-foreground">Project</span>
        <Link href={`/projects/${dataset.projectId}`} className="text-sm text-primary hover:underline">
          {dataset.projectName}
        </Link>
      </div>
      <div className="flex justify-between">
        <span className="text-sm text-muted-foreground">Format</span>
        <Badge>{dataset.format}</Badge>
      </div>
      <div className="flex justify-between">
        <span className="text-sm text-muted-foreground">Size</span>
        <span className="text-sm font-medium">{dataset.size} MB</span>
      </div>
      <div className="flex justify-between">
        <span className="text-sm text-muted-foreground">Records</span>
        <span className="text-sm font-medium">{dataset.recordCount.toLocaleString()}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-sm text-muted-foreground">Created</span>
        <span className="text-sm font-medium">{new Date(dataset.createdAt).toLocaleString()}</span>
      </div>
    </CardContent>
  </Card>

  <Card>
    <CardHeader>
      <CardTitle>Processing Statistics</CardTitle>
    </CardHeader>
    <CardContent className="space-y-3">
      <div className="flex justify-between">
        <span className="text-sm text-muted-foreground">PII Detected</span>
        <span className="text-sm font-medium">{stats.piiDetected} instances</span>
      </div>
      <div className="flex justify-between">
        <span className="text-sm text-muted-foreground">Quality Score</span>
        <span className="text-sm font-medium">{stats.qualityScore}%</span>
      </div>
      <div className="flex justify-between">
        <span className="text-sm text-muted-foreground">Processing Time</span>
        <span className="text-sm font-medium">{stats.duration}</span>
      </div>
    </CardContent>
  </Card>
</div>
```

**States:**
- Loading: Skeleton
- Loaded: Display dataset details
- Error: Error message

**Actions:**
- Download: Trigger file download (JSONL format)
- Preview: Navigate to preview page
- Regenerate: Confirmation dialog, create new processing job
- Delete: Confirmation dialog, DELETE API call

**Navigation:**
- Preview → `/datasets/:datasetId/preview`
- Project link → `/projects/:projectId`
- Processing job link → `/projects/:projectId/logs`

#### 10.6.3 DatasetPreviewPage

**Route:** `/datasets/:datasetId/preview` (Protected)
**File:** `client/src/pages/datasets/DatasetPreviewPage.tsx`

**API Dependencies:**
- `GET /api/datasets/:datasetId/preview`

**Layout:**
```
[Header]
  - Back to dataset button
  - Dataset name
  - "Download Full Dataset" button

[Preview Info]
  - "Showing first 100 records of {totalCount}"

[Records View]
  - Each record displayed as JSON formatted card
  - Syntax highlighted
  - Expandable/collapsible
```

**Record Display (JSONL format):**
```typescript
<div className="space-y-3">
  {records.map((record, index) => (
    <Card key={index}>
      <CardHeader>
        <CardTitle className="text-sm">Record {index + 1}</CardTitle>
      </CardHeader>
      <CardContent>
        <pre className="text-xs bg-muted p-3 rounded overflow-auto">
          {JSON.stringify(record, null, 2)}
        </pre>
      </CardContent>
    </Card>
  ))}
</div>
```

**Record Display (Q&A format):**
```typescript
<div className="space-y-4">
  {records.map((record, index) => (
    <Card key={index}>
      <CardHeader>
        <CardTitle className="text-sm">Q&A Pair {index + 1}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <div className="text-sm font-medium text-muted-foreground mb-1">Question:</div>
          <p className="text-sm">{record.question}</p>
        </div>
        <Separator />
        <div>
          <div className="text-sm font-medium text-muted-foreground mb-1">Answer:</div>
          <p className="text-sm">{record.answer}</p>
        </div>
      </CardContent>
    </Card>
  ))}
</div>
```

**States:**
- Loading: Skeleton cards
- Loaded: Display preview records
- No records: "Dataset is empty"
- Error: Error message

**Features:**
- Pagination through preview records (if > 100 total)
- Copy record to clipboard button
- Toggle between formatted/raw view

**Navigation:**
- Back button → `/datasets/:datasetId`

---

### 10.7 Schemas Pages

#### 10.7.1 SchemasListPage

**Route:** `/schemas` (Protected)
**File:** `client/src/pages/schemas/SchemasListPage.tsx`

**API Dependencies:**
- `GET /api/custom-schemas`

**Layout:**
```
[Header: Custom Schemas]

[Info Alert]
  - "Custom schemas define the structure of your output data. Currently, Foundry uses a predefined conversational schema. Custom schema creation coming soon."

[Schemas Table]
  - Columns: Name, Type, Fields, Projects Using, Created, Actions
  - Actions: View details
```

**Schema Row:**
- Schema name
- Type (Conversational, Custom)
- Field count
- Projects using this schema count
- Created date
- View button

**Pre-defined Schema:**
- Name: "Conversational"
- Type: "Conversational"
- Fields: 7 (id, timestamp, speaker, role, message, metadata, context)
- Status: "Default"

**States:**
- Loading: Skeleton rows
- Loaded: Display schemas (currently just the pre-defined one)
- Error: Error message

**Navigation:**
- View schema → `/schemas/:schemaId`

#### 10.7.2 SchemaDetailPage

**Route:** `/schemas/:schemaId` (Protected)
**File:** `client/src/pages/schemas/SchemaDetailPage.tsx`

**API Dependencies:**
- `GET /api/custom-schemas/:schemaId`

**Layout:**
```
[Header]
  - Schema name
  - Type badge

[Fields Table]
  - Columns: Field Name, Type, Required, Description
  - Each field shows data type and validation rules

[Usage Information]
  - Projects using this schema
  - Datasets generated with this schema

[Example Output]
  - Sample JSON showing schema structure
```

**Conversational Schema Fields:**
```
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | string | Yes | Unique conversation identifier |
| timestamp | datetime | Yes | When the message was sent |
| speaker | string | Yes | Who sent the message |
| role | enum | Yes | agent or customer |
| message | string | Yes | Message content |
| metadata | object | No | Additional conversation metadata |
| context | string | No | Conversation context |
```

**Example Output:**
```json
{
  "id": "conv-123",
  "timestamp": "2026-01-29T10:30:00Z",
  "speaker": "John Doe",
  "role": "customer",
  "message": "How do I reset my password?",
  "metadata": {
    "channel": "email",
    "tags": ["password", "support"]
  },
  "context": "User unable to access account"
}
```

**States:**
- Loading: Skeleton
- Loaded: Display schema details
- Error: Error message

**Navigation:**
- Back button → `/schemas`

---

### 10.8 Settings Pages

#### 10.8.1 SettingsProfilePage

**Route:** `/settings/profile` (Protected)
**File:** `client/src/pages/settings/SettingsProfilePage.tsx`

**API Dependencies:**
- `GET /api/auth/me`
- `PATCH /api/users/:userId`

**Layout:**
```
[Settings Navigation Component]

[Profile Section]
  - First Name (editable)
  - Last Name (editable)
  - Email (read-only, shows "verified" badge)
  - "Save Changes" button

[Danger Zone Section]
  - "Delete Account" button (with confirmation)
```

**Form Fields:**
- First Name (required, 2-50 characters)
- Last Name (required, 2-50 characters)
- Email (read-only, not editable)

**States:**
- Loading: Skeleton
- Loaded: Form with user data
- Submitting: Button disabled
- Success: Success toast "Profile updated successfully"
- Error: Error message

**Navigation:**
- SettingsNavigation handles navigation between settings pages

**Template:**
```typescript
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { SettingsNavigation } from '@/components/navigation/SettingsNavigation';
import { useToast } from '@/components/ui/use-toast';

interface ProfileFormValues {
  firstName: string;
  lastName: string;
}

export function SettingsProfilePage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: user, isLoading } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => fetch('/api/auth/me').then(res => res.json())
  });

  const form = useForm<ProfileFormValues>({
    values: {
      firstName: user?.data.firstName || '',
      lastName: user?.data.lastName || ''
    }
  });

  const updateProfileMutation = useMutation({
    mutationFn: (data: ProfileFormValues) =>
      fetch(`/api/users/${user?.data.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      toast({
        title: 'Success',
        description: 'Profile updated successfully'
      });
    }
  });

  const onSubmit = (data: ProfileFormValues) => {
    updateProfileMutation.mutate(data);
  };

  return (
    <div className="container max-w-5xl py-6">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>
      <SettingsNavigation />

      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold mb-4">Profile Information</h2>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-w-md">
              <FormField
                control={form.control}
                name="firstName"
                rules={{ required: 'First name is required', minLength: { value: 2, message: 'Must be at least 2 characters' } }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="lastName"
                rules={{ required: 'Last name is required', minLength: { value: 2, message: 'Must be at least 2 characters' } }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div>
                <FormLabel>Email</FormLabel>
                <Input value={user?.data.email} disabled />
                <p className="text-xs text-muted-foreground mt-1">
                  Contact support to change your email address
                </p>
              </div>

              <Button type="submit" disabled={updateProfileMutation.isPending}>
                {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </form>
          </Form>
        </div>

        <div className="border-t pt-6">
          <h2 className="text-2xl font-semibold mb-4 text-destructive">Danger Zone</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Permanently delete your account and all associated data. This action cannot be undone.
          </p>
          <Button variant="destructive">Delete Account</Button>
        </div>
      </div>
    </div>
  );
}
```

#### 10.8.2 SettingsOrganizationPage

**Route:** `/settings/organization` (Protected, Admin/Owner only)
**File:** `client/src/pages/settings/SettingsOrganizationPage.tsx`

**API Dependencies:**
- `GET /api/organizations/:organizationId`
- `PATCH /api/organizations/:organizationId`

**Layout:**
```
[Settings Navigation Component]

[Organization Details Section]
  - Organization Name (editable)
  - Slug (read-only, auto-generated)
  - Created date (read-only)
  - "Save Changes" button
```

**Form Fields:**
- Organization Name (required, 3-100 characters)
- Slug (read-only, shown for reference)

**States:**
- Loading: Skeleton
- Loaded: Form with organization data
- Submitting: Button disabled
- Success: Success toast "Organization updated successfully"
- Error: Error message
- Unauthorized: If not admin/owner, show "You don't have permission to edit organization settings"

**Navigation:**
- SettingsNavigation handles navigation

#### 10.8.3 SettingsTeamPage

**Route:** `/settings/team` (Protected, Admin/Owner only)
**File:** `client/src/pages/settings/SettingsTeamPage.tsx`

**API Dependencies:**
- `GET /api/organizations/:organizationId/members`
- `POST /api/invitations`
- `DELETE /api/invitations/:invitationId`
- `DELETE /api/organizations/:organizationId/members/:userId`

**Layout:**
```
[Settings Navigation Component]

[Invite Member Section]
  - Email field
  - Role dropdown (Admin/Member)
  - "Send Invitation" button

[Pending Invitations Table]
  - Columns: Email, Role, Sent, Actions
  - Actions: Resend, Cancel

[Team Members Table]
  - Columns: Name, Email, Role, Joined, Actions
  - Actions: Change role (if owner), Remove (if not self)
```

**Invite Form:**
- Email (required, valid email)
- Role (select: Member or Admin)

**Team Members Table:**
```typescript
<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Email</TableHead>
      <TableHead>Role</TableHead>
      <TableHead>Joined</TableHead>
      <TableHead className="text-right">Actions</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {members.map(member => (
      <TableRow key={member.id}>
        <TableCell className="font-medium">{member.firstName} {member.lastName}</TableCell>
        <TableCell>{member.email}</TableCell>
        <TableCell>
          <Badge>{member.role}</Badge>
        </TableCell>
        <TableCell>{new Date(member.createdAt).toLocaleDateString()}</TableCell>
        <TableCell className="text-right">
          {member.id !== currentUser.id && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleChangeRole(member.id)}>
                  Change Role
                </DropdownMenuItem>
                <DropdownMenuItem 
                  className="text-destructive"
                  onClick={() => handleRemoveMember(member.id)}
                >
                  Remove Member
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
```

**States:**
- Loading: Skeleton
- Loaded: Display members and invitations
- Inviting: Button disabled
- Success: Success toast "Invitation sent"
- Error: Error message
- Unauthorized: If not admin/owner, show read-only view

**Confirmation Dialogs:**
- Remove member: "Are you sure you want to remove [name] from the organization?"
- Cancel invitation: "Cancel invitation to [email]?"

**Navigation:**
- SettingsNavigation handles navigation

#### 10.8.4 SettingsSecurityPage

**Route:** `/settings/security` (Protected)
**File:** `client/src/pages/settings/SettingsSecurityPage.tsx`

**API Dependencies:**
- `POST /api/auth/change-password`

**Layout:**
```
[Settings Navigation Component]

[Change Password Section]
  - Current Password (password field)
  - New Password (password field)
  - Confirm New Password (password field)
  - "Change Password" button

[Session Information Section]
  - Current session info (read-only)
  - Login location
  - Login device
  - Last login time
```

**Form Fields:**
- Current Password (required)
- New Password (required, min 8 chars, 1 uppercase, 1 number)
- Confirm New Password (must match new password)

**Password Validation:**
- Real-time strength indicator (weak/medium/strong)
- Show requirements:
  - At least 8 characters
  - At least 1 uppercase letter
  - At least 1 number
  - Passwords match

**States:**
- Initial: Empty form
- Submitting: Button disabled
- Success: Success toast "Password changed successfully", clear form
- Error: Error message (e.g., "Current password is incorrect")

**Navigation:**
- SettingsNavigation handles navigation

---

## 11. FORM SPECIFICATIONS

### 11.1 Form Validation Patterns

**Email Validation:**
```typescript
rules={{
  required: 'Email is required',
  pattern: {
    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Invalid email format'
  }
}}
```

**Password Validation:**
```typescript
rules={{
  required: 'Password is required',
  minLength: {
    value: 8,
    message: 'Password must be at least 8 characters'
  },
  pattern: {
    value: /^(?=.*[A-Z])(?=.*\d)/,
    message: 'Password must contain at least 1 uppercase letter and 1 number'
  }
}}
```

**Required Text Field:**
```typescript
rules={{
  required: 'This field is required',
  minLength: {
    value: 2,
    message: 'Must be at least 2 characters'
  },
  maxLength: {
    value: 100,
    message: 'Must be less than 100 characters'
  }
}}
```

### 11.2 Form Error Display

**Field-Level Errors:**
- Show error message below field
- Red border on input
- Error icon next to field

**Form-Level Errors:**
- Show alert at top of form
- Use Alert component with destructive variant

**Success Messages:**
- Use toast notifications (shadcn/ui toast)
- Green checkmark icon
- Auto-dismiss after 3 seconds

### 11.3 Form Submission States

**Button States:**
```typescript
<Button type="submit" disabled={form.formState.isSubmitting || mutation.isPending}>
  {form.formState.isSubmitting ? 'Saving...' : 'Save'}
</Button>
```

**Loading Indicators:**
- Disable button during submission
- Change button text to "Saving..." or "Creating..."
- Optional: Add spinner icon

**Success Handling:**
- Show success message
- Clear form OR redirect to appropriate page
- Invalidate relevant queries to refresh data

**Error Handling:**
- Show error message (form-level or field-level)
- Keep form data intact
- Enable retry

---

## 12. EMAIL TEMPLATE SPECIFICATIONS

### 12.1 Email Verification

**Subject:** "Verify your Foundry email address"

**Trigger:** User completes registration form

**From:** `noreply@foundry.app`
**Reply-To:** `support@foundry.app`

**Variables:**
- `{{firstName}}` - User's first name
- `{{verificationLink}}` - Email verification URL with token
- `{{organizationName}}` - Organization name

**HTML Template:**
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Verify Your Email</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background-color: #f8f9fa; padding: 30px; border-radius: 8px;">
    <h1 style="color: #1a1a1a; margin-bottom: 20px;">Welcome to Foundry, {{firstName}}!</h1>
    
    <p>Thanks for joining Foundry. To complete your registration and start preparing AI-ready datasets, please verify your email address.</p>
    
    <div style="margin: 30px 0;">
      <a href="{{verificationLink}}" style="display: inline-block; background-color: #0066ff; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600;">
        Verify Email Address
      </a>
    </div>
    
    <p style="color: #666; font-size: 14px;">If the button doesn't work, copy and paste this link into your browser:</p>
    <p style="color: #0066ff; font-size: 14px; word-break: break-all;">{{verificationLink}}</p>
    
    <p style="color: #666; font-size: 14px; margin-top: 30px;">This link will expire in 24 hours.</p>
    
    <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
    
    <p style="color: #999; font-size: 12px;">
      If you didn't create a Foundry account, you can safely ignore this email.
    </p>
  </div>
</body>
</html>
```

**Plain Text Version:**
```
Welcome to Foundry, {{firstName}}!

Thanks for joining Foundry. To complete your registration and start preparing AI-ready datasets, please verify your email address.

Verify your email by clicking this link:
{{verificationLink}}

This link will expire in 24 hours.

If you didn't create a Foundry account, you can safely ignore this email.

---
Foundry - AI-Ready Data Preparation
support@foundry.app
```

### 12.2 Password Reset

**Subject:** "Reset your Foundry password"

**Trigger:** User submits forgot password form

**From:** `noreply@foundry.app`
**Reply-To:** `support@foundry.app`

**Variables:**
- `{{firstName}}` - User's first name
- `{{resetLink}}` - Password reset URL with token

**HTML Template:**
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Reset Your Password</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background-color: #f8f9fa; padding: 30px; border-radius: 8px;">
    <h1 style="color: #1a1a1a; margin-bottom: 20px;">Reset Your Password</h1>
    
    <p>Hi {{firstName}},</p>
    
    <p>We received a request to reset your Foundry password. Click the button below to create a new password:</p>
    
    <div style="margin: 30px 0;">
      <a href="{{resetLink}}" style="display: inline-block; background-color: #0066ff; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600;">
        Reset Password
      </a>
    </div>
    
    <p style="color: #666; font-size: 14px;">If the button doesn't work, copy and paste this link into your browser:</p>
    <p style="color: #0066ff; font-size: 14px; word-break: break-all;">{{resetLink}}</p>
    
    <p style="color: #666; font-size: 14px; margin-top: 30px;">This link will expire in 1 hour.</p>
    
    <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
    
    <p style="color: #999; font-size: 12px;">
      If you didn't request a password reset, please ignore this email. Your password will remain unchanged.
    </p>
  </div>
</body>
</html>
```

**Plain Text Version:**
```
Reset Your Password

Hi {{firstName}},

We received a request to reset your Foundry password. Click the link below to create a new password:

{{resetLink}}

This link will expire in 1 hour.

If you didn't request a password reset, please ignore this email. Your password will remain unchanged.

---
Foundry - AI-Ready Data Preparation
support@foundry.app
```

### 12.3 Organization Invitation

**Subject:** "You've been invited to join {{organizationName}} on Foundry"

**Trigger:** Admin/Owner sends invitation from team settings

**From:** `noreply@foundry.app`
**Reply-To:** `support@foundry.app`

**Variables:**
- `{{inviterName}}` - Name of person who sent invitation
- `{{organizationName}}` - Organization name
- `{{role}}` - Role being assigned (Admin/Member)
- `{{acceptLink}}` - Invitation acceptance URL with token

**HTML Template:**
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Organization Invitation</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background-color: #f8f9fa; padding: 30px; border-radius: 8px;">
    <h1 style="color: #1a1a1a; margin-bottom: 20px;">You're Invited!</h1>
    
    <p>{{inviterName}} has invited you to join <strong>{{organizationName}}</strong> on Foundry as a <strong>{{role}}</strong>.</p>
    
    <p>Foundry is a data preparation platform that helps teams create AI-ready datasets from their operational data.</p>
    
    <div style="margin: 30px 0;">
      <a href="{{acceptLink}}" style="display: inline-block; background-color: #0066ff; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600;">
        Accept Invitation
      </a>
    </div>
    
    <p style="color: #666; font-size: 14px;">If the button doesn't work, copy and paste this link into your browser:</p>
    <p style="color: #0066ff; font-size: 14px; word-break: break-all;">{{acceptLink}}</p>
    
    <p style="color: #666; font-size: 14px; margin-top: 30px;">This invitation will expire in 7 days.</p>
    
    <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
    
    <p style="color: #999; font-size: 12px;">
      If you don't want to join this organization, you can safely ignore this email.
    </p>
  </div>
</body>
</html>
```

**Plain Text Version:**
```
You're Invited to Join {{organizationName}}!

{{inviterName}} has invited you to join {{organizationName}} on Foundry as a {{role}}.

Foundry is a data preparation platform that helps teams create AI-ready datasets from their operational data.

Accept the invitation by clicking this link:
{{acceptLink}}

This invitation will expire in 7 days.

If you don't want to join this organization, you can safely ignore this email.

---
Foundry - AI-Ready Data Preparation
support@foundry.app
```

---

## 13. ERROR STATES AND EDGE CASES

### 13.1 Loading States

**Page Loading:**
- Use skeleton components that match page layout
- Show loading for all async data fetches
- Minimum 200ms before showing loading state (avoid flicker)

**Button Loading:**
- Disable button
- Change text to action + "..."
- Optional: Add spinner icon

**Table/List Loading:**
- Show skeleton rows (3-5 rows)
- Match column widths to actual content

### 13.2 Empty States

**No Data:**
- Centered message with icon
- Descriptive text explaining why empty
- Call-to-action button to create first item

**Search No Results:**
- "No results found for '{query}'"
- Suggestion to try different search terms
- Button to clear search

**Filtered No Results:**
- "No items match your filters"
- Button to clear filters

### 13.3 Error States

**Network Error:**
- Alert: "Unable to connect. Please check your internet connection."
- Retry button

**Authentication Error:**
- Redirect to login page
- Show message: "Your session has expired. Please log in again."

**Authorization Error:**
- Show: "You don't have permission to access this resource."
- Button to go back

**Not Found (404):**
- "Page not found"
- "The page you're looking for doesn't exist."
- Button to go to dashboard

**Server Error (500):**
- "Something went wrong"
- "We're having trouble processing your request. Please try again."
- Retry button

### 13.4 Validation Errors

**Form Validation:**
- Show error messages below fields
- Red border on invalid fields
- Prevent submission until valid

**File Upload Errors:**
- Invalid type: "File type not supported. Please upload CSV, Excel, or JSON."
- Too large: "File is too large. Maximum size is 50MB."
- Corrupted: "Unable to read file. Please check the file and try again."

### 13.5 Confirmation Dialogs

**Delete Confirmation:**
```typescript
<Dialog>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Delete {itemType}?</DialogTitle>
      <DialogDescription>
        Are you sure you want to delete "{itemName}"? This action cannot be undone.
      </DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <Button variant="outline" onClick={handleCancel}>Cancel</Button>
      <Button variant="destructive" onClick={handleConfirm}>Delete</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

**Destructive Actions:**
- Always require confirmation
- Clearly state consequences
- Offer cancel option
- Use destructive button variant

---

## 14. ACCESSIBILITY REQUIREMENTS

### 14.1 Keyboard Navigation

**Requirements:**
- All interactive elements must be keyboard accessible
- Tab order must follow visual order
- Focus visible on all focusable elements
- Skip to main content link

**Focus Management:**
- When modal opens, focus moves to modal
- When modal closes, focus returns to trigger element
- Use `aria-label` for icon-only buttons

### 14.2 Screen Reader Support

**ARIA Labels:**
- Add `aria-label` to icon-only buttons
- Use `aria-describedby` for form field descriptions
- Mark required fields with `aria-required="true"`

**Landmarks:**
- Use semantic HTML (`<nav>`, `<main>`, `<aside>`, `<footer>`)
- Add `role` attributes when needed

**Alt Text:**
- All images must have descriptive alt text
- Decorative images use `alt=""`

### 14.3 Color Contrast

**Requirements:**
- Text contrast ratio: 4.5:1 minimum
- Large text (18pt+): 3:1 minimum
- UI components: 3:1 minimum

**Color Usage:**
- Don't rely on color alone to convey information
- Use icons + text for status indicators
- Ensure sufficient contrast in dark mode

### 14.4 Form Accessibility

**Labels:**
- Every form field must have a visible label
- Use `<label>` with `htmlFor` attribute
- Group related fields with `<fieldset>` and `<legend>`

**Error Messages:**
- Associate errors with fields using `aria-describedby`
- Announce errors to screen readers
- Use clear, actionable error text

### 14.5 Mobile Accessibility

**Touch Targets:**
- Minimum 44x44px tap target size
- Adequate spacing between interactive elements

**Zoom:**
- Support browser zoom up to 200%
- No horizontal scrolling at 200% zoom

---

## 15. PERFORMANCE REQUIREMENTS

### 15.1 Page Load Performance

**Targets:**
- First Contentful Paint (FCP): < 1.5s
- Largest Contentful Paint (LCP): < 2.5s
- Time to Interactive (TTI): < 3.5s

**Optimization Techniques:**
- Code splitting by route
- Lazy load components below fold
- Optimize images (WebP format)
- Tree-shake unused code

### 15.2 Bundle Size

**Targets:**
- Initial bundle: < 200KB gzipped
- Route chunks: < 50KB gzipped
- Vendor chunk: < 150KB gzipped

**Monitoring:**
- Use Vite bundle analyzer
- Monitor bundle size in CI/CD

### 15.3 API Request Optimization

**Caching Strategy:**
- Cache with TanStack Query (staleTime/cacheTime)
- Prefetch data for likely next actions
- Invalidate cache on mutations

**Request Batching:**
- Batch related API calls when possible
- Use parallel fetching for independent data

**Pagination:**
- Implement pagination for large lists (>20 items)
- Lazy load additional data as user scrolls

### 15.4 Image Optimization

**Requirements:**
- Use WebP format with JPEG/PNG fallback
- Lazy load images below fold
- Responsive images with srcset

**Sizes:**
- Thumbnails: 200x200px max
- Preview: 800x800px max
- Full size: 2000x2000px max

---

## 16. MACHINE-READABLE ROUTES-PAGES MANIFEST

### 16.1 Purpose

Provide machine-readable JSON manifest for Agent 6 validation before implementation. Eliminates route-page mapping errors.

### 16.2 Manifest Schema

**File:** `routes-pages-manifest.json`

```json
{
  "version": "1.0",
  "folderStructurePolicy": "FLEXIBLE",
  "totalPages": 25,
  "pages": [
    {
      "id": "page-001",
      "name": "LoginPage",
      "filePath": "client/src/pages/auth/LoginPage.tsx",
      "routePath": "/login",
      "authenticated": false,
      "purpose": "User authentication",
      "apiDependencies": [
        "POST /api/auth/login"
      ],
      "dataDependencies": [],
      "componentDependencies": [
        "Button",
        "Input",
        "Form",
        "Alert"
      ]
    },
    {
      "id": "page-002",
      "name": "RegisterPage",
      "filePath": "client/src/pages/auth/RegisterPage.tsx",
      "routePath": "/register",
      "authenticated": false,
      "purpose": "New user registration",
      "apiDependencies": [
        "POST /api/auth/register"
      ],
      "dataDependencies": [],
      "componentDependencies": [
        "Button",
        "Input",
        "Form",
        "Alert",
        "Checkbox"
      ]
    },
    {
      "id": "page-003",
      "name": "ForgotPasswordPage",
      "filePath": "client/src/pages/auth/ForgotPasswordPage.tsx",
      "routePath": "/forgot-password",
      "authenticated": false,
      "purpose": "Request password reset",
      "apiDependencies": [
        "POST /api/auth/password-reset/request"
      ],
      "dataDependencies": [],
      "componentDependencies": [
        "Button",
        "Input",
        "Form"
      ]
    },
    {
      "id": "page-004",
      "name": "ResetPasswordPage",
      "filePath": "client/src/pages/auth/ResetPasswordPage.tsx",
      "routePath": "/reset-password",
      "authenticated": false,
      "purpose": "Complete password reset",
      "apiDependencies": [
        "POST /api/auth/password-reset/reset"
      ],
      "dataDependencies": [],
      "componentDependencies": [
        "Button",
        "Input",
        "Form"
      ]
    },
    {
      "id": "page-005",
      "name": "EmailVerificationPage",
      "filePath": "client/src/pages/auth/EmailVerificationPage.tsx",
      "routePath": "/verify-email",
      "authenticated": false,
      "purpose": "Confirm email address",
      "apiDependencies": [
        "POST /api/auth/verify-email"
      ],
      "dataDependencies": [],
      "componentDependencies": [
        "Button",
        "Alert"
      ]
    },
    {
      "id": "page-006",
      "name": "DashboardPage",
      "filePath": "client/src/pages/DashboardPage.tsx",
      "routePath": "/",
      "authenticated": true,
      "purpose": "Main application dashboard",
      "apiDependencies": [
        "GET /api/dashboard/overview",
        "GET /api/dashboard/recent-activity"
      ],
      "dataDependencies": [
        "User"
      ],
      "componentDependencies": [
        "Card",
        "Button"
      ]
    },
    {
      "id": "page-007",
      "name": "ProjectsListPage",
      "filePath": "client/src/pages/projects/ProjectsListPage.tsx",
      "routePath": "/projects",
      "authenticated": true,
      "purpose": "View all projects",
      "apiDependencies": [
        "GET /api/projects",
        "DELETE /api/projects/:projectId"
      ],
      "dataDependencies": [
        "User"
      ],
      "componentDependencies": [
        "Card",
        "Button",
        "Table",
        "Dialog"
      ]
    },
    {
      "id": "page-008",
      "name": "ProjectDetailPage",
      "filePath": "client/src/pages/projects/ProjectDetailPage.tsx",
      "routePath": "/projects/:projectId",
      "authenticated": true,
      "purpose": "View single project",
      "apiDependencies": [
        "GET /api/projects/:projectId",
        "GET /api/projects/:projectId/sources",
        "GET /api/projects/:projectId/processing-jobs",
        "GET /api/projects/:projectId/datasets"
      ],
      "dataDependencies": [
        "User",
        "Project"
      ],
      "componentDependencies": [
        "Card",
        "Button",
        "Tabs",
        "Table"
      ]
    },
    {
      "id": "page-009",
      "name": "CreateProjectPage",
      "filePath": "client/src/pages/projects/CreateProjectPage.tsx",
      "routePath": "/projects/new",
      "authenticated": true,
      "purpose": "Create new project",
      "apiDependencies": [
        "POST /api/projects"
      ],
      "dataDependencies": [
        "User"
      ],
      "componentDependencies": [
        "Form",
        "Input",
        "Textarea",
        "Button"
      ]
    },
    {
      "id": "page-010",
      "name": "EditProjectPage",
      "filePath": "client/src/pages/projects/EditProjectPage.tsx",
      "routePath": "/projects/:projectId/edit",
      "authenticated": true,
      "purpose": "Edit project details",
      "apiDependencies": [
        "GET /api/projects/:projectId",
        "PATCH /api/projects/:projectId"
      ],
      "dataDependencies": [
        "User",
        "Project"
      ],
      "componentDependencies": [
        "Form",
        "Input",
        "Textarea",
        "Button"
      ]
    },
    {
      "id": "page-011",
      "name": "SourcesListPage",
      "filePath": "client/src/pages/sources/SourcesListPage.tsx",
      "routePath": "/projects/:projectId/sources",
      "authenticated": true,
      "purpose": "View project sources",
      "apiDependencies": [
        "GET /api/projects/:projectId/sources",
        "DELETE /api/sources/:sourceId"
      ],
      "dataDependencies": [
        "User",
        "Project"
      ],
      "componentDependencies": [
        "Card",
        "Button",
        "DropdownMenu",
        "Dialog"
      ]
    },
    {
      "id": "page-012",
      "name": "AddFileSourcePage",
      "filePath": "client/src/pages/sources/AddFileSourcePage.tsx",
      "routePath": "/projects/:projectId/sources/file",
      "authenticated": true,
      "purpose": "Upload file source",
      "apiDependencies": [
        "POST /api/sources/file"
      ],
      "dataDependencies": [
        "User",
        "Project"
      ],
      "componentDependencies": [
        "Button",
        "Alert",
        "Progress"
      ]
    },
    {
      "id": "page-013",
      "name": "AddAPISourcePage",
      "filePath": "client/src/pages/sources/AddAPISourcePage.tsx",
      "routePath": "/projects/:projectId/sources/api",
      "authenticated": true,
      "purpose": "Connect API source",
      "apiDependencies": [
        "POST /api/sources/api",
        "POST /api/sources/api/test-connection"
      ],
      "dataDependencies": [
        "User",
        "Project"
      ],
      "componentDependencies": [
        "Form",
        "Input",
        "Button",
        "Alert"
      ]
    },
    {
      "id": "page-014",
      "name": "ConfigurationPage",
      "filePath": "client/src/pages/processing/ConfigurationPage.tsx",
      "routePath": "/projects/:projectId/configure",
      "authenticated": true,
      "purpose": "Configure processing",
      "apiDependencies": [
        "GET /api/projects/:projectId/sources",
        "GET /api/configurations?sourceId=:sourceId",
        "POST /api/configurations",
        "PATCH /api/configurations/:configId"
      ],
      "dataDependencies": [
        "User",
        "Project"
      ],
      "componentDependencies": [
        "Form",
        "Select",
        "Switch",
        "Table",
        "Button"
      ]
    },
    {
      "id": "page-015",
      "name": "ProcessingStatusPage",
      "filePath": "client/src/pages/processing/ProcessingStatusPage.tsx",
      "routePath": "/projects/:projectId/processing",
      "authenticated": true,
      "purpose": "Monitor processing jobs",
      "apiDependencies": [
        "GET /api/projects/:projectId/processing-jobs",
        "GET /api/processing-jobs/:jobId",
        "POST /api/processing-jobs/:jobId/cancel"
      ],
      "dataDependencies": [
        "User",
        "Project"
      ],
      "componentDependencies": [
        "Card",
        "Progress",
        "Table",
        "Button",
        "Badge"
      ]
    },
    {
      "id": "page-016",
      "name": "ProcessingLogsPage",
      "filePath": "client/src/pages/processing/ProcessingLogsPage.tsx",
      "routePath": "/projects/:projectId/logs",
      "authenticated": true,
      "purpose": "View processing logs",
      "apiDependencies": [
        "GET /api/processing-jobs/:jobId/logs"
      ],
      "dataDependencies": [
        "User",
        "Project"
      ],
      "componentDependencies": [
        "Button",
        "Select"
      ]
    },
    {
      "id": "page-017",
      "name": "DatasetsListPage",
      "filePath": "client/src/pages/datasets/DatasetsListPage.tsx",
      "routePath": "/datasets",
      "authenticated": true,
      "purpose": "View all datasets",
      "apiDependencies": [
        "GET /api/datasets",
        "DELETE /api/datasets/:datasetId"
      ],
      "dataDependencies": [
        "User"
      ],
      "componentDependencies": [
        "Table",
        "Button",
        "Badge",
        "DropdownMenu",
        "Dialog"
      ]
    },
    {
      "id": "page-018",
      "name": "DatasetDetailPage",
      "filePath": "client/src/pages/datasets/DatasetDetailPage.tsx",
      "routePath": "/datasets/:datasetId",
      "authenticated": true,
      "purpose": "View dataset details",
      "apiDependencies": [
        "GET /api/datasets/:datasetId",
        "GET /api/datasets/:datasetId/stats",
        "GET /api/datasets/:datasetId/download"
      ],
      "dataDependencies": [
        "User"
      ],
      "componentDependencies": [
        "Card",
        "Button",
        "Badge"
      ]
    },
    {
      "id": "page-019",
      "name": "DatasetPreviewPage",
      "filePath": "client/src/pages/datasets/DatasetPreviewPage.tsx",
      "routePath": "/datasets/:datasetId/preview",
      "authenticated": true,
      "purpose": "Preview dataset records",
      "apiDependencies": [
        "GET /api/datasets/:datasetId/preview"
      ],
      "dataDependencies": [
        "User"
      ],
      "componentDependencies": [
        "Card",
        "Button",
        "Separator"
      ]
    },
    {
      "id": "page-020",
      "name": "SchemasListPage",
      "filePath": "client/src/pages/schemas/SchemasListPage.tsx",
      "routePath": "/schemas",
      "authenticated": true,
      "purpose": "View custom schemas",
      "apiDependencies": [
        "GET /api/custom-schemas"
      ],
      "dataDependencies": [
        "User"
      ],
      "componentDependencies": [
        "Table",
        "Button",
        "Badge",
        "Alert"
      ]
    },
    {
      "id": "page-021",
      "name": "SchemaDetailPage",
      "filePath": "client/src/pages/schemas/SchemaDetailPage.tsx",
      "routePath": "/schemas/:schemaId",
      "authenticated": true,
      "purpose": "View schema details",
      "apiDependencies": [
        "GET /api/custom-schemas/:schemaId"
      ],
      "dataDependencies": [
        "User"
      ],
      "componentDependencies": [
        "Card",
        "Table",
        "Badge",
        "Button"
      ]
    },
    {
      "id": "page-022",
      "name": "SettingsProfilePage",
      "filePath": "client/src/pages/settings/SettingsProfilePage.tsx",
      "routePath": "/settings/profile",
      "authenticated": true,
      "purpose": "User profile settings",
      "apiDependencies": [
        "GET /api/auth/me",
        "PATCH /api/users/:userId"
      ],
      "dataDependencies": [
        "User"
      ],
      "componentDependencies": [
        "SettingsNavigation",
        "Form",
        "Input",
        "Button"
      ]
    },
    {
      "id": "page-023",
      "name": "SettingsOrganizationPage",
      "filePath": "client/src/pages/settings/SettingsOrganizationPage.tsx",
      "routePath": "/settings/organization",
      "authenticated": true,
      "purpose": "Organization settings",
      "apiDependencies": [
        "GET /api/organizations/:organizationId",
        "PATCH /api/organizations/:organizationId"
      ],
      "dataDependencies": [
        "User"
      ],
      "componentDependencies": [
        "SettingsNavigation",
        "Form",
        "Input",
        "Button"
      ]
    },
    {
      "id": "page-024",
      "name": "SettingsTeamPage",
      "filePath": "client/src/pages/settings/SettingsTeamPage.tsx",
      "routePath": "/settings/team",
      "authenticated": true,
      "purpose": "Team management",
      "apiDependencies": [
        "GET /api/organizations/:organizationId/members",
        "POST /api/invitations",
        "DELETE /api/invitations/:invitationId",
        "DELETE /api/organizations/:organizationId/members/:userId"
      ],
      "dataDependencies": [
        "User"
      ],
      "componentDependencies": [
        "SettingsNavigation",
        "Form",
        "Table",
        "Button",
        "DropdownMenu",
        "Dialog"
      ]
    },
    {
      "id": "page-025",
      "name": "SettingsSecurityPage",
      "filePath": "client/src/pages/settings/SettingsSecurityPage.tsx",
      "routePath": "/settings/security",
      "authenticated": true,
      "purpose": "Security settings",
      "apiDependencies": [
        "POST /api/auth/change-password"
      ],
      "dataDependencies": [
        "User"
      ],
      "componentDependencies": [
        "SettingsNavigation",
        "Form",
        "Input",
        "Button"
      ]
    }
  ]
}
```

### 16.3 Agent 6 Validation Rules

Agent 6 must validate before implementation:
1. **Page Count:** Total pages in manifest = 25
2. **API Endpoints:** All listed endpoints exist in service-contracts.json
3. **Routes Match:** Route paths match exactly (no `/items/:id` vs `/items/:itemId` mismatches)
4. **Component Dependencies:** All referenced components are available in shadcn/ui or custom components
5. **Folder Structure:** If policy is STRICT, file paths must match exactly; if FLEXIBLE, pages can be reorganized

---

## 17. ASSUMPTION REGISTER

**Purpose:** Track assumptions made during UI specification that require validation or may change.

| ID | Assumption | Owner Agent | Downstream Impact | Resolution Deadline | Allowed to Ship |
|----|-----------|-------------|-------------------|--------------------|--------------------|
| AR-UI-001 | shadcn/ui components will be installed via CLI before implementation begins | Agent 6 | Component availability | Before Phase 1 | No |
| AR-UI-002 | TanStack Query v5 handles all API state management (no Redux) | Agent 6 | State management patterns | Before Phase 1 | Yes |
| AR-UI-003 | Wouter router handles all routing (no React Router) | Agent 6 | Navigation patterns | Before Phase 1 | Yes |
| AR-UI-004 | ErrorBoundary component will be created FIRST before any page components | Agent 6 | Error handling | Before Phase 1 | No |
| AR-UI-005 | All API endpoints listed in Page-API Dependency Matrix exist in API Contract | Agent 4 | Page implementation order | Before Phase 1 | No |
| AR-UI-006 | Authentication context provides user data with role and organization at top level | Agent 6 | Auth-dependent pages | Before Phase 1 | No |
| AR-UI-007 | File upload endpoint accepts multipart/form-data with 50MB limit | Agent 4 | File upload page | Before Phase 1 | Yes |
| AR-UI-008 | Processing job status updates are available via polling (no WebSocket) | Agent 4 | ProcessingStatusPage auto-refresh | Before Phase 2 | Yes |
| AR-UI-009 | Settings pages require SettingsNavigation component for consistent UX | Agent 6 | Settings pages navigation | Before Phase 1 | No |
| AR-UI-010 | Email templates will be implemented in HTML + plain text versions | Agent 6 | Email sending functionality | Before Phase 2 | Yes |

---

**End of UI Specification Document**

**Total Pages Specified:** 25 pages (AUTHORITATIVE)

**Verification:** Run all verification commands in sections 3.3, 4, 5.4, and 6.10 before beginning implementation.

**Next Steps for Agent 6:**
1. Verify all API endpoints exist (section 6)
2. Create ErrorBoundary component FIRST (section 2)
3. Install shadcn/ui components (section 9.1)
4. Create SettingsNavigation component (section 7.2)
5. Implement pages in order: Auth → Dashboard → Projects → Sources → Processing → Datasets → Schemas → Settings
6. Run verification scripts to confirm page count and route-page parity
7. Execute `bash scripts/verify-error-boundary.sh` as final validation

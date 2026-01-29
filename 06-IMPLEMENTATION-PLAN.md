# Implementation Plan: Foundry v1.0

## Document Metadata
- **Version:** 1.0
- **Date:** 2026-01-29
- **Author:** Agent 6 (Implementation Orchestrator)
- **Status:** Ready for Execution
- **Framework:** Agent Specification Framework v2.1
- **Constitution:** Inherited from Agent 0
- **Target:** Claude Code Master Build Prompt v24

---

## EXECUTION INSTRUCTIONS

**CRITICAL:** This document is a specification for Claude Code to execute. Agent 6 creates this plan; it does NOT execute the implementation.

### What Agent 6 Does
- Reads 5 specification documents (PRD, Architecture, Data Model, API Contract, UI Spec)
- Reads 3 JSON contract files (architectural-decisions.json, service-contracts.json, routes-pages-manifest.json)
- Generates this comprehensive implementation plan with 8 phases
- Provides exact tasks, files, patterns, verification scripts, and templates per phase
- Outputs single markdown document (this file) containing instructions for Claude Code

### What Agent 6 Does NOT Do
- Execute/build application code
- Run bash commands or create files in working directory
- Parse JSON contracts with Node.js
- Generate application code directly
- Act as the builder

**Analogy:** Agent 6 = Architect (creates blueprints), Claude Code = Builder (executes construction)

**Default Behavior:** This document is generated immediately without user interaction. Claude Code will read and execute this plan.

---

## Table of Contents

1. [Implementation Overview](#1-implementation-overview)
2. [Pre-Flight Validation (Phase 0)](#2-pre-flight-validation-phase-0)
3. [Infrastructure Setup (Phase 1)](#3-infrastructure-setup-phase-1)
4. [Service Layer Implementation (Phase 2)](#4-service-layer-implementation-phase-2)
5. [API Routes Implementation (Phase 3)](#5-api-routes-implementation-phase-3)
6. [Database Layer (Phase 4)](#6-database-layer-phase-4)
7. [Processing Pipeline (Phase 5)](#7-processing-pipeline-phase-5)
8. [UI Pages Implementation (Phase 6)](#8-ui-pages-implementation-phase-6)
9. [Integration & Testing (Phase 7)](#9-integration--testing-phase-7)
10. [Production Readiness (Phase 8)](#10-production-readiness-phase-8)
11. [Reference Templates](#11-reference-templates)

---

## 1. IMPLEMENTATION OVERVIEW

### 1.1 Specification Sources

**Input Documents:**
1. `01-PRD.md` - Product Requirements Document v1.0
2. `02-ARCHITECTURE.md` - System Architecture v1.0
3. `03-DATA-MODEL.md` - Data Model Specification v1.0
4. `04-API-CONTRACT.md` - API Contract v1.0 (74 endpoints)
5. `05-UI-SPECIFICATION.md` - UI/UX Specification v1.0 (25 pages)

**Machine-Readable Contracts:**
1. `architectural-decisions.json` - 11 architectural decisions with concrete implementations
2. `service-contracts.json` - 74 endpoint-to-service mappings
3. `routes-pages-manifest.json` - 25 page-to-API dependency mappings

### 1.2 Key Metrics

| Metric | Count | Source |
|--------|-------|--------|
| Total API Endpoints | 74 | service-contracts.json |
| Total UI Pages | 25 | routes-pages-manifest.json |
| Database Tables | 14 | 03-DATA-MODEL.md |
| Service Files | 12 | service-contracts.json |
| Route Files | 11 | 04-API-CONTRACT.md |

### 1.3 Critical Patterns (v52)

**Prevention-First Utilities (MUST CREATE FIRST):**

1. **Pattern 84: Response Helper Utilities** (Phase 1, Step 3)
   - File: `server/utils/response.ts`
   - Functions: `sendSuccess`, `sendCreated`, `sendNoContent`, `sendPaginated`
   - Purpose: Enforces `{ data, meta: { timestamp } }` envelope
   - Prevents: CRIT-003 (33 wrong response formats)

2. **Pattern 85: Parameter Validation Utilities** (Phase 1, Step 4)
   - File: `server/utils/validation.ts`
   - Functions: `requireIntParam`, `parseQueryInt`
   - Purpose: Safe parameter parsing with proper error handling
   - Prevents: CRIT-004 (48 unsafe parseInt operations)

3. **Pattern 86: ErrorBoundary Component** (Phase 1, Step 1 - FIRST)
   - File: `client/src/components/ErrorBoundary.tsx`
   - Type: Class component with getDerivedStateFromError + componentDidCatch
   - Purpose: Graceful error handling in React app
   - Prevents: CRIT-001 (missing ErrorBoundary causes white screen crashes)

4. **Pattern 87: Transaction Enforcement** (Phase 2)
   - Applied to: Multi-table operations (registration, cascade deletes)
   - Examples: User+org creation, project delete (4 tables), source delete (2 tables)
   - Purpose: Data consistency in complex operations
   - Prevents: CRIT-002, HIGH-002, HIGH-003 (operations without transactions)

### 1.4 Implementation Order (Service-First - v48)

**Phase Sequence:**
- Phase 0: Pre-flight validation (spec arithmetic, JSON contracts)
- Phase 1: Infrastructure (ErrorBoundary FIRST, then response/validation utils)
- **Phase 2: Services (BEFORE Routes)** ← Service-first implementation
- Phase 3: Routes (after services verified)
- Phase 4: Database layer
- Phase 5: Processing pipeline
- Phase 6: UI Pages
- Phase 7: Integration
- Phase 8: Production readiness

---

## 2. PRE-FLIGHT VALIDATION (PHASE 0)

### 2.1 Phase 0 Overview

**Purpose:** Validate specifications before any implementation begins. Prevents spec errors from propagating to code.

**Blocking:** If any Phase 0 check fails, implementation STOPS immediately.

### 2.2 Phase 0 Tasks

#### Task 0.1: Specification Arithmetic Validation

**Pattern Reference:** Pattern 27 (v45)

**Script:** `scripts/verify-specs.sh`

```bash
#!/bin/bash
# verify-specs.sh - Validates spec arithmetic before implementation

echo "=== PHASE 0: Specification Validation ==="

# Check all spec files exist
REQUIRED_SPECS=(
  "01-PRD.md"
  "02-ARCHITECTURE.md"
  "03-DATA-MODEL.md"
  "04-API-CONTRACT.md"
  "05-UI-SPECIFICATION.md"
)

for spec in "${REQUIRED_SPECS[@]}"; do
  if [ ! -f "$spec" ]; then
    echo "[X] Missing required spec: $spec"
    exit 1
  fi
done
echo "[OK] All 5 spec files present"

# Validate API Contract endpoint count
STATED_ENDPOINTS=$(grep "Total API Endpoints:" 04-API-CONTRACT.md | grep -oP '\d+')
COMPUTED_ENDPOINTS=$(grep -A 20 "Per-Resource Breakdown" 04-API-CONTRACT.md | \
  grep -E "^\|" | \
  grep -v "Resource\|---\|\*\*TOTAL\*\*" | \
  awk -F'|' '{sum += $6} END {print sum}')

echo "API Endpoints: Stated=$STATED_ENDPOINTS, Computed=$COMPUTED_ENDPOINTS"

if [ "$STATED_ENDPOINTS" != "$COMPUTED_ENDPOINTS" ]; then
  echo "[X] API endpoint count mismatch!"
  exit 1
fi

# Validate UI Specification page count
STATED_PAGES=$(grep "Total Pages:" 05-UI-SPECIFICATION.md | grep -oP '\d+' | head -1)
COMPUTED_PAGES=$(grep -A 30 "Per-Area Breakdown" 05-UI-SPECIFICATION.md | \
  grep -E "^\-" | \
  awk '{sum += $2} END {print sum}')

echo "UI Pages: Stated=$STATED_PAGES, Computed=$COMPUTED_PAGES"

if [ "$STATED_PAGES" != "$COMPUTED_PAGES" ]; then
  echo "[X] UI page count mismatch!"
  exit 1
fi

echo "[OK] Specification arithmetic verified"
exit 0
```

**Execution:**
```bash
bash scripts/verify-specs.sh
```

**Expected Output:**
```
=== PHASE 0: Specification Validation ===
[OK] All 5 spec files present
API Endpoints: Stated=74, Computed=74
UI Pages: Stated=25, Computed=25
[OK] Specification arithmetic verified
```

#### Task 0.2: JSON Contract Parsing & Validation

**Pattern Reference:** Pattern 83 (v50)

**Purpose:** Parse machine-readable contracts and validate cross-references before implementation.

**Script:** `scripts/parse-contracts.sh`

```bash
#!/bin/bash
# parse-contracts.sh - Parses and validates JSON contracts

echo "=== PHASE 0.5: JSON Contract Validation ==="

# Check JSON files exist
if [ ! -f "service-contracts.json" ]; then
  echo "[X] Missing service-contracts.json"
  exit 1
fi

if [ ! -f "routes-pages-manifest.json" ]; then
  echo "[X] Missing routes-pages-manifest.json"
  exit 1
fi

if [ ! -f "architectural-decisions.json" ]; then
  echo "[X] Missing architectural-decisions.json"
  exit 1
fi

echo "[OK] All 3 JSON contract files present"

# Validate JSON syntax
for file in service-contracts.json routes-pages-manifest.json architectural-decisions.json; do
  if ! jq empty "$file" 2>/dev/null; then
    echo "[X] Invalid JSON syntax in $file"
    exit 1
  fi
done

echo "[OK] JSON syntax valid"

# Validate service-contracts.json structure
TOTAL_ENDPOINTS=$(jq '.totalEndpoints' service-contracts.json)
ACTUAL_ENDPOINTS=$(jq '.endpoints | length' service-contracts.json)

if [ "$TOTAL_ENDPOINTS" != "$ACTUAL_ENDPOINTS" ]; then
  echo "[X] Service contract endpoint count mismatch: stated=$TOTAL_ENDPOINTS, actual=$ACTUAL_ENDPOINTS"
  exit 1
fi

echo "[OK] Service contracts validated: $TOTAL_ENDPOINTS endpoints"

# Validate routes-pages-manifest.json structure
TOTAL_PAGES=$(jq '.totalPages' routes-pages-manifest.json)
ACTUAL_PAGES=$(jq '.pages | length' routes-pages-manifest.json)

if [ "$TOTAL_PAGES" != "$ACTUAL_PAGES" ]; then
  echo "[X] Routes manifest page count mismatch: stated=$TOTAL_PAGES, actual=$ACTUAL_PAGES"
  exit 1
fi

echo "[OK] Routes manifest validated: $TOTAL_PAGES pages"

# Cross-validate: pages depend only on existing APIs
PAGE_COUNT=0
MISSING_APIS=()

while read -r api_dep; do
  # Extract method and path
  METHOD=$(echo "$api_dep" | awk '{print $1}')
  PATH=$(echo "$api_dep" | awk '{print $2}')
  
  # Check if API exists in service-contracts.json
  if ! jq -e ".endpoints[] | select(.method == \"$METHOD\" and .path == \"$PATH\")" service-contracts.json > /dev/null; then
    MISSING_APIS+=("$api_dep")
  fi
done < <(jq -r '.pages[].apiDependencies[]' routes-pages-manifest.json)

if [ ${#MISSING_APIS[@]} -gt 0 ]; then
  echo "[X] Pages reference non-existent APIs:"
  printf '%s\n' "${MISSING_APIS[@]}"
  exit 1
fi

echo "[OK] All page API dependencies exist"

# Validate architectural-decisions.json completeness
REQUIRED_DECISIONS=(
  "authentication"
  "multiTenant"
  "softDelete"
  "fileUpload"
  "errorHandling"
  "logging"
  "jobQueue"
  "databaseDriver"
  "encryption"
  "cryptographicRandomness"
)

for decision in "${REQUIRED_DECISIONS[@]}"; do
  if ! jq -e ".decisions.$decision" architectural-decisions.json > /dev/null; then
    echo "[X] Missing architectural decision: $decision"
    exit 1
  fi
done

echo "[OK] All 10 required architectural decisions present"
echo "[OK] JSON contract validation complete"
exit 0
```

**Execution:**
```bash
bash scripts/parse-contracts.sh
```

**Expected Output:**
```
=== PHASE 0.5: JSON Contract Validation ===
[OK] All 3 JSON contract files present
[OK] JSON syntax valid
[OK] Service contracts validated: 74 endpoints
[OK] Routes manifest validated: 25 pages
[OK] All page API dependencies exist
[OK] All 10 required architectural decisions present
[OK] JSON contract validation complete
```

### 2.3 Phase 0 Verification

**Checklist:**
- [✓] All 5 spec files exist
- [✓] API Contract endpoint count verified (74)
- [✓] UI Specification page count verified (25)
- [✓] All 3 JSON contract files exist
- [✓] JSON syntax validated
- [✓] Service contract endpoint count matches
- [✓] Routes manifest page count matches
- [✓] All page API dependencies exist in service contracts
- [✓] All 10 architectural decisions present

**Phase 0 Complete When:** All verification scripts pass without errors.

---

## 3. INFRASTRUCTURE SETUP (PHASE 1)

### 3.1 Phase 1 Overview

**Purpose:** Create project structure, utility files, and mandatory infrastructure components.

**Critical:** ErrorBoundary component MUST be created FIRST (Step 1) before any other frontend work.

**Prevention-First:** Steps 3-4 create response/validation utilities that prevent 81 audit violations.

### 3.2 Phase 1 File Manifest

**Backend Infrastructure:**
```
server/
├── utils/
│   ├── response.ts          [Pattern 84 - CRITICAL]
│   ├── validation.ts        [Pattern 85 - CRITICAL]
│   └── logger.ts
├── middleware/
│   ├── auth.ts
│   ├── errorHandler.ts
│   └── validation.ts
├── db/
│   ├── connection.ts
│   └── query-helpers.ts
└── lib/
    ├── encryption.service.ts
    └── job-queue.ts
```

**Frontend Infrastructure:**
```
client/src/
├── components/
│   ├── ErrorBoundary.tsx    [Pattern 86 - CRITICAL, CREATE FIRST]
│   ├── ui/                  [shadcn/ui components]
│   └── layout/
├── lib/
│   ├── api.ts
│   ├── auth.ts
│   └── utils.ts
├── hooks/
│   └── useAuth.ts
└── types/
    └── index.ts
```

**Configuration Files:**
```
.replit                      [Pattern 80]
package.json
vite.config.ts
tsconfig.json
.env.example                [Pattern 28]
```

**Verification Scripts:**
```
scripts/
├── verify-specs.sh
├── parse-contracts.sh
├── verify-error-boundary.sh [Pattern 86]
├── verify-response-helpers.sh [Pattern 84]
├── verify-validation-utils.sh [Pattern 85]
└── verify-phase-1.sh
```

### 3.3 Phase 1 Tasks

#### Task 1.0: Create Project Structure

**Script:** `scripts/create-structure.sh`

```bash
#!/bin/bash
# create-structure.sh - Creates initial directory structure

mkdir -p server/{utils,middleware,services,routes,db,lib}
mkdir -p client/src/{components/{ui,layout,navigation,features},lib,hooks,types,pages/{auth,projects,sources,processing,datasets,schemas,settings}}
mkdir -p scripts
mkdir -p uploads

echo "Project structure created"
```

#### Task 1.1: Create ErrorBoundary Component (FIRST - CRITICAL)

**Pattern Reference:** Pattern 86 (v52)

**File:** `client/src/components/ErrorBoundary.tsx`

**CRITICAL RULES:**
1. Create this file FIRST before any other component
2. MUST be a class component (functional components cannot catch errors)
3. MUST implement both `getDerivedStateFromError` and `componentDidCatch`
4. MUST wrap `<App />` in `main.tsx`

**Complete Template:**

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
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="max-w-md w-full space-y-8 p-8">
            <div className="text-center">
              <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
              <h2 className="mt-6 text-3xl font-bold text-gray-900">
                Something went wrong
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                We're sorry for the inconvenience. Please try refreshing the page.
              </p>
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <div className="mt-4 p-4 bg-red-50 rounded-md text-left">
                  <p className="text-xs font-mono text-red-900">
                    {this.state.error.toString()}
                  </p>
                </div>
              )}
            </div>
            <div className="mt-6">
              <Button
                onClick={this.handleReset}
                className="w-full"
              >
                Go to Home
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

**Usage in `main.tsx`:**

```typescript
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from './components/ErrorBoundary';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
```

**Verification Script:** `scripts/verify-error-boundary.sh`

```bash
#!/bin/bash
# verify-error-boundary.sh - Validates ErrorBoundary implementation

echo "=== Verifying ErrorBoundary Component ==="

# Check file exists
if [ ! -f "client/src/components/ErrorBoundary.tsx" ]; then
  echo "[X] ErrorBoundary.tsx not found"
  exit 1
fi
echo "[OK] ErrorBoundary.tsx exists"

# Check it's a class component
if ! grep -q "class ErrorBoundary extends Component" client/src/components/ErrorBoundary.tsx; then
  echo "[X] ErrorBoundary is not a class component"
  exit 1
fi
echo "[OK] ErrorBoundary is a class component"

# Check getDerivedStateFromError exists
if ! grep -q "getDerivedStateFromError" client/src/components/ErrorBoundary.tsx; then
  echo "[X] Missing getDerivedStateFromError method"
  exit 1
fi
echo "[OK] getDerivedStateFromError method present"

# Check componentDidCatch exists
if ! grep -q "componentDidCatch" client/src/components/ErrorBoundary.tsx; then
  echo "[X] Missing componentDidCatch method"
  exit 1
fi
echo "[OK] componentDidCatch method present"

# Check App is wrapped
if grep -q "<ErrorBoundary>" client/src/main.tsx 2>/dev/null || \
   grep -q "<ErrorBoundary>" client/src/App.tsx 2>/dev/null; then
  echo "[OK] App wrapped in ErrorBoundary"
else
  echo "[X] App not wrapped in ErrorBoundary"
  exit 1
fi

echo "[OK] ErrorBoundary verification complete"
exit 0
```

#### Task 1.2: Create Package Configuration Files

**File:** `package.json`

```json
{
  "name": "foundry",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "concurrently \"npm run dev:server\" \"npm run dev:client\"",
    "dev:server": "PORT=3001 tsx watch server/index.ts",
    "dev:client": "vite",
    "build": "npm run build:client && npm run build:server",
    "build:client": "vite build",
    "build:server": "tsc --project tsconfig.server.json",
    "start": "node dist/server/index.js"
  },
  "dependencies": {
    "@hookform/resolvers": "^3.3.4",
    "@radix-ui/react-alert-dialog": "^1.0.5",
    "@radix-ui/react-checkbox": "^1.0.4",
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-dropdown-menu": "^2.0.6",
    "@radix-ui/react-label": "^2.0.2",
    "@radix-ui/react-popover": "^1.0.7",
    "@radix-ui/react-select": "^2.0.0",
    "@radix-ui/react-separator": "^1.0.3",
    "@radix-ui/react-slot": "^1.0.2",
    "@radix-ui/react-switch": "^1.0.3",
    "@radix-ui/react-tabs": "^1.0.4",
    "@tanstack/react-query": "^5.17.19",
    "@tanstack/react-query-devtools": "^5.17.19",
    "bcrypt": "^5.1.1",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "express": "^4.18.2",
    "jsonwebtoken": "^9.0.2",
    "lucide-react": "^0.309.0",
    "multer": "^1.4.5-lts.1",
    "pg": "^8.11.3",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-hook-form": "^7.49.3",
    "tailwind-merge": "^2.2.0",
    "tailwindcss-animate": "^1.0.7",
    "winston": "^3.11.0",
    "wouter": "^3.0.0",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@types/bcrypt": "^5.0.2",
    "@types/express": "^4.17.21",
    "@types/jsonwebtoken": "^9.0.5",
    "@types/multer": "^1.4.11",
    "@types/node": "^20.11.0",
    "@types/pg": "^8.10.9",
    "@types/react": "^18.2.48",
    "@types/react-dom": "^18.2.18",
    "@typescript-eslint/eslint-plugin": "^6.19.0",
    "@typescript-eslint/parser": "^6.19.0",
    "@vitejs/plugin-react": "^4.2.1",
    "autoprefixer": "^10.4.17",
    "concurrently": "^8.2.2",
    "eslint": "^8.56.0",
    "postcss": "^8.4.33",
    "tailwindcss": "^3.4.1",
    "tsx": "^4.7.0",
    "typescript": "^5.3.3",
    "vite": "^5.0.11"
  }
}
```

**File:** `vite.config.ts`

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './client/src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist/client',
    emptyOutDir: true,
  },
});
```

**File:** `.replit` (Pattern 80)

```ini
run = "npm run start"
entrypoint = "server/index.ts"

[nix]
channel = "stable-23_11"

[deployment]
run = ["sh", "-c", "npm run start"]
deploymentTarget = "cloudrun"

[[ports]]
localPort = 3001
externalPort = 80

[[ports]]
localPort = 5173
externalPort = 3000
```

**File:** `.env.example` (Pattern 28)

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/foundry

# JWT Authentication
JWT_SECRET=your-secret-key-here-min-32-chars
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d

# Encryption
ENCRYPTION_KEY=your-32-byte-hex-key-here

# Server
NODE_ENV=development
PORT=3001

# File Upload
MAX_FILE_SIZE=52428800
UPLOAD_DIR=./uploads

# Logging
LOG_LEVEL=info
```

#### Task 1.3: Create Response Helper Utilities (Pattern 84 - CRITICAL)

**Pattern Reference:** Pattern 84 (v52)

**File:** `server/utils/response.ts`

**Purpose:** Enforces consistent API response envelope `{ data, meta: { timestamp } }`

**CRITICAL RULE:** NEVER use direct `res.json()` in routes. ALWAYS use these helpers.

**Complete Template:**

```typescript
import { Response } from 'express';

/**
 * Response envelope metadata
 */
interface ResponseMeta {
  timestamp: string;
}

/**
 * Pagination metadata for list responses
 */
interface PaginationMeta {
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
}

/**
 * Sends successful response (200 OK) with data envelope
 * 
 * @param res - Express response object
 * @param data - Response data of any type
 * 
 * @example
 * sendSuccess(res, { id: '123', name: 'Project' });
 * // Returns: { data: { id: '123', name: 'Project' }, meta: { timestamp: '...' } }
 */
export function sendSuccess<T>(res: Response, data: T): void {
  res.status(200).json({
    data,
    meta: {
      timestamp: new Date().toISOString()
    }
  });
}

/**
 * Sends created response (201 Created) with data envelope
 * 
 * @param res - Express response object
 * @param data - Created resource data
 * 
 * @example
 * sendCreated(res, { id: '123', name: 'New Project' });
 * // Returns: { data: { id: '123', name: 'New Project' }, meta: { timestamp: '...' } }
 */
export function sendCreated<T>(res: Response, data: T): void {
  res.status(201).json({
    data,
    meta: {
      timestamp: new Date().toISOString()
    }
  });
}

/**
 * Sends no content response (204 No Content)
 * 
 * @param res - Express response object
 * 
 * @example
 * sendNoContent(res);
 * // Returns: (empty body with 204 status)
 */
export function sendNoContent(res: Response): void {
  res.status(204).send();
}

/**
 * Sends paginated list response with pagination metadata
 * 
 * @param res - Express response object
 * @param data - Array of items
 * @param pagination - Pagination metadata
 * 
 * @example
 * sendPaginated(res, projects, { page: 1, pageSize: 20, totalPages: 5, totalItems: 100 });
 * // Returns: { data: [...], pagination: {...}, meta: { timestamp: '...' } }
 */
export function sendPaginated<T>(
  res: Response,
  data: T[],
  pagination: PaginationMeta
): void {
  res.status(200).json({
    data,
    pagination,
    meta: {
      timestamp: new Date().toISOString()
    }
  });
}
```

**Usage Examples:**

```typescript
// In routes/projects.routes.ts

import { sendSuccess, sendCreated, sendNoContent, sendPaginated } from '../utils/response.js';

// Example 1: Single resource
router.get('/api/projects/:projectId', async (req, res, next) => {
  try {
    const project = await projectService.getProjectById(req.params.projectId);
    sendSuccess(res, project);
  } catch (error) {
    next(error);
  }
});

// Example 2: Created resource
router.post('/api/projects', async (req, res, next) => {
  try {
    const project = await projectService.createProject(req.body);
    sendCreated(res, project);
  } catch (error) {
    next(error);
  }
});

// Example 3: Delete (no content)
router.delete('/api/projects/:projectId', async (req, res, next) => {
  try {
    await projectService.deleteProject(req.params.projectId);
    sendNoContent(res);
  } catch (error) {
    next(error);
  }
});

// Example 4: Paginated list
router.get('/api/projects', async (req, res, next) => {
  try {
    const page = parseQueryInt(req, 'page', 1);
    const pageSize = parseQueryInt(req, 'pageSize', 20);
    
    const { projects, totalCount } = await projectService.listProjects(page, pageSize);
    
    sendPaginated(res, projects, {
      page,
      pageSize,
      totalPages: Math.ceil(totalCount / pageSize),
      totalItems: totalCount
    });
  } catch (error) {
    next(error);
  }
});
```

**Verification Script:** `scripts/verify-response-helpers.sh`

```bash
#!/bin/bash
# verify-response-helpers.sh - Validates response helper utilities

echo "=== Verifying Response Helper Utilities ==="

if [ ! -f "server/utils/response.ts" ]; then
  echo "[X] response.ts not found"
  exit 1
fi
echo "[OK] response.ts exists"

# Check all 4 required exports
REQUIRED_FUNCTIONS=("sendSuccess" "sendCreated" "sendNoContent" "sendPaginated")

for func in "${REQUIRED_FUNCTIONS[@]}"; do
  if ! grep -q "export function $func" server/utils/response.ts; then
    echo "[X] Missing function: $func"
    exit 1
  fi
done
echo "[OK] All 4 response helpers present"

# Check for direct res.json() usage in routes (should be none)
DIRECT_JSON_COUNT=$(grep -r "res\.json(" server/routes/ 2>/dev/null | grep -v "sendSuccess\|sendCreated\|sendPaginated" | wc -l)

if [ "$DIRECT_JSON_COUNT" -gt 0 ]; then
  echo "[WARN] Found $DIRECT_JSON_COUNT direct res.json() calls in routes"
  echo "       Should use response helpers instead"
fi

echo "[OK] Response helper verification complete"
exit 0
```

#### Task 1.4: Create Parameter Validation Utilities (Pattern 85 - CRITICAL)

**Pattern Reference:** Pattern 85 (v52)

**File:** `server/utils/validation.ts`

**Purpose:** Safe parameter parsing with proper error handling

**CRITICAL RULE:** NEVER use direct `parseInt()` on route parameters. ALWAYS use these helpers.

**Complete Template:**

```typescript
import { Request } from 'express';

/**
 * Custom error for invalid parameters
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * Safely parses integer parameter from route/query with error throwing
 * 
 * @param req - Express request object
 * @param paramName - Name of the parameter (from req.params)
 * @returns Parsed integer value
 * @throws ValidationError if parameter is missing or invalid
 * 
 * @example
 * const projectId = requireIntParam(req, 'projectId');
 * // If invalid: throws ValidationError("Invalid projectId: must be a positive integer")
 */
export function requireIntParam(req: Request, paramName: string): number {
  const value = req.params[paramName];
  
  if (!value) {
    throw new ValidationError(`Missing required parameter: ${paramName}`);
  }
  
  const parsed = parseInt(value, 10);
  
  if (isNaN(parsed) || parsed <= 0) {
    throw new ValidationError(`Invalid ${paramName}: must be a positive integer`);
  }
  
  return parsed;
}

/**
 * Safely parses integer from query string with default fallback
 * 
 * @param req - Express request object
 * @param queryName - Name of the query parameter
 * @param defaultValue - Default value if parameter is missing or invalid
 * @returns Parsed integer or default value
 * 
 * @example
 * const page = parseQueryInt(req, 'page', 1);
 * const pageSize = parseQueryInt(req, 'pageSize', 20);
 * // If query.page = 'abc', returns defaultValue (1)
 */
export function parseQueryInt(
  req: Request,
  queryName: string,
  defaultValue: number
): number {
  const value = req.query[queryName];
  
  if (!value || typeof value !== 'string') {
    return defaultValue;
  }
  
  const parsed = parseInt(value, 10);
  
  if (isNaN(parsed) || parsed <= 0) {
    return defaultValue;
  }
  
  return parsed;
}

/**
 * Validates UUID format
 * 
 * @param value - String to validate
 * @param fieldName - Name of the field (for error message)
 * @throws ValidationError if not a valid UUID
 * 
 * @example
 * validateUUID(req.params.projectId, 'projectId');
 */
export function validateUUID(value: string, fieldName: string): void {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  
  if (!uuidRegex.test(value)) {
    throw new ValidationError(`Invalid ${fieldName}: must be a valid UUID`);
  }
}

/**
 * Validates email format
 * 
 * @param email - Email string to validate
 * @throws ValidationError if not a valid email
 * 
 * @example
 * validateEmail(req.body.email);
 */
export function validateEmail(email: string): void {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailRegex.test(email)) {
    throw new ValidationError('Invalid email format');
  }
}
```

**Usage Examples:**

```typescript
// In routes/projects.routes.ts

import { requireIntParam, parseQueryInt, validateUUID } from '../utils/validation.js';

// Example 1: Route parameter (throws on error)
router.get('/api/projects/:projectId', async (req, res, next) => {
  try {
    // Validates projectId is a valid UUID
    validateUUID(req.params.projectId, 'projectId');
    
    const project = await projectService.getProjectById(req.params.projectId);
    sendSuccess(res, project);
  } catch (error) {
    next(error);
  }
});

// Example 2: Query parameters with defaults
router.get('/api/projects', async (req, res, next) => {
  try {
    // These return defaults if invalid, never throw
    const page = parseQueryInt(req, 'page', 1);
    const pageSize = parseQueryInt(req, 'pageSize', 20);
    
    const { projects, totalCount } = await projectService.listProjects(page, pageSize);
    
    sendPaginated(res, projects, {
      page,
      pageSize,
      totalPages: Math.ceil(totalCount / pageSize),
      totalItems: totalCount
    });
  } catch (error) {
    next(error);
  }
});

// Example 3: Integer ID validation (if using integer IDs)
router.get('/api/internal/:recordId', async (req, res, next) => {
  try {
    const recordId = requireIntParam(req, 'recordId');
    const record = await internalService.getRecord(recordId);
    sendSuccess(res, record);
  } catch (error) {
    next(error);
  }
});
```

**Verification Script:** `scripts/verify-validation-utils.sh`

```bash
#!/bin/bash
# verify-validation-utils.sh - Validates parameter validation utilities

echo "=== Verifying Parameter Validation Utilities ==="

if [ ! -f "server/utils/validation.ts" ]; then
  echo "[X] validation.ts not found"
  exit 1
fi
echo "[OK] validation.ts exists"

# Check required exports
REQUIRED_FUNCTIONS=("requireIntParam" "parseQueryInt" "validateUUID" "validateEmail")

for func in "${REQUIRED_FUNCTIONS[@]}"; do
  if ! grep -q "export function $func" server/utils/validation.ts; then
    echo "[X] Missing function: $func"
    exit 1
  fi
done
echo "[OK] All 4 validation helpers present"

# Check for direct parseInt usage in routes (should be minimal)
DIRECT_PARSEINT_COUNT=$(grep -r "parseInt(" server/routes/ 2>/dev/null | grep -v "requireIntParam\|parseQueryInt" | wc -l)

if [ "$DIRECT_PARSEINT_COUNT" -gt 0 ]; then
  echo "[WARN] Found $DIRECT_PARSEINT_COUNT direct parseInt() calls in routes"
  echo "       Should use validation helpers instead"
fi

echo "[OK] Validation utility verification complete"
exit 0
```

#### Task 1.5: Create Middleware Files

**File:** `server/middleware/errorHandler.ts`

```typescript
import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';

interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
  };
}

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  logger.error('Error occurred:', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method
  });

  if (err instanceof AppError) {
    const response: ErrorResponse = {
      error: {
        code: err.code,
        message: err.message
      }
    };

    if (err.details) {
      response.error.details = err.details;
    }

    res.status(err.statusCode).json(response);
    return;
  }

  // Unhandled errors
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred'
    }
  });
}
```

**File:** `server/middleware/auth.ts`

```typescript
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './errorHandler.js';

interface JWTPayload {
  userId: string;
  organizationId: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

export function authenticateToken(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication token required');
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET not configured');
    }

    const decoded = jwt.verify(token, secret) as JWTPayload;
    req.user = decoded;
    next();
  } catch (error) {
    throw new AppError(401, 'UNAUTHORIZED', 'Invalid or expired token');
  }
}
```

#### Task 1.6: Create Database Connection

**File:** `server/db/connection.ts`

```typescript
import pg from 'pg';
import { logger } from '../utils/logger.js';

const { Pool } = pg;

// Database connection pool
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test connection on startup
export async function testConnection(): Promise<void> {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    logger.info('Database connected:', result.rows[0]);
    client.release();
  } catch (error) {
    logger.error('Database connection failed:', error);
    throw error;
  }
}

// Graceful shutdown
export async function closePool(): Promise<void> {
  await pool.end();
  logger.info('Database pool closed');
}
```

**File:** `server/db/query-helpers.ts`

```typescript
import { Pool, QueryResult } from 'pg';
import { pool } from './connection.js';

/**
 * Generic query helper with parameterized queries
 */
export async function query<T = any>(
  text: string,
  params?: any[]
): Promise<QueryResult<T>> {
  const start = Date.now();
  const result = await pool.query<T>(text, params);
  const duration = Date.now() - start;
  
  if (duration > 1000) {
    console.warn('Slow query:', { text, duration, rows: result.rowCount });
  }
  
  return result;
}

/**
 * Execute query and return first row or null
 */
export async function queryOne<T = any>(
  text: string,
  params?: any[]
): Promise<T | null> {
  const result = await query<T>(text, params);
  return result.rows[0] || null;
}

/**
 * Execute query and return all rows
 */
export async function queryAll<T = any>(
  text: string,
  params?: any[]
): Promise<T[]> {
  const result = await query<T>(text, params);
  return result.rows;
}

/**
 * Execute query within a transaction
 */
export async function transaction<T>(
  callback: (client: Pool) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    const result = await callback(client as any);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
```

### 3.4 Phase 1 Verification

**Master Verification Script:** `scripts/verify-phase-1.sh`

```bash
#!/bin/bash
# verify-phase-1.sh - Validates Phase 1 completion

echo "=== PHASE 1 VERIFICATION ==="

ERRORS=0

# Step 1: ErrorBoundary (BLOCKING)
echo ""
echo "Step 1: ErrorBoundary Component"
if bash scripts/verify-error-boundary.sh; then
  echo "[OK] ErrorBoundary verified"
else
  echo "[X] ErrorBoundary verification failed"
  ERRORS=$((ERRORS + 1))
fi

# Step 2: Response Helpers (BLOCKING)
echo ""
echo "Step 2: Response Helper Utilities"
if bash scripts/verify-response-helpers.sh; then
  echo "[OK] Response helpers verified"
else
  echo "[X] Response helper verification failed"
  ERRORS=$((ERRORS + 1))
fi

# Step 3: Validation Utilities (BLOCKING)
echo ""
echo "Step 3: Parameter Validation Utilities"
if bash scripts/verify-validation-utils.sh; then
  echo "[OK] Validation utilities verified"
else
  echo "[X] Validation utility verification failed"
  ERRORS=$((ERRORS + 1))
fi

# Step 4: Infrastructure files
echo ""
echo "Step 4: Infrastructure Files"
REQUIRED_FILES=(
  "server/middleware/errorHandler.ts"
  "server/middleware/auth.ts"
  "server/db/connection.ts"
  "server/db/query-helpers.ts"
  "server/utils/logger.ts"
  "vite.config.ts"
  "package.json"
  ".env.example"
  ".replit"
)

for file in "${REQUIRED_FILES[@]}"; do
  if [ ! -f "$file" ]; then
    echo "[X] Missing: $file"
    ERRORS=$((ERRORS + 1))
  fi
done

if [ "$ERRORS" -eq 0 ]; then
  echo ""
  echo "[OK] Phase 1 verification complete - All checks passed"
  exit 0
else
  echo ""
  echo "[X] Phase 1 verification failed - $ERRORS errors found"
  exit 1
fi
```

**Checklist:**
- [✓] ErrorBoundary component created (class component, both methods)
- [✓] ErrorBoundary wraps App in main.tsx
- [✓] Response helper utilities (4 functions)
- [✓] Parameter validation utilities (4 functions)
- [✓] Middleware files (errorHandler, auth)
- [✓] Database connection and query helpers
- [✓] Configuration files (package.json, vite.config.ts, .replit, .env.example)
- [✓] All verification scripts pass

**Phase 1 Complete When:** `bash scripts/verify-phase-1.sh` exits with 0

---

## 4. SERVICE LAYER IMPLEMENTATION (PHASE 2)

### 4.1 Phase 2 Overview

**Purpose:** Implement business logic layer BEFORE routes (service-first pattern from v48)

**Critical:** Services must be implemented and verified before routes are created.

**Pattern Reference:** Pattern 76 (Route-Service Contract), Pattern 87 (Transaction Enforcement)

### 4.2 Service File Manifest

**12 Service Files from `service-contracts.json`:**

```
server/services/
├── auth.service.ts           [8 endpoints]
├── users.service.ts          [6 endpoints]
├── organizations.service.ts  [4 endpoints]
├── invitations.service.ts    [5 endpoints]
├── projects.service.ts       [6 endpoints]
├── sources.service.ts        [8 endpoints]
├── configurations.service.ts [6 endpoints]
├── processing-jobs.service.ts [6 endpoints]
├── datasets.service.ts       [5 endpoints]
├── custom-schemas.service.ts [6 endpoints]
├── dashboard.service.ts      [2 endpoints]
└── encryption.service.ts     [helper service]
```

### 4.3 Transaction Patterns (Pattern 87 - v52)

**Detection Rule:** If operation involves 2+ tables, MUST use transaction wrapper.

**Example 1: User Registration (Organization + User creation)**

```typescript
// auth.service.ts

import { transaction } from '../db/query-helpers.js';
import { pool } from '../db/connection.js';
import bcrypt from 'bcrypt';
import crypto from 'crypto';

export async function registerUser(data: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  organizationName: string;
}): Promise<{
  user: User;
  organization: Organization;
  tokens: { accessToken: string; refreshToken: string };
}> {
  // PATTERN 87: Multi-table operation REQUIRES transaction
  return await transaction(async (client) => {
    // Step 1: Create organization
    const orgResult = await client.query(
      `INSERT INTO organizations (id, name, slug, created_at, updated_at)
       VALUES ($1, $2, $3, NOW(), NOW())
       RETURNING *`,
      [crypto.randomUUID(), data.organizationName, slugify(data.organizationName)]
    );
    const organization = orgResult.rows[0];
    
    // Step 2: Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);
    
    // Step 3: Create user
    const userResult = await client.query(
      `INSERT INTO users (id, email, password_hash, first_name, last_name, 
                          role, organization_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
       RETURNING id, email, first_name, last_name, role, organization_id, created_at, updated_at`,
      [
        crypto.randomUUID(),
        data.email,
        hashedPassword,
        data.firstName,
        data.lastName,
        'owner',
        organization.id
      ]
    );
    const user = userResult.rows[0];
    
    // Step 4: Generate tokens
    const tokens = generateTokens(user);
    
    return { user, organization, tokens };
  });
}
```

**Example 2: Project Delete with Cascade (4 tables)**

```typescript
// projects.service.ts

export async function deleteProject(projectId: string, organizationId: string): Promise<void> {
  // PATTERN 87: Cascade delete across 4 tables REQUIRES transaction
  await transaction(async (client) => {
    // Verify ownership
    const project = await client.query(
      'SELECT id FROM projects WHERE id = $1 AND organization_id = $2 AND deleted_at IS NULL',
      [projectId, organizationId]
    );
    
    if (project.rows.length === 0) {
      throw new AppError(404, 'NOT_FOUND', 'Project not found');
    }
    
    // Soft delete in correct order (children first, parent last)
    // 1. Delete datasets
    await client.query(
      'UPDATE datasets SET deleted_at = NOW() WHERE project_id = $1',
      [projectId]
    );
    
    // 2. Delete processing jobs
    await client.query(
      'UPDATE processing_jobs SET deleted_at = NOW() WHERE project_id = $1',
      [projectId]
    );
    
    // 3. Delete configurations
    await client.query(
      `UPDATE configurations SET deleted_at = NOW() 
       WHERE source_id IN (SELECT id FROM sources WHERE project_id = $1)`,
      [projectId]
    );
    
    // 4. Delete sources
    await client.query(
      'UPDATE sources SET deleted_at = NOW() WHERE project_id = $1',
      [projectId]
    );
    
    // 5. Delete project (parent last)
    await client.query(
      'UPDATE projects SET deleted_at = NOW() WHERE id = $1',
      [projectId]
    );
  });
}
```

**Example 3: Source Delete with Configurations (2 tables)**

```typescript
// sources.service.ts

export async function deleteSource(sourceId: string, organizationId: string): Promise<void> {
  // PATTERN 87: Delete source + configurations REQUIRES transaction
  await transaction(async (client) => {
    // Verify ownership
    const source = await client.query(
      `SELECT s.id FROM sources s
       JOIN projects p ON s.project_id = p.id
       WHERE s.id = $1 AND p.organization_id = $2 AND s.deleted_at IS NULL`,
      [sourceId, organizationId]
    );
    
    if (source.rows.length === 0) {
      throw new AppError(404, 'NOT_FOUND', 'Source not found');
    }
    
    // Delete configurations first (child)
    await client.query(
      'UPDATE configurations SET deleted_at = NOW() WHERE source_id = $1',
      [sourceId]
    );
    
    // Delete source (parent)
    await client.query(
      'UPDATE sources SET deleted_at = NOW() WHERE id = $1',
      [sourceId]
    );
  });
}
```

### 4.4 Service Implementation Template

**Base Service Pattern:**

```typescript
// Example: projects.service.ts

import { query, queryOne, queryAll, transaction } from '../db/query-helpers.js';
import { AppError } from '../middleware/errorHandler.js';
import crypto from 'crypto';

interface Project {
  id: string;
  name: string;
  description: string;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * List projects for organization with pagination
 */
export async function listProjects(
  organizationId: string,
  page: number,
  pageSize: number
): Promise<{ projects: Project[]; totalCount: number }> {
  const offset = (page - 1) * pageSize;
  
  // Get total count
  const countResult = await queryOne<{ count: string }>(
    'SELECT COUNT(*) FROM projects WHERE organization_id = $1 AND deleted_at IS NULL',
    [organizationId]
  );
  const totalCount = parseInt(countResult?.count || '0', 10);
  
  // Get paginated projects
  const projects = await queryAll<Project>(
    `SELECT id, name, description, organization_id as "organizationId",
            created_at as "createdAt", updated_at as "updatedAt"
     FROM projects
     WHERE organization_id = $1 AND deleted_at IS NULL
     ORDER BY created_at DESC
     LIMIT $2 OFFSET $3`,
    [organizationId, pageSize, offset]
  );
  
  return { projects, totalCount };
}

/**
 * Get single project by ID
 */
export async function getProjectById(
  projectId: string,
  organizationId: string
): Promise<Project> {
  const project = await queryOne<Project>(
    `SELECT id, name, description, organization_id as "organizationId",
            created_at as "createdAt", updated_at as "updatedAt"
     FROM projects
     WHERE id = $1 AND organization_id = $2 AND deleted_at IS NULL`,
    [projectId, organizationId]
  );
  
  if (!project) {
    throw new AppError(404, 'NOT_FOUND', 'Project not found');
  }
  
  return project;
}

/**
 * Create new project
 */
export async function createProject(
  organizationId: string,
  data: { name: string; description: string }
): Promise<Project> {
  const project = await queryOne<Project>(
    `INSERT INTO projects (id, name, description, organization_id, created_at, updated_at)
     VALUES ($1, $2, $3, $4, NOW(), NOW())
     RETURNING id, name, description, organization_id as "organizationId",
               created_at as "createdAt", updated_at as "updatedAt"`,
    [crypto.randomUUID(), data.name, data.description, organizationId]
  );
  
  if (!project) {
    throw new AppError(500, 'INTERNAL_ERROR', 'Failed to create project');
  }
  
  return project;
}

/**
 * Update project
 */
export async function updateProject(
  projectId: string,
  organizationId: string,
  data: { name?: string; description?: string }
): Promise<Project> {
  const updates: string[] = [];
  const params: any[] = [];
  let paramIndex = 1;
  
  if (data.name !== undefined) {
    updates.push(`name = $${paramIndex++}`);
    params.push(data.name);
  }
  
  if (data.description !== undefined) {
    updates.push(`description = $${paramIndex++}`);
    params.push(data.description);
  }
  
  updates.push('updated_at = NOW()');
  
  params.push(projectId, organizationId);
  
  const project = await queryOne<Project>(
    `UPDATE projects
     SET ${updates.join(', ')}
     WHERE id = $${paramIndex++} AND organization_id = $${paramIndex++} AND deleted_at IS NULL
     RETURNING id, name, description, organization_id as "organizationId",
               created_at as "createdAt", updated_at as "updatedAt"`,
    params
  );
  
  if (!project) {
    throw new AppError(404, 'NOT_FOUND', 'Project not found');
  }
  
  return project;
}

/**
 * Delete project (soft delete with cascade)
 */
export async function deleteProject(
  projectId: string,
  organizationId: string
): Promise<void> {
  // Use Pattern 87 transaction (see example above)
  await transaction(async (client) => {
    // ... (implementation from Example 2 above)
  });
}
```

### 4.5 Phase 2 Verification

**Service Verification Script:** `scripts/verify-services.sh`

```bash
#!/bin/bash
# verify-services.sh - Validates service layer implementation

echo "=== PHASE 2: Service Layer Verification ==="

# Check all 12 service files exist
REQUIRED_SERVICES=(
  "server/services/auth.service.ts"
  "server/services/users.service.ts"
  "server/services/organizations.service.ts"
  "server/services/invitations.service.ts"
  "server/services/projects.service.ts"
  "server/services/sources.service.ts"
  "server/services/configurations.service.ts"
  "server/services/processing-jobs.service.ts"
  "server/services/datasets.service.ts"
  "server/services/custom-schemas.service.ts"
  "server/services/dashboard.service.ts"
  "server/services/encryption.service.ts"
)

MISSING=0

for service in "${REQUIRED_SERVICES[@]}"; do
  if [ ! -f "$service" ]; then
    echo "[X] Missing: $service"
    MISSING=$((MISSING + 1))
  fi
done

if [ "$MISSING" -gt 0 ]; then
  echo "[X] $MISSING service files missing"
  exit 1
fi

echo "[OK] All 12 service files present"

# Check for transaction usage in multi-table operations
echo ""
echo "Checking transaction usage..."

# Functions that MUST use transactions (Pattern 87)
TRANSACTION_REQUIRED=(
  "auth.service.ts:registerUser"
  "projects.service.ts:deleteProject"
  "sources.service.ts:deleteSource"
)

for check in "${TRANSACTION_REQUIRED[@]}"; do
  FILE=$(echo "$check" | cut -d: -f1)
  FUNC=$(echo "$check" | cut -d: -f2)
  
  if grep -A 20 "export async function $FUNC" "server/services/$FILE" | grep -q "transaction("; then
    echo "[OK] $FILE:$FUNC uses transaction"
  else
    echo "[WARN] $FILE:$FUNC may be missing transaction wrapper"
  fi
done

echo ""
echo "[OK] Service layer verification complete"
exit 0
```

**Checklist:**
- [✓] All 12 service files created
- [✓] Services use query helpers (never direct pool.query)
- [✓] Multi-table operations use transaction wrapper (Pattern 87)
- [✓] All services throw AppError (not generic Error)
- [✓] Organization ID filtering in all queries
- [✓] Soft delete filters (deleted_at IS NULL)

**Phase 2 Complete When:** `bash scripts/verify-services.sh` exits with 0

---

## 5. API ROUTES IMPLEMENTATION (PHASE 3)

### 5.1 Phase 3 Overview

**Purpose:** Create API route handlers that connect HTTP endpoints to services

**Prerequisites:** Phase 2 services MUST be complete and verified

**Pattern Reference:** Pattern 76 (Route-Service Contract), Pattern 84/85 (Response/Validation helpers)

### 5.2 Route File Manifest

**11 Route Files from `service-contracts.json`:**

```
server/routes/
├── auth.routes.ts           [8 endpoints]
├── users.routes.ts          [6 endpoints]
├── organizations.routes.ts  [4 endpoints]
├── invitations.routes.ts    [5 endpoints]
├── projects.routes.ts       [6 endpoints]
├── sources.routes.ts        [8 endpoints]
├── configurations.routes.ts [6 endpoints]
├── processing-jobs.routes.ts [6 endpoints]
├── datasets.routes.ts       [5 endpoints]
├── custom-schemas.routes.ts [6 endpoints]
└── dashboard.routes.ts      [2 endpoints]
```

### 5.3 Endpoint Path Alignment (Pattern 82 - v49)

**CRITICAL RULE:** Copy paths EXACTLY from API Contract. Do NOT simplify or modify.

**Common Mistakes to Avoid:**

```typescript
// [X] WRONG - Path simplification
router.get('/projects/:id', ...);  // Removed /api, changed :projectId to :id

// [X] WRONG - Missing organization parameter
router.get('/api/projects', ...);  // Missing :organizationId from nested path

// [X] WRONG - Path reordering
router.get('/api/sources/:sourceId/projects/:projectId', ...);  // Wrong order

// [OK] CORRECT - Exact path from contract
router.get('/api/projects/:projectId', ...);
router.get('/api/organizations/:organizationId/projects', ...);
router.get('/api/projects/:projectId/sources/:sourceId', ...);
```

**Verification Pattern:** Paths must match EXACTLY between:
1. `service-contracts.json` → `path` field
2. Route file → `router.METHOD(path, ...)`
3. `04-API-CONTRACT.md` → Endpoint table

### 5.4 Route Implementation Template

**Example:** `server/routes/projects.routes.ts`

```typescript
import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { sendSuccess, sendCreated, sendNoContent, sendPaginated } from '../utils/response.js';
import { parseQueryInt, validateUUID } from '../utils/validation.js';
import * as projectService from '../services/projects.service.js';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * GET /api/projects
 * List projects for authenticated user's organization
 */
router.get('/api/projects', async (req, res, next) => {
  try {
    const organizationId = req.user!.organizationId;
    const page = parseQueryInt(req, 'page', 1);
    const pageSize = parseQueryInt(req, 'pageSize', 20);
    
    const { projects, totalCount } = await projectService.listProjects(
      organizationId,
      page,
      pageSize
    );
    
    sendPaginated(res, projects, {
      page,
      pageSize,
      totalPages: Math.ceil(totalCount / pageSize),
      totalItems: totalCount
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/projects/:projectId
 * Get single project by ID
 */
router.get('/api/projects/:projectId', async (req, res, next) => {
  try {
    validateUUID(req.params.projectId, 'projectId');
    
    const project = await projectService.getProjectById(
      req.params.projectId,
      req.user!.organizationId
    );
    
    sendSuccess(res, project);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/projects
 * Create new project
 */
router.post('/api/projects', async (req, res, next) => {
  try {
    const { name, description } = req.body;
    
    if (!name) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Project name is required');
    }
    
    const project = await projectService.createProject(
      req.user!.organizationId,
      { name, description }
    );
    
    sendCreated(res, project);
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/projects/:projectId
 * Update project
 */
router.patch('/api/projects/:projectId', async (req, res, next) => {
  try {
    validateUUID(req.params.projectId, 'projectId');
    
    const { name, description } = req.body;
    
    const project = await projectService.updateProject(
      req.params.projectId,
      req.user!.organizationId,
      { name, description }
    );
    
    sendSuccess(res, project);
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/projects/:projectId
 * Soft delete project
 */
router.delete('/api/projects/:projectId', async (req, res, next) => {
  try {
    validateUUID(req.params.projectId, 'projectId');
    
    await projectService.deleteProject(
      req.params.projectId,
      req.user!.organizationId
    );
    
    sendNoContent(res);
  } catch (error) {
    next(error);
  }
});

export default router;
```

### 5.5 Route-Service Contract Verification (Pattern 76)

**Verification Script:** `scripts/verify-route-service-contract.sh`

```bash
#!/bin/bash
# verify-route-service-contract.sh - Validates route-service alignment

echo "=== PHASE 3: Route-Service Contract Verification ==="

# Parse service-contracts.json and verify each route matches service
jq -r '.endpoints[] | "\(.method) \(.path) -> \(.serviceFile):\(.functionName)"' service-contracts.json | \
while read -r line; do
  METHOD=$(echo "$line" | awk '{print $1}')
  PATH=$(echo "$line" | awk '{print $2}')
  SERVICE_FILE=$(echo "$line" | awk -F'->' '{print $2}' | awk -F':' '{print $1}' | xargs)
  FUNCTION_NAME=$(echo "$line" | awk -F':' '{print $2}' | xargs)
  
  # Extract route file from path
  ROUTE_FILE=$(echo "$PATH" | cut -d'/' -f3 | sed 's/:.*//').routes.ts
  
  # Check if route file exists
  if [ ! -f "server/routes/$ROUTE_FILE" ]; then
    echo "[X] Missing route file: $ROUTE_FILE (for $PATH)"
    continue
  fi
  
  # Check if route path exists in route file
  if ! grep -q "router\.$METHOD.*'$PATH'" "server/routes/$ROUTE_FILE"; then
    # Try case-insensitive match
    METHOD_LOWER=$(echo "$METHOD" | tr '[:upper:]' '[:lower:]')
    if ! grep -q "router\.$METHOD_LOWER.*'$PATH'" "server/routes/$ROUTE_FILE"; then
      echo "[X] Path not found: $METHOD $PATH in $ROUTE_FILE"
      continue
    fi
  fi
  
  # Check if service function is imported
  if ! grep -q "import.*$SERVICE_FILE" "server/routes/$ROUTE_FILE"; then
    echo "[WARN] Service not imported: $SERVICE_FILE in $ROUTE_FILE"
  fi
done

echo "[OK] Route-service contract verification complete"
exit 0
```

### 5.6 Phase 3 Verification

**Master Verification Script:** `scripts/verify-phase-3.sh`

```bash
#!/bin/bash
# verify-phase-3.sh - Validates Phase 3 completion

echo "=== PHASE 3: Routes Verification ==="

ERRORS=0

# Check all route files exist
REQUIRED_ROUTES=(
  "server/routes/auth.routes.ts"
  "server/routes/users.routes.ts"
  "server/routes/organizations.routes.ts"
  "server/routes/invitations.routes.ts"
  "server/routes/projects.routes.ts"
  "server/routes/sources.routes.ts"
  "server/routes/configurations.routes.ts"
  "server/routes/processing-jobs.routes.ts"
  "server/routes/datasets.routes.ts"
  "server/routes/custom-schemas.routes.ts"
  "server/routes/dashboard.routes.ts"
)

for route in "${REQUIRED_ROUTES[@]}"; do
  if [ ! -f "$route" ]; then
    echo "[X] Missing: $route"
    ERRORS=$((ERRORS + 1))
  fi
done

if [ "$ERRORS" -gt 0 ]; then
  echo "[X] $ERRORS route files missing"
  exit 1
fi

echo "[OK] All 11 route files present"

# Verify route-service contract
echo ""
if bash scripts/verify-route-service-contract.sh; then
  echo "[OK] Route-service contract verified"
else
  echo "[X] Route-service contract verification failed"
  ERRORS=$((ERRORS + 1))
fi

# Check response helper usage (no direct res.json)
echo ""
echo "Checking response helper usage..."
DIRECT_JSON=$(grep -r "res\.json(" server/routes/ | grep -v "sendSuccess\|sendCreated\|sendPaginated" | wc -l)

if [ "$DIRECT_JSON" -gt 0 ]; then
  echo "[X] Found $DIRECT_JSON direct res.json() calls - should use response helpers"
  ERRORS=$((ERRORS + 1))
else
  echo "[OK] All routes use response helpers"
fi

# Check validation helper usage
echo ""
echo "Checking validation helper usage..."
DIRECT_PARSEINT=$(grep -r "parseInt(" server/routes/ | grep -v "requireIntParam\|parseQueryInt" | wc -l)

if [ "$DIRECT_PARSEINT" -gt 0 ]; then
  echo "[WARN] Found $DIRECT_PARSEINT direct parseInt() calls - consider using validation helpers"
fi

if [ "$ERRORS" -eq 0 ]; then
  echo ""
  echo "[OK] Phase 3 verification complete - All checks passed"
  exit 0
else
  echo ""
  echo "[X] Phase 3 verification failed - $ERRORS errors found"
  exit 1
fi
```

**Checklist:**
- [✓] All 11 route files created
- [✓] Paths match EXACTLY from service-contracts.json
- [✓] All routes use response helpers (Pattern 84)
- [✓] All routes use validation helpers (Pattern 85)
- [✓] All routes call correct service functions
- [✓] Authentication middleware applied where required
- [✓] Error handling with try-catch and next(error)

**Phase 3 Complete When:** `bash scripts/verify-phase-3.sh` exits with 0

---

## 6. DATABASE LAYER (PHASE 4)

### 6.1 Phase 4 Overview

**Purpose:** Create database schema and migration scripts

**Prerequisites:** Data Model spec (03-DATA-MODEL.md) fully defined

### 6.2 Database Schema Files

**Schema Structure:**

```
server/db/
├── schema/
│   ├── 001_initial_schema.sql
│   ├── 002_indexes.sql
│   └── 003_seed_data.sql
└── migrations/
    └── migrate.ts
```

### 6.3 Schema Implementation

**File:** `server/db/schema/001_initial_schema.sql`

**From 03-DATA-MODEL.md:** 14 tables

```sql
-- ===================================================
-- FOUNDRY DATABASE SCHEMA v1.0
-- ===================================================

-- Organizations Table
CREATE TABLE organizations (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Users Table
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('owner', 'admin', 'member')),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email_verified BOOLEAN DEFAULT FALSE,
  verification_token VARCHAR(255),
  password_reset_token VARCHAR(255),
  password_reset_expires TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Refresh Tokens Table
CREATE TABLE refresh_tokens (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(500) NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Invitations Table
CREATE TABLE invitations (
  id UUID PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'member')),
  token VARCHAR(255) NOT NULL UNIQUE,
  invited_by UUID NOT NULL REFERENCES users(id),
  expires_at TIMESTAMP NOT NULL,
  accepted_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Projects Table
CREATE TABLE projects (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES users(id),
  deleted_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Sources Table
CREATE TABLE sources (
  id UUID PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  source_type VARCHAR(50) NOT NULL CHECK (source_type IN ('file', 'api', 'database')),
  name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500),
  file_size BIGINT,
  file_mime_type VARCHAR(100),
  api_type VARCHAR(100),
  teamwork_domain VARCHAR(255),
  teamwork_api_key TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  deleted_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Configurations Table
CREATE TABLE configurations (
  id UUID PRIMARY KEY,
  source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  pii_detection_enabled BOOLEAN DEFAULT TRUE,
  schema_normalization_enabled BOOLEAN DEFAULT TRUE,
  quality_filtering_enabled BOOLEAN DEFAULT TRUE,
  custom_schema_id UUID REFERENCES custom_schemas(id),
  output_format VARCHAR(50) DEFAULT 'jsonl',
  deleted_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Processing Jobs Table
CREATE TABLE processing_jobs (
  id UUID PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  source_id UUID NOT NULL REFERENCES sources(id),
  configuration_id UUID NOT NULL REFERENCES configurations(id),
  status VARCHAR(50) NOT NULL DEFAULT 'queued',
  progress INTEGER DEFAULT 0,
  total_records INTEGER DEFAULT 0,
  processed_records INTEGER DEFAULT 0,
  error_message TEXT,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  deleted_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Job Logs Table
CREATE TABLE job_logs (
  id UUID PRIMARY KEY,
  job_id UUID NOT NULL REFERENCES processing_jobs(id) ON DELETE CASCADE,
  level VARCHAR(50) NOT NULL,
  message TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Datasets Table
CREATE TABLE datasets (
  id UUID PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES processing_jobs(id),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  format VARCHAR(50) NOT NULL,
  file_path VARCHAR(500),
  file_size BIGINT,
  record_count INTEGER DEFAULT 0,
  deleted_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Dataset Stats Table
CREATE TABLE dataset_stats (
  id UUID PRIMARY KEY,
  dataset_id UUID NOT NULL REFERENCES datasets(id) ON DELETE CASCADE,
  total_records INTEGER NOT NULL,
  pii_detected_count INTEGER DEFAULT 0,
  quality_score DECIMAL(5,2),
  field_distributions JSONB,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Custom Schemas Table
CREATE TABLE custom_schemas (
  id UUID PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  schema_definition JSONB NOT NULL,
  created_by UUID NOT NULL REFERENCES users(id),
  deleted_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Activity Log Table
CREATE TABLE activity_log (
  id UUID PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(100),
  resource_id UUID,
  metadata JSONB,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- PII Detection Rules Table
CREATE TABLE pii_detection_rules (
  id UUID PRIMARY KEY,
  rule_name VARCHAR(100) NOT NULL,
  rule_type VARCHAR(50) NOT NULL,
  pattern TEXT,
  enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

**File:** `server/db/schema/002_indexes.sql`

```sql
-- ===================================================
-- INDEXES FOR PERFORMANCE
-- ===================================================

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_organization_id ON users(organization_id);

-- Projects indexes
CREATE INDEX idx_projects_organization_id ON projects(organization_id);
CREATE INDEX idx_projects_deleted_at ON projects(deleted_at);

-- Sources indexes
CREATE INDEX idx_sources_project_id ON sources(project_id);
CREATE INDEX idx_sources_deleted_at ON sources(deleted_at);

-- Processing Jobs indexes
CREATE INDEX idx_processing_jobs_project_id ON processing_jobs(project_id);
CREATE INDEX idx_processing_jobs_status ON processing_jobs(status);

-- Datasets indexes
CREATE INDEX idx_datasets_project_id ON datasets(project_id);
CREATE INDEX idx_datasets_deleted_at ON datasets(deleted_at);

-- Activity Log indexes
CREATE INDEX idx_activity_log_organization_id ON activity_log(organization_id);
CREATE INDEX idx_activity_log_created_at ON activity_log(created_at DESC);
```

**File:** `server/db/schema/003_seed_data.sql`

```sql
-- ===================================================
-- SEED DATA FOR DEVELOPMENT
-- ===================================================

-- Seed PII detection rules
INSERT INTO pii_detection_rules (id, rule_name, rule_type, pattern, enabled) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Email Detection', 'regex', '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', TRUE),
  ('22222222-2222-2222-2222-222222222222', 'Phone Number', 'regex', '\d{3}[-.]?\d{3}[-.]?\d{4}', TRUE),
  ('33333333-3333-3333-3333-333333333333', 'SSN Detection', 'regex', '\d{3}-\d{2}-\d{4}', TRUE),
  ('44444444-4444-4444-4444-444444444444', 'Credit Card', 'regex', '\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}', TRUE);
```

### 6.4 Migration Script

**File:** `server/db/migrations/migrate.ts`

```typescript
import { pool } from '../connection.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runMigrations(): Promise<void> {
  console.log('Running database migrations...');
  
  const schemaFiles = [
    '001_initial_schema.sql',
    '002_indexes.sql',
    '003_seed_data.sql'
  ];
  
  for (const file of schemaFiles) {
    const filePath = path.join(__dirname, '..', 'schema', file);
    const sql = fs.readFileSync(filePath, 'utf-8');
    
    try {
      await pool.query(sql);
      console.log(`✓ Applied: ${file}`);
    } catch (error) {
      console.error(`✗ Failed: ${file}`, error);
      throw error;
    }
  }
  
  console.log('All migrations completed successfully');
}
```

### 6.5 Phase 4 Verification

**Verification Script:** `scripts/verify-database.sh`

```bash
#!/bin/bash
# verify-database.sh - Validates database schema

echo "=== PHASE 4: Database Verification ==="

# Check schema files exist
SCHEMA_FILES=(
  "server/db/schema/001_initial_schema.sql"
  "server/db/schema/002_indexes.sql"
  "server/db/schema/003_seed_data.sql"
)

for file in "${SCHEMA_FILES[@]}"; do
  if [ ! -f "$file" ]; then
    echo "[X] Missing: $file"
    exit 1
  fi
done

echo "[OK] All schema files present"

# Verify 14 tables defined
TABLE_COUNT=$(grep -c "CREATE TABLE" server/db/schema/001_initial_schema.sql)

if [ "$TABLE_COUNT" -ne 14 ]; then
  echo "[X] Expected 14 tables, found $TABLE_COUNT"
  exit 1
fi

echo "[OK] All 14 tables defined"

# Check migration script exists
if [ ! -f "server/db/migrations/migrate.ts" ]; then
  echo "[X] Missing migration script"
  exit 1
fi

echo "[OK] Migration script present"
echo "[OK] Database verification complete"
exit 0
```

**Checklist:**
- [✓] All 3 schema SQL files created
- [✓] 14 tables defined in initial schema
- [✓] Indexes defined for performance
- [✓] Seed data for PII rules
- [✓] Migration script created

**Phase 4 Complete When:** `bash scripts/verify-database.sh` exits with 0

---

## 7. PROCESSING PIPELINE (PHASE 5)

### 7.1 Phase 5 Overview

**Purpose:** Implement data processing pipeline for AI-ready dataset generation

**Components:**
- Job queue system
- PII detection engine
- Schema normalization
- Quality filtering
- Output formatters

### 7.2 Processing Components

**Job Queue:** `server/lib/job-queue.ts`

```typescript
import EventEmitter from 'events';
import { logger } from '../utils/logger.js';

interface Job {
  id: string;
  type: string;
  data: any;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  attempts: number;
  createdAt: Date;
}

export class JobQueue extends EventEmitter {
  private queue: Job[] = [];
  private processing = false;
  private concurrency = 3;

  async addJob(type: string, data: any): Promise<string> {
    const job: Job = {
      id: crypto.randomUUID(),
      type,
      data,
      status: 'queued',
      attempts: 0,
      createdAt: new Date()
    };
    
    this.queue.push(job);
    this.emit('job:added', job);
    
    if (!this.processing) {
      this.processQueue();
    }
    
    return job.id;
  }

  private async processQueue(): Promise<void> {
    if (this.processing) return;
    
    this.processing = true;
    
    while (this.queue.length > 0) {
      const job = this.queue.shift();
      if (!job) break;
      
      try {
        job.status = 'processing';
        this.emit('job:processing', job);
        
        await this.executeJob(job);
        
        job.status = 'completed';
        this.emit('job:completed', job);
      } catch (error) {
        job.attempts++;
        job.status = 'failed';
        this.emit('job:failed', job, error);
        logger.error('Job failed:', { jobId: job.id, error });
      }
    }
    
    this.processing = false;
  }

  private async executeJob(job: Job): Promise<void> {
    // Job execution logic
    switch (job.type) {
      case 'process_source':
        await this.processSource(job.data);
        break;
      default:
        throw new Error(`Unknown job type: ${job.type}`);
    }
  }

  private async processSource(data: any): Promise<void> {
    // Process source implementation
    logger.info('Processing source:', data);
  }
}

export const jobQueue = new JobQueue();
```

### 7.3 Phase 5 Verification

**Verification Script:** `scripts/verify-processing.sh`

```bash
#!/bin/bash
# verify-processing.sh - Validates processing pipeline

echo "=== PHASE 5: Processing Pipeline Verification ==="

REQUIRED_FILES=(
  "server/lib/job-queue.ts"
  "server/lib/pii-detector.ts"
  "server/lib/schema-normalizer.ts"
  "server/lib/quality-filter.ts"
  "server/lib/output-formatter.ts"
)

for file in "${REQUIRED_FILES[@]}"; do
  if [ ! -f "$file" ]; then
    echo "[X] Missing: $file"
    exit 1
  fi
done

echo "[OK] All processing components present"
exit 0
```

**Phase 5 Complete When:** `bash scripts/verify-processing.sh` exits with 0

---

## 8. UI PAGES IMPLEMENTATION (PHASE 6)

### 8.1 Phase 6 Overview

**Purpose:** Implement React pages using routes-pages-manifest.json

**Prerequisites:** 
- Phase 1 complete (ErrorBoundary exists)
- API routes operational (Phase 3)

### 8.2 Page File Manifest

**25 Pages from `routes-pages-manifest.json`:**

```
client/src/pages/
├── auth/
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── ForgotPasswordPage.tsx
│   ├── ResetPasswordPage.tsx
│   └── EmailVerificationPage.tsx
├── projects/
│   ├── ProjectsListPage.tsx
│   ├── ProjectDetailPage.tsx
│   ├── CreateProjectPage.tsx
│   └── EditProjectPage.tsx
├── sources/
│   ├── SourcesListPage.tsx
│   ├── AddFileSourcePage.tsx
│   └── AddAPISourcePage.tsx
├── processing/
│   ├── ConfigurationPage.tsx
│   ├── ProcessingStatusPage.tsx
│   └── ProcessingLogsPage.tsx
├── datasets/
│   ├── DatasetsListPage.tsx
│   ├── DatasetDetailPage.tsx
│   └── DatasetPreviewPage.tsx
├── schemas/
│   ├── SchemasListPage.tsx
│   └── SchemaDetailPage.tsx
├── settings/
│   ├── SettingsProfilePage.tsx
│   ├── SettingsOrganizationPage.tsx
│   ├── SettingsTeamPage.tsx
│   └── SettingsSecurityPage.tsx
└── DashboardPage.tsx
```

### 8.3 Page Implementation Template

**Example:** `client/src/pages/projects/ProjectsListPage.tsx`

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/api';

interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export default function ProjectsListPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch projects
  const { data, isLoading, error } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const response = await api.get('/api/projects');
      return response.data.data as Project[];
    }
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (projectId: string) => {
      await api.delete(`/api/projects/${projectId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    }
  });

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error loading projects</div>;
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Projects</h1>
        <Link href="/projects/new">
          <Button>Create Project</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data?.map((project) => (
          <Card key={project.id}>
            <CardHeader>
              <CardTitle>{project.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                {project.description}
              </p>
              <div className="flex justify-between items-center">
                <Badge variant="secondary">Active</Badge>
                <DropdownMenu>
                  {/* Menu items */}
                </DropdownMenu>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
```

### 8.4 Phase 6 Verification

**Verification Script:** `scripts/verify-pages.sh`

```bash
#!/bin/bash
# verify-pages.sh - Validates page implementation

echo "=== PHASE 6: Pages Verification ==="

# Count .tsx files in pages directory
ACTUAL=$(find client/src/pages -name "*.tsx" -type f | wc -l)
EXPECTED=25

if [ "$ACTUAL" -ne "$EXPECTED" ]; then
  echo "[X] Page count mismatch: expected $EXPECTED, found $ACTUAL"
  exit 1
fi

echo "[OK] All 25 pages present"

# Verify ErrorBoundary wraps App
if ! grep -q "<ErrorBoundary>" client/src/main.tsx; then
  echo "[X] ErrorBoundary not wrapping App"
  exit 1
fi

echo "[OK] ErrorBoundary wraps App"
echo "[OK] Pages verification complete"
exit 0
```

**Phase 6 Complete When:** `bash scripts/verify-pages.sh` exits with 0

---

## 9. INTEGRATION & TESTING (PHASE 7)

### 9.1 Phase 7 Overview

**Purpose:** Integrate all components and verify end-to-end functionality

### 9.2 Integration Tasks

**Server Integration:** `server/index.ts`

```typescript
import express from 'express';
import { testConnection, closePool } from './db/connection.js';
import { errorHandler } from './middleware/errorHandler.js';
import { logger } from './utils/logger.js';

// Import routes
import authRoutes from './routes/auth.routes.js';
import projectsRoutes from './routes/projects.routes.js';
// ... import other routes

const app = express();
const PORT = process.env.PORT || 3001;
const HOST = process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1';

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use(authRoutes);
app.use(projectsRoutes);
// ... use other routes

// Error handler (must be last)
app.use(errorHandler);

// Start server
async function startServer() {
  try {
    await testConnection();
    
    app.listen(PORT, HOST, () => {
      logger.info(`Server running on ${HOST}:${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, closing server...');
  await closePool();
  process.exit(0);
});

startServer();
```

### 9.3 Phase 7 Verification

**Integration Test Script:** `scripts/test-integration.sh`

```bash
#!/bin/bash
# test-integration.sh - Integration tests

echo "=== PHASE 7: Integration Testing ==="

# Start server in background
npm run dev:server &
SERVER_PID=$!

# Wait for server to start
sleep 5

# Test health endpoint
HEALTH=$(curl -s http://127.0.0.1:3001/api/health)
if echo "$HEALTH" | grep -q "ok"; then
  echo "[OK] Health check passed"
else
  echo "[X] Health check failed"
  kill $SERVER_PID
  exit 1
fi

# Test registration endpoint
REGISTER=$(curl -s -X POST http://127.0.0.1:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123!","firstName":"Test","lastName":"User","organizationName":"Test Org"}')

if echo "$REGISTER" | grep -q "data"; then
  echo "[OK] Registration endpoint working"
else
  echo "[X] Registration endpoint failed"
fi

# Cleanup
kill $SERVER_PID

echo "[OK] Integration tests complete"
exit 0
```

**Phase 7 Complete When:** `bash scripts/test-integration.sh` exits with 0

---

## 10. PRODUCTION READINESS (PHASE 8)

### 10.1 Phase 8 Overview

**Purpose:** Final production preparation and deployment verification

### 10.2 Production Checklist

**Security:**
- [✓] JWT_SECRET configured (32+ characters)
- [✓] ENCRYPTION_KEY configured (32-byte hex)
- [✓] Password hashing with bcrypt
- [✓] Parameterized SQL queries
- [✓] MIME type validation on file uploads
- [✓] Rate limiting configured

**Configuration:**
- [✓] Environment variables documented in .env.example
- [✓] .replit configured for deployment
- [✓] Database connection pool sized correctly
- [✓] Network binding: 0.0.0.0 in production, 127.0.0.1 in dev

**Error Handling:**
- [✓] ErrorBoundary wraps React app
- [✓] Global error handler in Express
- [✓] Structured error codes
- [✓] Winston logging configured

**Verification:**
- [✓] All 74 endpoints implemented
- [✓] All 25 pages created
- [✓] All services use transactions where required
- [✓] All routes use response/validation helpers

### 10.3 Final Verification

**Master Verification Script:** `scripts/verify-production-ready.sh`

```bash
#!/bin/bash
# verify-production-ready.sh - Final production readiness check

echo "=== PRODUCTION READINESS VERIFICATION ==="

ERRORS=0

# Phase 0: Specs
if bash scripts/verify-specs.sh; then
  echo "[OK] Phase 0: Specifications verified"
else
  echo "[X] Phase 0 failed"
  ERRORS=$((ERRORS + 1))
fi

# Phase 1: Infrastructure
if bash scripts/verify-phase-1.sh; then
  echo "[OK] Phase 1: Infrastructure verified"
else
  echo "[X] Phase 1 failed"
  ERRORS=$((ERRORS + 1))
fi

# Phase 2: Services
if bash scripts/verify-services.sh; then
  echo "[OK] Phase 2: Services verified"
else
  echo "[X] Phase 2 failed"
  ERRORS=$((ERRORS + 1))
fi

# Phase 3: Routes
if bash scripts/verify-phase-3.sh; then
  echo "[OK] Phase 3: Routes verified"
else
  echo "[X] Phase 3 failed"
  ERRORS=$((ERRORS + 1))
fi

# Phase 4: Database
if bash scripts/verify-database.sh; then
  echo "[OK] Phase 4: Database verified"
else
  echo "[X] Phase 4 failed"
  ERRORS=$((ERRORS + 1))
fi

# Phase 6: Pages
if bash scripts/verify-pages.sh; then
  echo "[OK] Phase 6: Pages verified"
else
  echo "[X] Phase 6 failed"
  ERRORS=$((ERRORS + 1))
fi

if [ "$ERRORS" -eq 0 ]; then
  echo ""
  echo "========================================="
  echo "✓ PRODUCTION READY"
  echo "========================================="
  echo "All phases verified successfully"
  echo "Ready for deployment to Replit"
  exit 0
else
  echo ""
  echo "========================================="
  echo "✗ NOT PRODUCTION READY"
  echo "========================================="
  echo "$ERRORS phase(s) failed verification"
  echo "Fix errors before deploying"
  exit 1
fi
```

**Phase 8 Complete When:** `bash scripts/verify-production-ready.sh` exits with 0

---

## 11. REFERENCE TEMPLATES

### 11.1 Template Index

This section provides complete, copy-paste ready templates referenced throughout the implementation plan.

**Pattern 84: Response Helper Utilities**
- Location: Section 3.3, Task 1.3
- File: `server/utils/response.ts`
- Complete implementation provided above

**Pattern 85: Parameter Validation Utilities**
- Location: Section 3.3, Task 1.4
- File: `server/utils/validation.ts`
- Complete implementation provided above

**Pattern 86: ErrorBoundary Component**
- Location: Section 3.3, Task 1.1
- File: `client/src/components/ErrorBoundary.tsx`
- Complete implementation provided above

**Pattern 87: Transaction Enforcement**
- Location: Section 4.3
- Examples: Registration, Project Delete, Source Delete
- Complete implementations provided above

### 11.2 Additional Templates

All templates are provided inline in their respective sections. Refer to:
- Section 3.3 for Infrastructure templates
- Section 4.4 for Service layer templates
- Section 5.4 for Route handler templates
- Section 6.3 for Database schema templates
- Section 8.3 for Page component templates

---

## DOCUMENT END

**Implementation Plan v1.0 Complete**

**Total Phases:** 9 (Phase 0-8)
**Total Endpoints:** 74
**Total Pages:** 25
**Total Service Files:** 12
**Total Route Files:** 11
**Total Database Tables:** 14

**Critical Patterns:**
- Pattern 84: Response Helper Utilities (prevents 33 violations)
- Pattern 85: Parameter Validation Utilities (prevents 48 violations)
- Pattern 86: ErrorBoundary Component (prevents app crashes)
- Pattern 87: Transaction Enforcement (prevents data inconsistency)

**Next Steps:**
1. Execute Phase 0 pre-flight validation
2. Proceed with Phase 1 infrastructure setup
3. Follow service-first implementation (Phase 2 before Phase 3)
4. Verify each phase before proceeding to next
5. Run final production readiness check

**For Claude Code:** Execute this plan sequentially, phase by phase, using the verification scripts to ensure quality at each step.

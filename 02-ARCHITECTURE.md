# Agent 2: System Architecture - Foundry v1.0

## Document Metadata
- **Version:** 1.0
- **Date:** 2026-01-29
- **Author:** Agent 2 (System Architecture)
- **Status:** Complete
- **Framework:** Agent Specification Framework v2.1
- **Constitution:** Inherited from Agent 0
- **Target Deployment:** Replit
- **Application:** Foundry - Multi-Tenant Data Preparation Platform

---

## Table of Contents

1. [Architectural Drivers](#1-architectural-drivers)
2. [Hard Constraints](#2-hard-constraints)
3. [Technology Stack](#3-technology-stack)
4. [Component Architecture](#4-component-architecture)
5. [Security Architecture](#5-security-architecture)
6. [Response Envelope Specification](#6-response-envelope-specification)
7. [Sensitive Data Encryption](#7-sensitive-data-encryption)
8. [File Upload Security](#8-file-upload-security)
9. [Architecture Decision Records](#9-architecture-decision-records)
10. [Integration Architecture](#10-integration-architecture)
11. [Machine-Readable Architectural Decisions](#11-machine-readable-architectural-decisions)
12. [Architecture Verification Checklist](#12-architecture-verification-checklist)
13. [ADR Compliance Verification](#13-adr-compliance-verification)
14. [Assumption Register](#14-assumption-register)
15. [Downstream Agent Handoff](#15-downstream-agent-handoff)

---

## 1. ARCHITECTURAL DRIVERS

### 1.1 Core Requirements from PRD

**PRIMARY DRIVER:** Multi-tenant data preparation platform for AI-ready datasets

**Key Requirements:**
- Multi-tenant architecture with organization-level isolation
- File upload support (CSV, Excel, JSON formats)
- Teamwork Desk API connector integration
- PII detection and de-identification pipeline
- Data schema normalization
- Quality filtering system
- Multiple output format generation (JSONL, Q&A pairs)
- Processing job queue with status tracking
- 100-500 concurrent users, up to 100,000 records per project

**Success Criteria:**
- First-run success: 80%+ users generate output in first session
- Time to first output: < 5 minutes
- Dataset quality: 90%+ zero PII leakage
- Processing success rate: 95%+

### 1.2 Platform Constraints (Replit)

Per Constitution Section D:
- Single container deployment (monolithic architecture)
- Port 5000 production (Replit exposed port)
- Network binding: 127.0.0.1 dev, 0.0.0.0 prod (NEVER localhost)
- Ephemeral filesystem (database required for persistence)
- PostgreSQL managed database (pg driver mandatory)
- Environment via Replit Secrets
- No interactive CLI prompts
- Cold start behavior expected

### 1.3 Scale Expectations

- **Users:** 100-500 concurrent
- **Data Volume:** Up to 100,000 records per project
- **File Sizes:** 
  - CSV/Excel: up to 50MB
  - Documents: up to 25MB
  - Images: up to 10MB
- **Processing Jobs:** Max 10 concurrent per organization
- **Retention:** 30-day soft delete for projects/datasets

---

## 2. HARD CONSTRAINTS

### 2.1 Non-Negotiable Technical Constraints

| Constraint | Source | Impact |
|------------|--------|--------|
| PostgreSQL only | Constitution F | No MongoDB, MySQL, SQLite |
| pg driver | Constitution D | No pg-pool, Sequelize, Prisma, TypeORM |
| Node.js 18+ | Constitution F | No Deno, Bun |
| Express.js | Constitution F | No Fastify, Koa, Hapi |
| React 18+ | Constitution F | No Vue, Angular, Svelte |
| Vite | Constitution F | No Webpack, CRA |
| TanStack Query | Constitution F | No Redux for API state |
| Tailwind CSS | Constitution F | No CSS-in-JS |
| JWT auth | Constitution C | With bcrypt password hashing |
| TypeScript strict | Constitution F | No JavaScript-only |
| Port 5000 production | Constitution D | Replit requirement |
| 127.0.0.1 dev binding | Constitution C | IPv4 explicit for proxy compatibility |
| 0.0.0.0 prod binding | Constitution C | Replit reverse proxy requirement |
| crypto.randomBytes() | Constitution C | No Math.random() for security values |

### 2.2 Budget & Complexity Constraints

- **Budget:** MVP budget (minimal external services)
- **Timeline:** 10-12 weeks to MVP
- **Team:** Small team (1-3 developers)
- **Maintenance:** Must be maintainable by small team
- **Deployment:** Single Replit deployment

---

## 3. TECHNOLOGY STACK

### 3.1 CHECKPOINT 1: Proposed Pattern & Eliminations

**Proposed Pattern:** Monolithic full-stack application with background job processing

**Why This Pattern:**
- Replit requires single container deployment
- Simplifies development and deployment
- Reduces operational complexity
- Sufficient for 100-500 concurrent users
- Background jobs handle heavy processing

**Eliminated Patterns:**
- ❌ Microservices: Replit doesn't support multi-container
- ❌ Serverless: Requires AWS/GCP, exceeds budget
- ❌ Event-driven architecture: Overkill for MVP scale
- ❌ GraphQL: REST simpler for this use case

**Eliminated Technologies:**
- ❌ Redis: Replit port conflicts (see AR-005)
- ❌ MongoDB: Constitution requires PostgreSQL
- ❌ Prisma/TypeORM: Constitution requires pg driver
- ❌ Next.js: Constitution requires Vite
- ❌ ClamAV: Not available on Replit (see AR-006)

### 3.2 Frontend Stack (Constitution-Mandated)

| Component | Choice | Rationale | Alternatives Rejected |
|-----------|--------|-----------|----------------------|
| **Framework** | React 18.2 | Constitution F mandate | Vue, Angular, Svelte |
| **Build Tool** | Vite 5.x | Constitution F mandate | Webpack, CRA, Parcel |
| **Language** | TypeScript 5.x strict | Constitution F mandate | JavaScript-only |
| **Router** | Wouter 3.x | Constitution F preference | React Router (heavier) |
| **Data Fetching** | TanStack Query v5 | Constitution F mandate | Redux, MobX, Zustand |
| **Styling** | Tailwind CSS 3.x | Constitution F mandate | CSS-in-JS, Styled Components |
| **Forms** | React Hook Form 7.x | Constitution F preference | Formik, uncontrolled |
| **State** | React useState/Context | Constitution F preference | Redux (unless justified) |
| **UI Components** | shadcn/ui | Modern, accessible, Tailwind-based | Material-UI, Ant Design |
| **Icons** | Lucide React | Lightweight, tree-shakeable | Font Awesome, Material Icons |

### 3.3 Backend Stack (Constitution-Mandated)

| Component | Choice | Rationale | Alternatives Rejected |
|-----------|--------|-----------|----------------------|
| **Runtime** | Node.js 18+ | Constitution F mandate | Deno, Bun |
| **Framework** | Express.js 4.x | Constitution F mandate | Fastify, Koa, Hapi |
| **Database** | PostgreSQL 15+ | Constitution F mandate | MySQL, MongoDB, SQLite |
| **DB Driver** | pg 8.x | Constitution D mandate | pg-pool, Sequelize, Prisma, TypeORM |
| **Language** | TypeScript 5.x strict | Constitution F mandate | JavaScript-only |
| **Auth** | JWT + bcrypt | Constitution C mandate | Passport (unless justified) |
| **Validation** | Zod 3.x | Constitution F preference | Joi, Yup, class-validator |
| **Job Queue** | In-memory queue | Replit constraint, AR-005 | Bull (requires Redis), BullMQ |
| **File Upload** | Multer 1.x | Express ecosystem | Busboy, Formidable |
| **File Parsing** | Various libraries | Specific to format | Custom parsers |

**File Parsing Libraries:**
- CSV: papaparse 5.x
- Excel: xlsx 0.18.x
- JSON: Native JSON.parse

### 3.4 Development Stack

| Component | Choice | Rationale |
|-----------|--------|-----------|
| **Package Manager** | npm | Replit default |
| **Linting** | ESLint 8.x | Code quality |
| **Formatting** | Prettier 3.x | Code consistency |
| **Testing** | Jest + React Testing Library | Industry standard |

### 3.5 CHECKPOINT 2: Stack Validation

**Replit Compatibility:** ✅ All choices compatible
- No Docker/Kubernetes required
- No external services (Redis, S3, etc.)
- Single port deployment (5000)
- PostgreSQL managed by Replit

**Identified Concerns:**
1. **Job Queue:** No Redis means in-memory queue (see AR-005)
2. **Virus Scanning:** No ClamAV on Replit (see AR-006)
3. **File Storage:** Local filesystem ephemeral (see AR-012)
4. **External API:** Teamwork Desk integration (see AR-004, AR-018)

---

## 4. COMPONENT ARCHITECTURE

### 4.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────┐
│                  Client Browser                      │
│  React 18 + Vite + TanStack Query + Tailwind       │
└──────────────────┬──────────────────────────────────┘
                   │ HTTPS/WSS
                   │ /api/* REST endpoints
                   │
┌──────────────────▼──────────────────────────────────┐
│              Express.js Server                       │
│  ┌────────────────────────────────────────────────┐ │
│  │         API Routes Layer                       │ │
│  │  /api/auth, /api/projects, /api/sources, etc  │ │
│  └────────────┬───────────────────────────────────┘ │
│               │                                      │
│  ┌────────────▼───────────────────────────────────┐ │
│  │      Middleware Layer                          │ │
│  │  Auth, CORS, Rate Limiting, Validation, etc   │ │
│  └────────────┬───────────────────────────────────┘ │
│               │                                      │
│  ┌────────────▼───────────────────────────────────┐ │
│  │         Service Layer                          │ │
│  │  Business Logic, Processing Pipeline          │ │
│  └────────────┬───────────────────────────────────┘ │
│               │                                      │
│  ┌────────────▼───────────────────────────────────┐ │
│  │      Database Access Layer                     │ │
│  │  pg driver with parameterized queries         │ │
│  └────────────┬───────────────────────────────────┘ │
└───────────────┼──────────────────────────────────────┘
                │
┌───────────────▼──────────────────────────────────────┐
│         PostgreSQL Database (Replit)                 │
│  Users, Organizations, Projects, Sources, etc        │
└──────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│         Background Job Queue (In-Memory)             │
│  File parsing, PII detection, Schema normalization   │
│  Dataset generation, Quality filtering               │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│         External Services                            │
│  Teamwork Desk API (OAuth/API Key)                  │
└─────────────────────────────────────────────────────┘
```

### 4.2 Component Responsibilities

#### 4.2.1 Frontend Components

**Route Components (Pages):**
- **Auth Pages:** Login, Register, Password Reset Request
- **Dashboard:** Project overview, recent activity
- **Projects:** List, Create, View, Edit
- **Sources:** List, Add File, Add Teamwork Desk, Configure
- **Processing:** Configuration wizard, Status tracking
- **Datasets:** List, Preview, Download
- **Schemas:** Custom schema management
- **Organization:** Settings, Members, Invitations
- **Profile:** User settings

**Shared Components:**
- **Layout:** Header, Sidebar, Footer
- **Forms:** Validation, Error handling
- **Tables:** Sortable, Filterable, Paginated
- **Modals:** Confirmation, Forms
- **Status Indicators:** Processing progress, Health status
- **File Upload:** Drag-and-drop, Progress
- **Data Preview:** Table view, JSON view

#### 4.2.2 Backend Services

**Core Services:**
- **authService:** User authentication, JWT generation, Password reset
- **organizationService:** Organization CRUD, Member management
- **projectService:** Project CRUD, Multi-tenant isolation
- **sourceService:** Source CRUD, File uploads, API connections
- **processingService:** Job queue management, Pipeline orchestration
- **configurationService:** Configuration CRUD, Validation
- **piiDetectionService:** PII pattern scanning, Entity recognition
- **deIdentificationService:** PII masking, Anonymization
- **schemaNormalizationService:** Schema detection, Field mapping
- **qualityFilteringService:** Data quality scoring, Filtering
- **datasetService:** Dataset generation, Format conversion
- **teamworkDeskService:** API integration, OAuth flow

**Utility Services:**
- **fileParserService:** CSV, Excel, JSON parsing
- **schemaDetectorService:** Automatic schema inference
- **validationService:** Input validation, Business rules
- **encryptionService:** Token/API key encryption (ADR-SEC-002)

#### 4.2.3 Database Layer

**Direct SQL with pg driver (Constitution D):**
- Parameterized queries for all operations
- Transaction support for multi-step operations
- Connection pooling managed by Replit
- Schema migrations via custom scripts

**No ORM (Constitution D forbids Prisma/TypeORM):**
- Custom query builders for common patterns
- Type-safe query helpers with TypeScript
- Raw SQL for complex queries

---

## 5. SECURITY ARCHITECTURE

### 5.1 Authentication Flow

**Registration:**
1. User submits email, password, full name
2. Validate email format, password strength (min 8 chars, mix of types)
3. Hash password with bcrypt (salt rounds = 12)
4. Generate unique user ID with crypto.randomUUID()
5. Store user record
6. Generate JWT access token (15 min expiry)
7. Generate JWT refresh token (7 day expiry)
8. Return tokens and user profile

**Login:**
1. User submits email, password
2. Query user by email
3. Compare password hash with bcrypt.compare()
4. On success: Generate access + refresh tokens
5. Return tokens and user profile

**Token Management (Constitution C):**
- **Access Token:** JWT, 15 minute expiry, contains userId + organizationId
- **Refresh Token:** JWT, 7 day expiry, contains userId only
- **Token Storage:** Client stores in memory (no localStorage for security)
- **Token Signing:** HS256 algorithm with JWT_SECRET from Replit Secrets

**Refresh Flow:**
1. Client detects expired access token (401 response)
2. Client sends refresh token to /api/auth/refresh
3. Server validates refresh token
4. Server generates new access + refresh token pair
5. Client updates tokens

**Logout:**
1. Client discards tokens from memory
2. Optional: Server could maintain token blacklist (not in MVP)

**Password Reset:**
1. User requests reset via email
2. Generate reset token with crypto.randomBytes(32) (ADR-SEC-001)
3. Store hashed token in database with 1-hour expiry
4. Admin manually sends reset link (AR-013)
5. User clicks link, submits new password
6. Validate token, hash new password, update record

### 5.2 Authorization Model

**Role-Based Access Control (RBAC):**

**Roles:**
- **Owner:** Full access to organization, can manage members
- **Admin:** Full access to projects, cannot manage members
- **Member:** Can view and edit assigned projects
- **Viewer:** Read-only access to assigned projects

**Permission Matrix:**

| Resource | Owner | Admin | Member | Viewer |
|----------|-------|-------|--------|--------|
| Organization Settings | RW | R | R | R |
| Invite Members | Y | N | N | N |
| Remove Members | Y | N | N | N |
| Create Project | Y | Y | Y | N |
| Edit Own Project | Y | Y | Y | N |
| Edit Others' Project | Y | Y | N | N |
| Delete Project | Y | Y | Owner | N |
| View Project | Y | Y | Assigned | Assigned |
| Process Data | Y | Y | Y | N |
| Download Datasets | Y | Y | Y | Y |

**Authorization Enforcement:**
- Middleware checks JWT for userId + organizationId
- Service layer enforces role-based permissions
- Database queries include organizationId filter (multi-tenant isolation)

### 5.3 Multi-Tenant Isolation

**Organization-Level Isolation:**
- Every resource (projects, sources, datasets) has organizationId foreign key
- All queries include `WHERE organizationId = $1` filter
- Middleware extracts organizationId from JWT
- Service layer enforces tenant boundaries

**Isolation Enforcement:**
```typescript
// CRITICAL: All queries MUST include organizationId filter
const result = await db.query(
  'SELECT * FROM projects WHERE organization_id = $1 AND id = $2',
  [organizationId, projectId]
);
```

### 5.4 API Security

**Rate Limiting:**
- Per-IP: 100 requests per minute (general endpoints)
- Per-User: 30 requests per minute (authenticated endpoints)
- Per-User: 10 file uploads per hour

**CORS Configuration:**
- Production: Whitelist Replit domain only
- Development: Allow localhost:5000

**Security Headers (helmet middleware):**
- Content-Security-Policy
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- X-XSS-Protection: 1; mode=block
- Strict-Transport-Security: max-age=31536000

**Input Validation:**
- All request bodies validated with Zod schemas
- Path parameters validated with parseIntParam utility
- SQL injection prevention via parameterized queries
- XSS prevention via output sanitization

---

## 6. RESPONSE ENVELOPE SPECIFICATION

### 6.1 Success Response Envelope

**Standard Success (200 OK, 201 Created):**
```typescript
{
  "data": <payload>,
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Paginated Response (200 OK):**
```typescript
{
  "data": <array>,
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasMore": true
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**No Content (204 No Content):**
- No response body
- Used for DELETE operations, logout

### 6.2 Error Response Envelope

**Error Response (4xx, 5xx):**
```typescript
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request parameters",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ]
  }
}
```

**Error Codes:**
- `VALIDATION_ERROR` (400): Invalid input
- `UNAUTHORIZED` (401): Missing or invalid token
- `FORBIDDEN` (403): Insufficient permissions
- `NOT_FOUND` (404): Resource not found
- `CONFLICT` (409): Resource already exists
- `RATE_LIMIT_EXCEEDED` (429): Too many requests
- `INTERNAL_ERROR` (500): Server error
- `SERVICE_UNAVAILABLE` (503): External service unavailable

### 6.3 Response Helper Implementation

**Required Response Helpers (Agent 4 will specify, Agent 6 will implement):**

```typescript
// server/lib/response.ts
export function sendSuccess(res: Response, data: any) {
  return res.status(200).json({
    data,
    meta: { timestamp: new Date().toISOString() }
  });
}

export function sendCreated(res: Response, data: any) {
  return res.status(201).json({
    data,
    meta: { timestamp: new Date().toISOString() }
  });
}

export function sendPaginated(res: Response, data: any[], pagination: PaginationInfo) {
  return res.status(200).json({
    data,
    pagination,
    meta: { timestamp: new Date().toISOString() }
  });
}

export function sendNoContent(res: Response) {
  return res.status(204).send();
}
```

**CRITICAL:** No direct `res.json()` or `res.status().json()` calls in route handlers. All responses MUST use these helpers.

---

## 7. SENSITIVE DATA ENCRYPTION

### 7.1 Encryption Requirements

**Sensitive Data Requiring Encryption:**
1. Teamwork Desk API keys (stored in sources table)
2. Teamwork Desk OAuth refresh tokens (if implemented)
3. Password reset tokens (stored in password_reset_tokens table)

**Encryption Method:**
- Algorithm: AES-256-CBC
- Key: ENCRYPTION_KEY from Replit Secrets (32-byte hex string)
- IV: Random per-value with crypto.randomBytes(16)
- Storage: Base64-encoded `iv:encryptedData` format

### 7.2 Encryption Service Implementation

```typescript
// server/services/encryption.service.ts
import crypto from 'crypto';

const ALGORITHM = 'aes-256-cbc';
const KEY = Buffer.from(process.env.ENCRYPTION_KEY!, 'hex'); // 32 bytes

export function encrypt(plaintext: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
  let encrypted = cipher.update(plaintext, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return `${iv.toString('hex')}:${encrypted}`;
}

export function decrypt(ciphertext: string): string {
  const [ivHex, encryptedHex] = ciphertext.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
  let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
```

### 7.3 Usage Requirements

**When Storing Sensitive Data:**
```typescript
import { encrypt } from '../services/encryption.service';

// Store API key
const encryptedApiKey = encrypt(apiKey);
await db.query(
  'INSERT INTO sources (teamwork_api_key, ...) VALUES ($1, ...)',
  [encryptedApiKey, ...]
);
```

**When Reading Sensitive Data:**
```typescript
import { decrypt } from '../services/encryption.service';

// Read API key
const result = await db.query('SELECT teamwork_api_key FROM sources WHERE id = $1', [sourceId]);
const apiKey = decrypt(result.rows[0].teamwork_api_key);
```

**CRITICAL:** Never log or return decrypted sensitive data in API responses.

---

## 8. FILE UPLOAD SECURITY

### 8.1 File Upload Requirements

**Size Limits (per Constitution v4.0):**
- CSV/Excel files: 50MB max
- Documents (PDF, TXT): 25MB max
- Images: 10MB max

**MIME Type Whitelist:**
- CSV: `text/csv`, `application/vnd.ms-excel`
- Excel: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`, `application/vnd.ms-excel`
- JSON: `application/json`

**File Upload Flow:**
1. Client selects file
2. Client-side validation: size, extension
3. Multer middleware on server: size limit, MIME type check
4. Stream file to disk (for large files)
5. Parse file header (magic number validation recommended but optional for MVP)
6. Store file path in database
7. Queue parsing job

**Multer Configuration:**
```typescript
// server/middleware/upload.ts
import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueId = crypto.randomUUID();
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueId}${ext}`);
  }
});

const fileFilter = (req: any, file: any, cb: any) => {
  const allowedMimes = [
    'text/csv',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/json'
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB
  }
});
```

### 8.2 Virus Scanning

**Status:** NOT IMPLEMENTED in MVP (see AR-006)

**Reasoning:**
- ClamAV not available on Replit
- File uploads limited to data files (CSV, Excel, JSON)
- MIME type and extension validation provides basic protection
- Post-MVP: Consider external scanning service if needed

**Alternative Mitigations:**
- Strict MIME type whitelist
- File size limits
- Sandboxed parsing (no code execution)
- User education

---

## 9. ARCHITECTURE DECISION RECORDS

### ADR-001: Monolithic Architecture

**Status:** Accepted  
**Date:** 2026-01-29  
**Context:**

Replit deployment target requires single container deployment. Need to balance simplicity with scalability for 100-500 concurrent users processing up to 100,000 records.

**Decision:**

Use monolithic architecture with single Express.js server serving both API and static frontend files.

**Alternatives Considered:**
1. **Microservices:** Replit doesn't support multi-container deployments. Would require external orchestration. REJECTED.
2. **Serverless (AWS Lambda):** Exceeds budget, adds deployment complexity. REJECTED.
3. **Separate frontend/backend servers:** Replit single port limitation. Would require complex proxy setup. REJECTED.

**Consequences:**

**Gains:**
- Simple deployment to Replit
- Reduced operational complexity
- Fast development iteration
- Single process to monitor and debug
- No inter-service communication overhead

**Sacrifices:**
- Cannot independently scale frontend/backend
- All components share same Node.js event loop
- Harder to migrate to microservices later
- All team members work in same codebase

**Why This Trade-Off Fits:**
- MVP scale (100-500 users) well within monolithic capacity
- Small team benefits from single codebase
- Replit constraint makes this the only viable option
- Can refactor later if scaling needs arise

**Verification:**
```bash
# Verify single server architecture
grep -r "app.listen" server/ | wc -l # Should be 1
ls -d server/microservices 2>/dev/null && echo "FAIL: Microservices found" || echo "PASS"
```

---

### ADR-002: No ORM - Direct pg Driver

**Status:** Accepted  
**Date:** 2026-01-29  
**Context:**

Constitution D mandates pg driver, forbids Prisma, TypeORM, Sequelize, and other ORMs. Need database access pattern that's maintainable and type-safe.

**Decision:**

Use pg driver directly with custom query helpers and TypeScript type definitions.

**Alternatives Considered:**
1. **Prisma:** Provides excellent type safety and migrations. Constitution forbids. REJECTED.
2. **TypeORM:** Popular ORM with decorators. Constitution forbids. REJECTED.
3. **Sequelize:** Mature ORM with good PostgreSQL support. Constitution forbids. REJECTED.

**Consequences:**

**Gains:**
- Direct control over SQL queries
- No ORM abstraction overhead
- Explicit query optimization
- Constitution compliance
- Smaller dependency footprint

**Sacrifices:**
- Manual type definitions for query results
- Manual schema migrations
- More verbose query code
- No automatic query builder
- Potential for SQL injection if not careful

**Why This Trade-Off Fits:**
- Constitution requirement is non-negotiable
- Direct SQL gives full control for complex queries
- Team has SQL expertise
- TypeScript provides type safety at application layer

**Implementation Pattern:**
```typescript
// server/db/query-helpers.ts
export async function findOne<T>(
  table: string,
  conditions: Record<string, any>
): Promise<T | null> {
  const keys = Object.keys(conditions);
  const values = Object.values(conditions);
  const whereClause = keys.map((k, i) => `${k} = $${i + 1}`).join(' AND ');
  
  const result = await db.query(
    `SELECT * FROM ${table} WHERE ${whereClause} LIMIT 1`,
    values
  );
  
  return result.rows[0] || null;
}
```

**Verification:**
```bash
# Verify no ORM imports
grep -r "import.*from.*['\"]prisma" server/ && echo "FAIL: Prisma found" || echo "PASS: No Prisma"
grep -r "import.*from.*['\"]typeorm" server/ && echo "FAIL: TypeORM found" || echo "PASS: No TypeORM"
grep -r "import.*from.*['\"]sequelize" server/ && echo "FAIL: Sequelize found" || echo "PASS: No Sequelize"
grep -r "import.*from.*['\"]pg['\"]" server/ | wc -l # Should be > 0
```

---

### ADR-003: In-Memory Job Queue

**Status:** Accepted  
**Date:** 2026-01-29  
**Context:**

Need background job processing for file parsing, PII detection, and dataset generation. Typical solution is Bull (Redis-based), but Redis conflicts with Replit Redis on port 6379 (see AR-005).

**Decision:**

Implement in-memory job queue with simple Node.js queue and worker pattern.

**Alternatives Considered:**
1. **Bull (Redis-based):** Best-in-class job queue. Replit Redis port conflict. REJECTED.
2. **BullMQ (Redis-based):** Modern Bull successor. Same Redis port conflict. REJECTED.
3. **PostgreSQL-based queue (pg-boss):** Uses database as queue. Adds DB load, less efficient. CONSIDERED but in-memory simpler for MVP.
4. **External Redis (Upstash, Redis Cloud):** Adds cost, external dependency. Exceeds budget. REJECTED.

**Consequences:**

**Gains:**
- No Redis dependency or port conflicts
- Simple implementation
- Fast job execution (in-memory)
- No external services
- Easy debugging

**Sacrifices:**
- Jobs lost on server restart (no persistence)
- No job history or retry across restarts
- No distributed processing
- Memory limits for queue size
- No advanced features (priority, scheduling)

**Why This Trade-Off Fits:**
- MVP doesn't require job persistence across restarts
- Single server deployment (no distributed workers needed)
- Processing jobs complete within minutes
- Users can retry failed jobs manually
- Can migrate to persistent queue post-MVP if needed

**Implementation Pattern:**
```typescript
// server/lib/job-queue.ts
class JobQueue {
  private queue: Array<Job> = [];
  private processing = false;
  private concurrency = 3;

  async addJob(type: string, payload: any): Promise<string> {
    const jobId = crypto.randomUUID();
    this.queue.push({ id: jobId, type, payload, status: 'pending' });
    this.processQueue();
    return jobId;
  }

  private async processQueue() {
    if (this.processing) return;
    this.processing = true;

    while (this.queue.length > 0) {
      const job = this.queue.shift()!;
      await this.executeJob(job);
    }

    this.processing = false;
  }

  private async executeJob(job: Job) {
    // Job execution logic
  }
}

export const jobQueue = new JobQueue();
```

**Verification:**
```bash
# Verify in-memory queue, no Redis
grep -r "import.*bull" server/ && echo "FAIL: Bull found" || echo "PASS: No Bull"
grep -r "redis.createClient" server/ && echo "FAIL: Redis found" || echo "PASS: No Redis"
grep -r "class.*JobQueue" server/lib/ | wc -l # Should be >= 1
```

---

### ADR-004: Teamwork Desk API Integration

**Status:** Accepted  
**Date:** 2026-01-29  
**Context:**

PRD requires Teamwork Desk API connector for pulling support ticket data. Need to determine authentication method, rate limits, and error handling.

**Decision:**

Use Teamwork Desk API with API key authentication (stored encrypted per ADR-SEC-002).

**Alternatives Considered:**
1. **OAuth 2.0:** More secure, but complex setup. Teamwork Desk supports API keys. API keys simpler for MVP. REJECTED for MVP.
2. **Webhook-based:** Teamwork pushes data. Requires public endpoint, more complex. REJECTED.

**Consequences:**

**Gains:**
- Simple integration
- User provides their own API key
- No OAuth flow complexity
- Direct API access

**Sacrifices:**
- API keys less secure than OAuth
- User must generate API key manually
- API key rotation requires manual update

**Why This Trade-Off Fits:**
- MVP simplicity priority
- Teamwork Desk supports API keys
- API keys encrypted at rest (ADR-SEC-002)
- Can add OAuth in post-MVP

**Implementation Details:**
- API Endpoint: `https://{{site}}.teamwork.com/desk/v1/`
- Authentication: `Authorization: Bearer {{api_key}}`
- Rate Limits: 180 requests per minute per API key
- Endpoints: `/tickets.json`, `/customers.json`

**Unresolved (AR-018):**
- Exact Teamwork Desk rate limits need verification
- Pagination strategy needs confirmation
- Error codes need documentation

**Verification:**
```bash
# Verify Teamwork Desk service exists
[ -f "server/services/teamwork-desk.service.ts" ] || echo "FAIL: Service missing"
grep -r "teamwork.com/desk" server/services/ | wc -l # Should be > 0
```

---

### ADR-005: JWT Token Configuration

**Status:** Accepted  
**Date:** 2026-01-29  
**Context:**

Constitution C mandates JWT authentication. Need to define token expiry, refresh strategy, and storage.

**Decision:**

Use dual-token system with short-lived access tokens and longer-lived refresh tokens.

**Token Configuration:**
- **Access Token:** 15 minute expiry, contains `{ userId, organizationId, role }`
- **Refresh Token:** 7 day expiry, contains `{ userId }`
- **Algorithm:** HS256 (HMAC with SHA-256)
- **Secret:** JWT_SECRET from Replit Secrets (min 32 characters)
- **Client Storage:** Memory only (no localStorage/sessionStorage)

**Alternatives Considered:**
1. **Long-lived access token (24 hours):** Less secure, no refresh flow. REJECTED.
2. **Session-based auth:** Requires server-side session storage. JWT preferred for stateless API. REJECTED.
3. **OAuth 2.0 provider (Auth0):** Adds external dependency, cost. Overkill for MVP. REJECTED.

**Consequences:**

**Gains:**
- Stateless authentication
- Short access token window limits exposure
- Refresh tokens allow persistent sessions
- No server-side session storage

**Sacrifices:**
- Tokens can't be invalidated (no blacklist in MVP)
- Logout only clears client-side tokens
- Compromised refresh token valid until expiry

**Why This Trade-Off Fits:**
- Standard JWT pattern
- 15 min access token balances security and UX
- 7 day refresh token allows "remember me" experience
- Can add token blacklist post-MVP if needed

**Implementation:**
```typescript
// server/lib/jwt.ts
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET!;

export function generateAccessToken(userId: number, organizationId: number, role: string) {
  return jwt.sign(
    { userId, organizationId, role },
    JWT_SECRET,
    { expiresIn: '15m' }
  );
}

export function generateRefreshToken(userId: number) {
  return jwt.sign(
    { userId },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token: string): any {
  return jwt.verify(token, JWT_SECRET);
}
```

**Verification:**
```bash
# Verify JWT configuration
grep -r "expiresIn.*15m" server/lib/jwt.ts | wc -l # Should be >= 1
grep -r "expiresIn.*7d" server/lib/jwt.ts | wc -l # Should be >= 1
grep -r "process.env.JWT_SECRET" server/ | wc -l # Should be > 0
```

---

### ADR-006: Response Envelope Design

**Status:** Accepted  
**Date:** 2026-01-29  
**Context:**

Need consistent API response format for success and error cases. Frontend needs predictable structure for TanStack Query integration.

**Decision:**

Use standardized response envelopes per Section 6 of this document.

**Success Envelope:**
```typescript
{ data: any, meta: { timestamp: string } }
```

**Paginated Envelope:**
```typescript
{ data: any[], pagination: {...}, meta: { timestamp: string } }
```

**Error Envelope:**
```typescript
{ error: { code: string, message: string, details?: any[] } }
```

**Alternatives Considered:**
1. **JSON:API spec:** Too heavy for this use case. REJECTED.
2. **GraphQL:** Different paradigm, Constitution requires REST. REJECTED.
3. **Plain responses (no envelope):** Inconsistent, harder to parse. REJECTED.

**Consequences:**

**Gains:**
- Predictable response structure
- Easy error handling in frontend
- Consistent pagination across endpoints
- Timestamp on all responses

**Sacrifices:**
- Extra wrapper layer
- Slightly more verbose responses

**Why This Trade-Off Fits:**
- Industry standard pattern
- TanStack Query works well with envelopes
- Clear separation of data, metadata, errors

**Implementation:**

All responses MUST use helper functions from `server/lib/response.ts` (see Section 6.3).

**CRITICAL:** No direct `res.json()` calls in route handlers.

**Verification:**
```bash
# Verify response helpers exist
[ -f "server/lib/response.ts" ] || echo "FAIL: response.ts missing"
grep -r "sendSuccess\|sendCreated\|sendPaginated\|sendNoContent" server/lib/response.ts | wc -l # Should be >= 4

# Verify no direct res.json() in routes
grep -r "res\.json\|res\.status.*\.json" server/routes/ && echo "FAIL: Direct res.json found" || echo "PASS"
```

---

### ADR-007: Multi-Tenant Isolation Strategy

**Status:** Accepted  
**Date:** 2026-01-29  
**Context:**

PRD requires multi-tenant architecture with organization-level isolation. Need to prevent data leakage between organizations.

**Decision:**

Enforce multi-tenant isolation at query level with mandatory organizationId filters.

**Implementation:**
1. JWT contains `organizationId` claim
2. Middleware extracts `organizationId` from JWT
3. All database queries include `WHERE organization_id = $1` filter
4. Service layer enforces tenant boundaries
5. No shared resources between organizations

**Alternatives Considered:**
1. **Database per tenant:** Too many databases, complex management. REJECTED.
2. **Schema per tenant:** Better than separate DBs but still complex. REJECTED.
3. **Row-level security (RLS):** PostgreSQL RLS policies. Good but adds complexity. Query-level simpler for MVP.

**Consequences:**

**Gains:**
- Strong tenant isolation
- Simple to implement and understand
- Single database to manage
- Explicit isolation in queries

**Sacrifices:**
- Must remember organizationId in every query
- No database-level enforcement (relies on application code)
- Potential for bugs if filter forgotten

**Why This Trade-Off Fits:**
- Explicit is better than implicit
- TypeScript types help prevent filter omission
- Code review catches missing filters
- Standard multi-tenant pattern

**Query Helper Pattern:**
```typescript
// CRITICAL: Helper function ensures organizationId always included
export async function findByOrganization<T>(
  table: string,
  organizationId: number,
  additionalConditions?: Record<string, any>
): Promise<T[]> {
  const conditions = { organization_id: organizationId, ...additionalConditions };
  // Query building logic
}
```

**Verification:**
```bash
# Verify organizationId in JWT payload
grep -r "organizationId" server/lib/jwt.ts | wc -l # Should be > 0

# Verify query helpers include organizationId
grep -r "organization_id.*=" server/db/ | wc -l # Should be > 0
```

---

### ADR-008: File Storage Strategy

**Status:** Accepted  
**Date:** 2026-01-29  
**Context:**

Need to store uploaded files and generated datasets. Replit has ephemeral filesystem. Files lost on container restart.

**Decision:**

Store files on Replit's ephemeral filesystem with paths in database. Accept file loss on restart.

**Rationale:**
- MVP prioritizes simplicity
- Users can re-upload files if lost
- File upload flow is quick (< 5 min target)
- External storage (S3, Cloudflare R2) exceeds budget

**Alternatives Considered:**
1. **AWS S3:** Reliable, persistent. Adds cost ($0.023/GB/month + transfer). Exceeds budget. REJECTED for MVP.
2. **Cloudflare R2:** Cheaper than S3. Still adds cost and complexity. REJECTED for MVP.
3. **Database storage (bytea):** 50MB files in database poor performance. REJECTED.

**Consequences:**

**Gains:**
- No external services
- No additional costs
- Simple implementation
- Fast local file access

**Sacrifices:**
- Files lost on Replit restart
- No file backups
- No CDN for downloads
- Disk space limited

**Why This Trade-Off Fits:**
- MVP budget constraint
- Users understand alpha/beta limitations
- Re-upload path is fast (< 5 min)
- Can migrate to S3 post-MVP

**Migration Path (Post-MVP):**
- Add S3/R2 configuration
- Update file upload to store in S3
- Keep database paths (change to S3 URLs)
- Migrate existing files to S3

**Verification:**
```bash
# Verify uploads directory exists
[ -d "uploads/" ] || echo "FAIL: uploads/ directory missing"

# Verify no S3 imports
grep -r "import.*aws-sdk\|import.*@aws-sdk" server/ && echo "FAIL: AWS SDK found" || echo "PASS"
```

---

### ADR-009: Soft Delete Pattern

**Status:** Accepted  
**Date:** 2026-01-29  
**Context:**

PRD requires 30-day retention for projects and datasets. Need soft delete strategy.

**Decision:**

Implement soft delete with `deleted_at` timestamp column on projects, sources, datasets tables.

**Implementation:**
1. Add `deleted_at TIMESTAMP NULL` to tables
2. DELETE operations set `deleted_at = NOW()`
3. SELECT queries add `WHERE deleted_at IS NULL` filter
4. Cron job purges records where `deleted_at < NOW() - INTERVAL '30 days'`

**Alternatives Considered:**
1. **Hard delete immediately:** No recovery possible. User error risk. REJECTED.
2. **Archive table pattern:** Separate tables for deleted records. More complex. REJECTED.
3. **Status column (active/deleted):** Works but timestamp more flexible. REJECTED.

**Consequences:**

**Gains:**
- Accidental delete recovery
- Compliance with 30-day retention
- Audit trail of deletions
- Simple implementation

**Sacrifices:**
- Must remember `deleted_at IS NULL` filter
- Soft deleted records count toward disk space
- Need cleanup job

**Why This Trade-Off Fits:**
- Industry standard pattern
- PRD explicitly requires 30-day retention
- Query helper can enforce filter

**Query Helper:**
```typescript
export async function findActive<T>(
  table: string,
  conditions: Record<string, any>
): Promise<T[]> {
  // Always includes: deleted_at IS NULL
}
```

**Verification:**
```bash
# Verify deleted_at columns in schema
grep -r "deleted_at" server/db/migrations/ | wc -l # Should be >= 3 (projects, sources, datasets)

# Verify soft delete in queries
grep -r "deleted_at IS NULL" server/ | wc -l # Should be > 0
```

---

### ADR-010: Processing Pipeline Architecture

**Status:** Accepted  
**Date:** 2026-01-29  
**Context:**

Data processing involves multiple stages: parsing, PII detection, de-identification, schema normalization, quality filtering, dataset generation. Need clear pipeline architecture.

**Decision:**

Implement staged processing pipeline with job queue orchestration.

**Processing Stages:**
1. **File Parsing:** Extract raw records from uploaded file
2. **PII Detection:** Scan records for sensitive data patterns
3. **De-Identification:** Apply masking/anonymization per configuration
4. **Schema Normalization:** Map source schema to target schema
5. **Quality Filtering:** Apply quality rules, filter low-quality records
6. **Dataset Generation:** Format output as JSONL, Q&A pairs, etc.

**Pipeline Flow:**
```
Source File
    |
    v
[Parse Job] --> Raw Records in Memory
    |
    v
[PII Detection Job] --> PII Report
    |
    v
User Configures De-Identification
    |
    v
[Processing Job] --> De-Identified Records
    |
    v
[Schema Normalization Job] --> Normalized Records
    |
    v
[Quality Filtering Job] --> Filtered Records
    |
    v
[Dataset Generation Job] --> Output File
```

**Alternatives Considered:**
1. **Single monolithic processing job:** Simpler but less flexible. Hard to retry individual stages. REJECTED.
2. **Real-time streaming:** Complex, requires message bus. Overkill for batch processing. REJECTED.
3. **External ETL tool (Apache Airflow):** Too heavy, requires external service. REJECTED.

**Consequences:**

**Gains:**
- Clear separation of concerns
- Individual stage retry capability
- Progress tracking per stage
- Flexible configuration between stages

**Sacrifices:**
- More complex orchestration
- Inter-stage data passing
- Multiple job queue entries

**Why This Trade-Off Fits:**
- Each stage has distinct logic
- User configures between stages
- Retry flexibility important
- Clear progress indicators

**Verification:**
```bash
# Verify processing services exist
[ -f "server/services/file-parser.service.ts" ] || echo "FAIL: file-parser missing"
[ -f "server/services/pii-detection.service.ts" ] || echo "FAIL: pii-detection missing"
[ -f "server/services/de-identification.service.ts" ] || echo "FAIL: de-identification missing"
[ -f "server/services/schema-normalization.service.ts" ] || echo "FAIL: schema-normalization missing"
[ -f "server/services/quality-filtering.service.ts" ] || echo "FAIL: quality-filtering missing"
[ -f "server/services/dataset-generation.service.ts" ] || echo "FAIL: dataset-generation missing"
```

---

### ADR-011: Cryptographic Randomness for Security

**Status:** Accepted  
**Date:** 2026-01-29  
**Context:**

Constitution C mandates crypto.randomBytes() for all security-sensitive random values. Need to identify use cases and prevent Math.random().

**Decision:**

Use crypto.randomUUID() for IDs and crypto.randomBytes() for tokens.

**Use Cases:**
1. User IDs: `crypto.randomUUID()`
2. Project IDs: `crypto.randomUUID()`
3. File upload filenames: `crypto.randomUUID()`
4. Password reset tokens: `crypto.randomBytes(32).toString('hex')`
5. Session tokens (if added): `crypto.randomBytes(32).toString('hex')`
6. Encryption IVs: `crypto.randomBytes(16)`

**Forbidden:**
- ❌ `Math.random()` for any ID or token generation
- ❌ Timestamp-based IDs (predictable)
- ❌ Auto-increment IDs exposed in URLs

**Consequences:**

**Gains:**
- Cryptographically secure random values
- No token prediction attacks
- No session hijacking via weak IDs
- Constitution compliance

**Sacrifices:**
- Slightly slower than Math.random() (negligible)
- UUIDs larger than integers (storage)

**Why This Trade-Off Fits:**
- Security is non-negotiable
- UUIDs standard in web applications
- Performance impact negligible

**Verification:**
```bash
# Verify no Math.random() in server code
grep -r "Math\.random()" server/ && echo "FAIL: Math.random found" || echo "PASS: No Math.random"

# Verify crypto usage
grep -r "crypto\.randomUUID\|crypto\.randomBytes" server/ | wc -l # Should be > 0
```

---

### ADR-SEC-001: Cryptographic Random Password Reset Tokens

**Status:** Accepted  
**Date:** 2026-01-29  
**Context:**

Per Constitution C, password reset tokens must use cryptographic randomness to prevent token prediction and brute force attacks.

**Decision:**

Generate password reset tokens with `crypto.randomBytes(32).toString('hex')`.

**Implementation:**
```typescript
import crypto from 'crypto';

export function generatePasswordResetToken(): string {
  return crypto.randomBytes(32).toString('hex'); // 64-char hex string
}
```

**Token Storage:**
- Hash token with bcrypt before storing in database
- Store hashed token with 1-hour expiry
- One-time use only (delete after use or expiry)

**Alternatives Considered:**
1. **Math.random():** Not cryptographically secure. FORBIDDEN by Constitution.
2. **Timestamp-based:** Predictable. REJECTED.
3. **UUID:** Shorter (32 chars), but 64-char hex provides more entropy. UUID acceptable if preferred.

**Consequences:**

**Gains:**
- 256-bit entropy prevents brute force
- No token prediction attacks
- Constitution compliance

**Sacrifices:**
- Longer token in URL (64 chars)

**Verification:**
```bash
# Verify crypto.randomBytes for reset tokens
grep -r "generatePasswordResetToken" server/ | wc -l # Should be > 0
grep -r "crypto\.randomBytes(32)" server/services/auth.service.ts | wc -l # Should be >= 1
```

---

### ADR-SEC-002: Sensitive Data Encryption

**Status:** Accepted  
**Date:** 2026-01-29  
**Context:**

Per Constitution audit patterns, third-party API keys and OAuth tokens must be encrypted at rest.

**Decision:**

Encrypt Teamwork Desk API keys using AES-256-CBC with random IV per Section 7 of this document.

**Encrypted Fields:**
- `sources.teamwork_api_key` (TEXT column storing `iv:ciphertext` format)
- `password_reset_tokens.token_hash` (already hashed with bcrypt, not encrypted)

**Implementation:**

See Section 7.2 for complete encryption service implementation.

**Alternatives Considered:**
1. **Database-level encryption:** Requires PostgreSQL extensions, complex. REJECTED.
2. **HashiCorp Vault:** External service, exceeds budget. REJECTED.
3. **No encryption (plain text):** Violates Constitution. FORBIDDEN.

**Consequences:**

**Gains:**
- API keys protected at rest
- Breach doesn't expose keys directly
- Constitution compliance

**Sacrifices:**
- Encryption/decryption overhead
- Cannot query encrypted fields
- Key management complexity

**Why This Trade-Off Fits:**
- Security requirement non-negotiable
- Small number of encrypted fields
- Performance impact minimal

**Verification:**
```bash
# Verify encryption service exists
[ -f "server/services/encryption.service.ts" ] || echo "FAIL: encryption service missing"

# Verify encryption usage for API keys
grep -r "encrypt(" server/services/teamwork-desk.service.ts | wc -l # Should be > 0
```

---

### ADR-NET-001: Network Binding Addresses

**Status:** Accepted  
**Date:** 2026-01-29  
**Context:**

Per Constitution C v4.3, explicit IPv4/IPv6 binding addresses required to prevent ECONNREFUSED errors.

**Decision:**

Use IPv4-explicit binding addresses for all servers.

**Binding Configuration:**
- **Frontend (Vite dev server):** Bind to `0.0.0.0:5000` for external access
- **Backend (Express):**
  - Development: Bind to `127.0.0.1:3001` (IPv4 explicit for Vite proxy compatibility)
  - Production: Bind to `0.0.0.0:5000` (Replit reverse proxy access)

**FORBIDDEN:** Binding to `"localhost"` (causes IPv6/IPv4 protocol mismatch)

**Vite Configuration:**
```typescript
// vite.config.ts
export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5000,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true
      }
    }
  }
});
```

**Express Configuration:**
```typescript
// server/index.ts
const HOST = process.env.NODE_ENV === 'production' 
  ? '0.0.0.0' 
  : '127.0.0.1';
const PORT = process.env.PORT || 3001;

app.listen(PORT, HOST, () => {
  console.log(`Server listening on ${HOST}:${PORT}`);
});
```

**Consequences:**

**Gains:**
- No ECONNREFUSED errors in development
- Explicit IPv4/IPv6 protocol choice
- Vite proxy works reliably
- Constitution compliance

**Sacrifices:**
- Must configure binding explicitly
- Cannot use convenient "localhost" string

**Verification:**
```bash
# Verify no "localhost" binding
grep -r "listen.*['\"]localhost['\"]" server/ && echo "FAIL: localhost binding found" || echo "PASS"

# Verify IPv4 explicit in development
grep -r "127\.0\.0\.1" server/index.ts | wc -l # Should be >= 1
grep -r "0\.0\.0\.0" server/index.ts | wc -l # Should be >= 1
```

---

### ADR-FILE-001: File Upload Size Limits

**Status:** Accepted  
**Date:** 2026-01-29  
**Context:**

Per Constitution v4.0 file upload security requirements, explicit size limits prevent DoS attacks.

**Decision:**

Enforce file size limits per file type:
- CSV/Excel: 50MB max
- Documents (PDF, TXT): 25MB max
- Images: 10MB max

**Implementation:**

See Section 8.1 for complete Multer configuration.

**Alternatives Considered:**
1. **No size limits:** DoS attack risk. REJECTED.
2. **Uniform 25MB limit:** Too restrictive for large datasets. REJECTED.
3. **100MB limit:** Too generous, server memory risk. REJECTED.

**Consequences:**

**Gains:**
- DoS attack prevention
- Server memory protection
- Clear user expectations

**Sacrifices:**
- Users with 50MB+ files must split
- Rejecting legitimate large files

**Why This Trade-Off Fits:**
- 50MB covers 99% of business datasets
- Constitution requirement
- Server resource protection

**Verification:**
```bash
# Verify Multer size limits
grep -r "limits.*fileSize.*50.*1024.*1024" server/middleware/upload.ts | wc -l # Should be >= 1
```

---

## 10. INTEGRATION ARCHITECTURE

### 10.1 Teamwork Desk Integration

**Integration Type:** REST API client  
**Authentication:** API Key (stored encrypted)  
**Base URL:** `https://{{site}}.teamwork.com/desk/v1/`

**Key Endpoints:**
1. **GET /tickets.json** - List support tickets
2. **GET /tickets/{id}.json** - Get ticket details
3. **GET /customers.json** - List customers

**Request Pattern:**
```typescript
// server/services/teamwork-desk.service.ts
import axios from 'axios';
import { decrypt } from './encryption.service';

export class TeamworkDeskService {
  async fetchTickets(sourceId: number): Promise<Ticket[]> {
    // Get encrypted API key from database
    const source = await db.query(
      'SELECT teamwork_api_key, teamwork_site FROM sources WHERE id = $1',
      [sourceId]
    );
    
    const apiKey = decrypt(source.rows[0].teamwork_api_key);
    const site = source.rows[0].teamwork_site;
    
    const response = await axios.get(
      `https://${site}.teamwork.com/desk/v1/tickets.json`,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        params: {
          page: 1,
          pageSize: 100
        }
      }
    );
    
    return response.data.tickets;
  }
}
```

**Rate Limiting (AR-018):**
- Assumption: 180 requests per minute per API key
- Implementation: Add rate limiting to prevent 429 errors
- Backoff strategy: Exponential backoff on 429 responses

**Error Handling:**
- 401: Invalid API key -> Notify user
- 429: Rate limit -> Exponential backoff retry
- 500: Teamwork error -> Retry with backoff
- Network error: Retry with backoff

**Pagination:**
- Teamwork Desk uses page-based pagination
- Fetch all pages for complete dataset
- Store last sync timestamp for incremental updates (post-MVP)

**Failure Mode:**
- If Teamwork Desk is down, queue retry job
- Show user clear error message
- Allow retry from UI

### 10.2 External Service Summary

| Service | Type | Required | Cost | Failure Impact | Mitigation |
|---------|------|----------|------|---------------|------------|
| Teamwork Desk API | Optional | No | Free (user's account) | Source unavailable | User can use file upload instead |
| Replit PostgreSQL | Required | Yes | Free (Replit plan) | App unusable | None - platform dependency |
| Replit Secrets | Required | Yes | Free (Replit plan) | App unusable | None - platform dependency |

---

## 11. MACHINE-READABLE ARCHITECTURAL DECISIONS

### 11.1 Purpose

This section generates `architectural-decisions.json` for consumption by Agent 6 (Implementation Orchestrator) and Gate #53 validation.

**Why This Matters:**
- Prevents implicit defaults that cause 10-15% of architectural inconsistency issues
- Forces explicit choices at decision fork points
- Agent 6 validates implementation matches decisions
- Gate #53 enforces mandatory decisions present

**Common Fork Points Requiring Explicit Decisions:**
1. Authentication mechanism (JWT vs sessions)
2. Multi-tenant enforcement (middleware vs query helpers)
3. Soft delete policy (global vs per-query)
4. File upload strategy (local vs S3 vs stream)
5. Error handling (structured codes)
6. Logging (JSON structured)

### 11.2 JSON Output

```json
{
  "version": "1.0",
  "generatedAt": "2026-01-29T12:00:00.000Z",
  "applicationName": "Foundry",
  "decisions": {
    "authentication": {
      "selectedOption": "JWT with refresh tokens",
      "alternatives": ["Session-based", "OAuth provider (Auth0)"],
      "rationale": "Stateless authentication, Constitution C mandates JWT, dual-token for security",
      "adrId": "ADR-005",
      "implementation": {
        "accessTokenExpiry": "15m",
        "refreshTokenExpiry": "7d",
        "algorithm": "HS256",
        "secretSource": "JWT_SECRET from Replit Secrets"
      }
    },
    "multiTenant": {
      "selectedOption": "Query-level enforcement with organizationId filter",
      "alternatives": ["Database per tenant", "Schema per tenant", "Row-level security (RLS)"],
      "rationale": "Simple to implement, explicit isolation, single database management",
      "adrId": "ADR-007",
      "implementation": {
        "jwtClaim": "organizationId",
        "queryPattern": "WHERE organization_id = $1",
        "helperFunction": "findByOrganization<T>"
      }
    },
    "softDelete": {
      "selectedOption": "Timestamp-based soft delete with 30-day retention",
      "alternatives": ["Hard delete", "Archive table", "Status column"],
      "rationale": "PRD requires 30-day retention, accidental delete recovery, audit trail",
      "adrId": "ADR-009",
      "implementation": {
        "columnName": "deleted_at",
        "columnType": "TIMESTAMP NULL",
        "queryFilter": "WHERE deleted_at IS NULL",
        "purgeInterval": "30 days",
        "affectedTables": ["projects", "sources", "datasets"]
      }
    },
    "fileUpload": {
      "selectedOption": "Local filesystem with Multer streaming",
      "alternatives": ["AWS S3", "Cloudflare R2", "Database bytea"],
      "rationale": "MVP budget constraint, ephemeral filesystem acceptable, can migrate post-MVP",
      "adrId": "ADR-008",
      "implementation": {
        "uploadDirectory": "uploads/",
        "filenamePattern": "crypto.randomUUID() + extension",
        "sizeLimits": {
          "csv": "50MB",
          "excel": "50MB",
          "documents": "25MB",
          "images": "10MB"
        },
        "mimeTypeWhitelist": [
          "text/csv",
          "application/vnd.ms-excel",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "application/json"
        ]
      }
    },
    "errorHandling": {
      "selectedOption": "Structured error codes with consistent envelope",
      "alternatives": ["Plain text messages", "HTTP status only"],
      "rationale": "Predictable error handling, frontend can map codes to UI, consistent format",
      "adrId": "ADR-006",
      "implementation": {
        "errorEnvelope": "{ error: { code, message, details? } }",
        "errorCodes": [
          "VALIDATION_ERROR",
          "UNAUTHORIZED",
          "FORBIDDEN",
          "NOT_FOUND",
          "CONFLICT",
          "RATE_LIMIT_EXCEEDED",
          "INTERNAL_ERROR",
          "SERVICE_UNAVAILABLE"
        ],
        "helperLocation": "server/lib/response.ts"
      }
    },
    "logging": {
      "selectedOption": "Structured JSON logging with winston",
      "alternatives": ["console.log", "morgan only", "External service (Loggly)"],
      "rationale": "Parseable logs, different log levels, no console.log in production",
      "adrId": "N/A - Implementation detail",
      "implementation": {
        "library": "winston",
        "format": "JSON",
        "levels": ["error", "warn", "info", "debug"],
        "transports": ["Console", "File (error.log)"]
      }
    },
    "jobQueue": {
      "selectedOption": "In-memory queue with Node.js",
      "alternatives": ["Bull (Redis)", "BullMQ (Redis)", "pg-boss (PostgreSQL)", "External Redis"],
      "rationale": "No Redis on Replit (port conflict), in-memory sufficient for MVP, no persistence needed",
      "adrId": "ADR-003",
      "implementation": {
        "queueType": "in-memory",
        "concurrency": 3,
        "persistenceOnRestart": false,
        "location": "server/lib/job-queue.ts"
      }
    },
    "databaseDriver": {
      "selectedOption": "pg (node-postgres)",
      "alternatives": ["Prisma", "TypeORM", "Sequelize"],
      "rationale": "Constitution D mandates pg driver, no ORM allowed",
      "adrId": "ADR-002",
      "implementation": {
        "driver": "pg",
        "connectionPattern": "DATABASE_URL from Replit Secrets",
        "queryPattern": "Parameterized queries with $1, $2, etc.",
        "helperLocation": "server/db/query-helpers.ts"
      }
    },
    "encryption": {
      "selectedOption": "AES-256-CBC with random IV",
      "alternatives": ["No encryption", "Database-level encryption", "HashiCorp Vault"],
      "rationale": "Constitution audit patterns require encryption, AES-256 standard, simple implementation",
      "adrId": "ADR-SEC-002",
      "implementation": {
        "algorithm": "aes-256-cbc",
        "keySource": "ENCRYPTION_KEY from Replit Secrets (32-byte hex)",
        "ivGeneration": "crypto.randomBytes(16)",
        "storageFormat": "iv:encryptedData (base64)",
        "encryptedFields": ["sources.teamwork_api_key"],
        "serviceLocation": "server/services/encryption.service.ts"
      }
    },
    "cryptographicRandomness": {
      "selectedOption": "crypto.randomUUID() and crypto.randomBytes()",
      "alternatives": ["Math.random()", "Timestamp-based", "Auto-increment IDs"],
      "rationale": "Constitution C mandates cryptographic randomness, prevents token prediction",
      "adrId": "ADR-011, ADR-SEC-001",
      "implementation": {
        "idGeneration": "crypto.randomUUID()",
        "tokenGeneration": "crypto.randomBytes(32).toString('hex')",
        "ivGeneration": "crypto.randomBytes(16)",
        "useCases": [
          "User IDs",
          "Project IDs",
          "File upload filenames",
          "Password reset tokens",
          "Encryption IVs"
        ]
      }
    },
    "networkBinding": {
      "selectedOption": "IPv4-explicit binding addresses",
      "alternatives": ["localhost binding", "IPv6 binding"],
      "rationale": "Constitution C v4.3 prevents ECONNREFUSED errors, Vite proxy compatibility",
      "adrId": "ADR-NET-001",
      "implementation": {
        "viteDev": "0.0.0.0:5000",
        "expressDev": "127.0.0.1:3001",
        "expressProduction": "0.0.0.0:5000",
        "forbiddenPattern": "localhost"
      }
    },
    "responseEnvelope": {
      "selectedOption": "Standardized envelope with response helpers",
      "alternatives": ["Plain responses", "JSON:API", "GraphQL"],
      "rationale": "Predictable structure, frontend parsing, consistent pagination",
      "adrId": "ADR-006",
      "implementation": {
        "successEnvelope": "{ data, meta: { timestamp } }",
        "paginatedEnvelope": "{ data, pagination, meta }",
        "errorEnvelope": "{ error: { code, message, details? } }",
        "helpers": ["sendSuccess", "sendCreated", "sendPaginated", "sendNoContent"],
        "helperLocation": "server/lib/response.ts",
        "forbiddenPattern": "res.json() or res.status().json() in routes"
      }
    }
  }
}
```

---

## 12. ARCHITECTURE VERIFICATION CHECKLIST

**Purpose:** Executable commands Claude Code runs to verify architectural decisions.

### 12.1 Database Driver Verification

**Command:**
```bash
# Verify pg driver, no ORM
grep -r "import.*from.*['\"]pg['\"]" server/ | wc -l # Should be > 0
grep -r "import.*from.*['\"]prisma" server/ && echo "FAIL: Prisma found" || echo "PASS: No Prisma"
grep -r "import.*from.*['\"]typeorm" server/ && echo "FAIL: TypeORM found" || echo "PASS: No TypeORM"
grep -r "import.*from.*['\"]sequelize" server/ && echo "FAIL: Sequelize found" || echo "PASS: No Sequelize"
```

**Expected Result:** `> 0` pg imports, zero ORM imports

### 12.2 Response Envelope Verification

**Command:**
```bash
# Verify response helpers exist
[ -f "server/lib/response.ts" ] && echo "PASS: response.ts exists" || echo "FAIL: response.ts missing"

# Verify no direct res.json() in routes
grep -r "res\.json\|res\.status.*\.json" server/routes/ && echo "FAIL: Direct res.json found" || echo "PASS: No direct res.json"

# Verify helper usage
grep -r "sendSuccess\|sendCreated\|sendPaginated\|sendNoContent" server/routes/ | wc -l # Should be > 0
```

**Expected Result:** response.ts exists, no direct res.json(), helpers used

### 12.3 Security Middleware Verification

**Command:**
```bash
# Verify helmet, cors, rate-limit imports
grep -r "import.*helmet" server/index.ts | wc -l # Should be >= 1
grep -r "import.*cors" server/index.ts | wc -l # Should be >= 1
grep -r "import.*express-rate-limit" server/middleware/ | wc -l # Should be >= 1

# Verify middleware registration
grep -r "app.use(helmet" server/index.ts | wc -l # Should be >= 1
grep -r "app.use(cors" server/index.ts | wc -l # Should be >= 1
```

**Expected Result:** All security middleware imported and registered

### 12.4 Cryptographic Randomness Verification

**Command:**
```bash
# Verify no Math.random() in server code
grep -r "Math\.random()" server/ && echo "FAIL: Math.random found" || echo "PASS: No Math.random"

# Verify crypto usage
grep -r "crypto\.randomUUID\|crypto\.randomBytes" server/ | wc -l # Should be > 0
```

**Expected Result:** Zero Math.random(), crypto usage present

### 12.5 Network Binding Verification

**Command:**
```bash
# Verify no "localhost" binding
grep -r "listen.*['\"]localhost['\"]" server/ && echo "FAIL: localhost binding found" || echo "PASS: No localhost"

# Verify IPv4 explicit
grep -r "127\.0\.0\.1" server/index.ts | wc -l # Should be >= 1
grep -r "0\.0\.0\.0" server/index.ts | wc -l # Should be >= 1
```

**Expected Result:** No localhost, IPv4 explicit binding present

### 12.6 File Structure Verification

**Command:**
```bash
# Verify directory structure
[ -d "server/routes" ] && echo "PASS: routes/" || echo "FAIL: routes/ missing"
[ -d "server/services" ] && echo "PASS: services/" || echo "FAIL: services/ missing"
[ -d "server/middleware" ] && echo "PASS: middleware/" || echo "FAIL: middleware/ missing"
[ -d "server/lib" ] && echo "PASS: lib/" || echo "FAIL: lib/ missing"
[ -d "server/db" ] && echo "PASS: db/" || echo "FAIL: db/ missing"
[ -d "client/src" ] && echo "PASS: client/src/" || echo "FAIL: client/src/ missing"
[ -d "uploads" ] && echo "PASS: uploads/" || echo "FAIL: uploads/ missing"
```

**Expected Result:** All directories exist

### 12.7 Encryption Service Verification

**Command:**
```bash
# Verify encryption service exists
[ -f "server/services/encryption.service.ts" ] && echo "PASS: encryption service exists" || echo "FAIL: encryption service missing"

# Verify encryption usage
grep -r "import.*encrypt.*decrypt.*from.*encryption" server/services/ | wc -l # Should be > 0
```

**Expected Result:** Encryption service exists and used

### 12.8 JWT Configuration Verification

**Command:**
```bash
# Verify JWT token expiry
grep -r "expiresIn.*15m" server/lib/jwt.ts | wc -l # Should be >= 1
grep -r "expiresIn.*7d" server/lib/jwt.ts | wc -l # Should be >= 1

# Verify JWT secret usage
grep -r "process.env.JWT_SECRET" server/ | wc -l # Should be > 0
```

**Expected Result:** Token expiry configured, secret from env

### 12.9 Multi-Tenant Isolation Verification

**Command:**
```bash
# Verify organizationId in JWT
grep -r "organizationId" server/lib/jwt.ts | wc -l # Should be > 0

# Verify organization_id in queries
grep -r "organization_id.*=" server/ | wc -l # Should be > 0
```

**Expected Result:** organizationId in JWT, queries include filter

### 12.10 Soft Delete Verification

**Command:**
```bash
# Verify deleted_at in schema
grep -r "deleted_at" server/db/migrations/ | wc -l # Should be >= 3

# Verify deleted_at filter in queries
grep -r "deleted_at IS NULL" server/ | wc -l # Should be > 0
```

**Expected Result:** deleted_at columns present, filter used

---

## 13. ADR COMPLIANCE VERIFICATION

**Purpose:** Every ADR has a verification command and expected result.

| ADR ID | Decision | Verification Command | Expected Result |
|--------|----------|---------------------|-----------------|
| ADR-001 | Monolithic architecture | `grep -r "app.listen" server/ \| wc -l` | 1 (single server) |
| ADR-002 | No ORM (pg driver) | `grep -r "import.*from.*['\"]pg['\"]" server/ \| wc -l` | > 0 |
| ADR-002 | No ORM (pg driver) | `grep -r "import.*from.*['\"]prisma" server/` | No matches |
| ADR-003 | In-memory job queue | `grep -r "class.*JobQueue" server/lib/ \| wc -l` | >= 1 |
| ADR-003 | In-memory job queue | `grep -r "import.*bull" server/` | No matches |
| ADR-004 | Teamwork Desk API | `[ -f "server/services/teamwork-desk.service.ts" ]` | File exists |
| ADR-005 | JWT configuration | `grep -r "expiresIn.*15m" server/lib/jwt.ts \| wc -l` | >= 1 |
| ADR-006 | Response envelopes | `[ -f "server/lib/response.ts" ]` | File exists |
| ADR-006 | Response envelopes | `grep -r "res\.json\|res\.status.*\.json" server/routes/` | No matches |
| ADR-007 | Multi-tenant isolation | `grep -r "organizationId" server/lib/jwt.ts \| wc -l` | > 0 |
| ADR-008 | File storage (local) | `[ -d "uploads/" ]` | Directory exists |
| ADR-008 | File storage (local) | `grep -r "import.*aws-sdk" server/` | No matches |
| ADR-009 | Soft delete | `grep -r "deleted_at" server/db/migrations/ \| wc -l` | >= 3 |
| ADR-010 | Processing pipeline | `[ -f "server/services/file-parser.service.ts" ]` | File exists |
| ADR-011 | Crypto randomness | `grep -r "Math\.random()" server/` | No matches |
| ADR-011 | Crypto randomness | `grep -r "crypto\.randomUUID\|crypto\.randomBytes" server/ \| wc -l` | > 0 |
| ADR-SEC-001 | Password reset tokens | `grep -r "crypto\.randomBytes(32)" server/services/auth.service.ts \| wc -l` | >= 1 |
| ADR-SEC-002 | Encryption service | `[ -f "server/services/encryption.service.ts" ]` | File exists |
| ADR-NET-001 | Network binding | `grep -r "listen.*['\"]localhost['\"]" server/` | No matches |
| ADR-NET-001 | Network binding | `grep -r "127\.0\.0\.1" server/index.ts \| wc -l` | >= 1 |
| ADR-FILE-001 | File size limits | `grep -r "limits.*fileSize.*50.*1024.*1024" server/middleware/upload.ts \| wc -l` | >= 1 |

---

## 14. ASSUMPTION REGISTER

### AR-001: Processing Job Concurrency Limit

- **Owner Agent:** Agent 2
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 3 (Data Model - job_status tracking), Agent 4 (API - job queue endpoints), Agent 6 (Implementation - queue logic)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** PRD states "max 10 concurrent per organization" but doesn't specify per-user or per-project limits
- **Assumption Made:** 10 concurrent jobs per organization total, regardless of project or user distribution
- **Impact if Wrong:** If per-user or per-project limits needed, queue logic needs refactor, UI needs separate quota display
- **Resolution Note:** [Awaiting clarification]

---

### AR-002: Password Reset Flow Without Email

- **Owner Agent:** Agent 2
- **Type:** CONSTRAINT
- **Downstream Impact:** [Agent 4 (API - password reset endpoints), Agent 5 (UI - password reset flow), Agent 6 (Implementation - auth service), Agent 7 (QA - manual testing)]
- **Resolution Deadline:** BEFORE_AGENT_5
- **Allowed to Ship:** YES
- **Status:** RESOLVED
- **Source Gap:** PRD explicitly excludes email notifications (IN SCOPE: Email registration/login, OUT OF SCOPE: Email notifications)
- **Assumption Made:** Admin manually sends password reset links to users (see ADR-005 for token generation)
- **Impact if Wrong:** If email required for MVP, need SMTP integration, email templates, delivery monitoring
- **Resolution Note:** Confirmed manual admin process acceptable for MVP per PRD Section 6 (OUT OF SCOPE: Email notifications)

---

### AR-003: Dataset Download Format Preference

- **Owner Agent:** Agent 2
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 3 (Data Model - dataset storage), Agent 4 (API - download endpoints), Agent 6 (Implementation - format generation)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** PRD lists JSONL and Q&A pairs as output formats but doesn't specify default or priority
- **Assumption Made:** Support both formats, user selects during configuration, default to JSONL
- **Impact if Wrong:** If one format deprioritized, can skip implementation, reduce complexity
- **Resolution Note:** [Awaiting clarification]

---

### AR-004: Teamwork Desk Authentication Method

- **Owner Agent:** Agent 2
- **Type:** DEPENDENCY
- **Downstream Impact:** [Agent 4 (API - Teamwork connector), Agent 5 (UI - API key input), Agent 6 (Implementation - API client)]
- **Resolution Deadline:** BEFORE_AGENT_4
- **Allowed to Ship:** NO
- **Status:** UNRESOLVED - BLOCKING
- **Source Gap:** PRD mentions Teamwork Desk connector but doesn't specify OAuth vs API key authentication
- **Assumption Made:** API key authentication (simpler for MVP), stored encrypted per ADR-SEC-002
- **Impact if Wrong:** If OAuth required, need OAuth flow, token refresh, more complex UI and backend
- **Resolution Note:** [CRITICAL - Must verify Teamwork Desk API authentication options before Agent 4]

---

### AR-005: Redis Availability on Replit

- **Owner Agent:** Agent 2
- **Type:** CONSTRAINT
- **Downstream Impact:** [Agent 6 (Implementation - job queue), Agent 7 (QA - Redis setup)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** RESOLVED
- **Source Gap:** PRD mentions job queue but doesn't address Redis
- **Assumption Made:** Replit Redis on port 6379 conflicts with managed Redis, use in-memory queue instead (ADR-003)
- **Impact if Wrong:** If Replit Redis available on different port (e.g., 6380), can use Bull queue
- **Resolution Note:** Resolved to in-memory queue per ADR-003. Redis integration deferred to post-MVP.

---

### AR-006: Virus Scanning Service Availability

- **Owner Agent:** Agent 2
- **Type:** CONSTRAINT
- **Downstream Impact:** [Agent 6 (Implementation - file upload), Agent 7 (QA - security testing)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** RESOLVED
- **Source Gap:** PRD doesn't specify virus scanning requirements
- **Assumption Made:** ClamAV not available on Replit, skip virus scanning for MVP (MIME type validation only)
- **Impact if Wrong:** If virus scanning required for compliance, need external service (e.g., VirusTotal API), adds cost
- **Resolution Note:** Resolved to skip virus scanning per Section 8.2. MIME type and size validation provide basic protection. Post-MVP: consider external scanning service if needed.

---

### AR-007: PII Detection Entity Types

- **Owner Agent:** Agent 2
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 3 (Data Model - PII field types), Agent 4 (API - PII detection response), Agent 6 (Implementation - PII patterns)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** PRD mentions PII detection but doesn't list specific entity types
- **Assumption Made:** Detect email, phone, SSN, credit card (common PII types)
- **Impact if Wrong:** If additional types needed (passport, driver's license, medical IDs), add patterns, update UI
- **Resolution Note:** [Awaiting clarification]

---

### AR-008: Schema Normalization Structure

- **Owner Agent:** Agent 2
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 3 (Data Model - schema tables), Agent 4 (API - schema endpoints), Agent 5 (UI - schema configuration), Agent 6 (Implementation - normalization logic)]
- **Resolution Deadline:** BEFORE_AGENT_3
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** PRD mentions schema normalization but doesn't specify target schema structure
- **Assumption Made:** User defines target schema with field mappings (source field -> target field + type)
- **Impact if Wrong:** If predefined schemas needed (e.g., industry templates), add schema library, migration logic
- **Resolution Note:** [Awaiting clarification]

---

### AR-009: Q&A Pair Generation Format

- **Owner Agent:** Agent 2
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 4 (API - dataset format), Agent 6 (Implementation - format generation)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** PRD mentions Q&A pairs but doesn't specify format structure
- **Assumption Made:** Format is `{"question": "...", "answer": "..."}` per line (JSONL)
- **Impact if Wrong:** If different format needed (e.g., separate Q/A files, CSV), adjust generation logic
- **Resolution Note:** [Awaiting clarification]

---

### AR-010: User Role Assignment

- **Owner Agent:** Agent 2
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 3 (Data Model - user roles), Agent 4 (API - role management), Agent 5 (UI - role selection), Agent 6 (Implementation - RBAC)]
- **Resolution Deadline:** BEFORE_AGENT_3
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** PRD mentions roles (Owner, Admin, Member, Viewer) but doesn't specify how roles are assigned
- **Assumption Made:** Organization creator is Owner, Owner invites others and assigns roles during invitation
- **Impact if Wrong:** If role changes needed post-invitation, add role update endpoints and UI
- **Resolution Note:** [Awaiting clarification]

---

### AR-011: Processing Pipeline Stage Order

- **Owner Agent:** Agent 2
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 6 (Implementation - pipeline orchestration), Agent 7 (QA - pipeline testing)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** PRD lists processing stages but doesn't specify order or dependencies
- **Assumption Made:** Order per ADR-010: Parse -> PII Detection -> De-Identification -> Schema Normalization -> Quality Filtering -> Dataset Generation
- **Impact if Wrong:** If different order needed (e.g., Schema before PII), refactor pipeline, update UI progress
- **Resolution Note:** [Awaiting clarification]

---

### AR-012: File Storage Path Pattern

- **Owner Agent:** Agent 2
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 3 (Data Model - file_path column), Agent 6 (Implementation - file storage)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** RESOLVED
- **Source Gap:** PRD doesn't specify file storage path structure
- **Assumption Made:** Files stored in `uploads/` directory with UUID filename (see ADR-008)
- **Impact if Wrong:** If organized by organization/project, add subdirectories, update path logic
- **Resolution Note:** Resolved per ADR-008. Local filesystem with UUID filenames.

---

### AR-013: Password Reset Admin Procedure

- **Owner Agent:** Agent 2
- **Type:** CONSTRAINT
- **Downstream Impact:** [Agent 5 (UI - password reset flow), Agent 6 (Implementation - reset logic), Agent 7 (QA - manual testing)]
- **Resolution Deadline:** BEFORE_AGENT_5
- **Allowed to Ship:** YES
- **Status:** RESOLVED
- **Source Gap:** PRD excludes email notifications
- **Assumption Made:** Admin manually sends password reset links to users (see AR-002)
- **Impact if Wrong:** If automated email required, need SMTP integration
- **Resolution Note:** Resolved per AR-002. Manual admin process acceptable for MVP.

---

### AR-014: Processing Job Monitoring Without Email

- **Owner Agent:** Agent 2
- **Type:** CONSTRAINT
- **Downstream Impact:** [Agent 5 (UI - status display), Agent 6 (Implementation - status endpoints)]
- **Resolution Deadline:** BEFORE_AGENT_5
- **Allowed to Ship:** YES
- **Status:** RESOLVED
- **Source Gap:** PRD excludes email notifications
- **Assumption Made:** Users monitor processing status via UI polling/WebSocket (no email notifications)
- **Impact if Wrong:** If email notifications required, need SMTP integration, email templates
- **Resolution Note:** Resolved per PRD Section 6 OUT OF SCOPE. UI-based monitoring sufficient for MVP.

---

### AR-015: Replit Environment Capabilities

- **Owner Agent:** Agent 2
- **Type:** DEPENDENCY
- **Downstream Impact:** [Agent 6 (Implementation - all phases), Agent 7 (QA - deployment)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** NO
- **Status:** RESOLVED
- **Source Gap:** Need confirmation Replit supports all required capabilities
- **Assumption Made:** Replit supports Node.js 18+, PostgreSQL, file storage, long-running processes, Secrets
- **Impact if Wrong:** If Replit limitations found, may need external services or different deployment target
- **Resolution Note:** Resolved. Replit supports all required capabilities per Constitution D. Known limitations documented (Redis port conflict, ephemeral filesystem, no ClamAV).

---

### AR-016: Quality Filtering Criteria

- **Owner Agent:** Agent 2
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 4 (API - quality configuration), Agent 5 (UI - quality settings), Agent 6 (Implementation - filtering logic)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** PRD mentions quality filtering but doesn't specify criteria
- **Assumption Made:** Filter records with: empty required fields, duplicate records, invalid data types
- **Impact if Wrong:** If additional criteria needed (e.g., sentiment score, length limits), add filters
- **Resolution Note:** [Awaiting clarification]

---

### AR-017: De-Identification Strategy Options

- **Owner Agent:** Agent 2
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 4 (API - de-identification config), Agent 5 (UI - de-identification options), Agent 6 (Implementation - masking logic)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** PRD mentions de-identification but doesn't specify masking strategies
- **Assumption Made:** Strategies include: Remove (delete field), Mask (replace with ***), Anonymize (generic value), Hash (one-way hash)
- **Impact if Wrong:** If additional strategies needed (e.g., tokenization, pseudonymization), add implementations
- **Resolution Note:** [Awaiting clarification]

---

### AR-018: Teamwork Desk Rate Limits

- **Owner Agent:** Agent 2
- **Type:** DEPENDENCY
- **Downstream Impact:** [Agent 6 (Implementation - API client), Agent 7 (QA - rate limit testing)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** NO
- **Status:** UNRESOLVED - BLOCKING
- **Source Gap:** PRD doesn't specify Teamwork Desk API rate limits
- **Assumption Made:** 180 requests per minute per API key (typical rate limit)
- **Impact if Wrong:** If rate limits lower, need more aggressive backoff; if higher, can fetch faster
- **Resolution Note:** [CRITICAL - Must verify Teamwork Desk API documentation before Agent 6]

---

### AR-019: Dataset Metadata Requirements

- **Owner Agent:** Agent 2
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 3 (Data Model - dataset metadata), Agent 4 (API - dataset response), Agent 5 (UI - dataset display)]
- **Resolution Deadline:** BEFORE_AGENT_3
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** PRD doesn't specify what metadata to store with generated datasets
- **Assumption Made:** Store: record count, file size, format, PII detection summary, quality score, generation timestamp
- **Impact if Wrong:** If additional metadata needed (e.g., lineage, transformations applied), add fields
- **Resolution Note:** [Awaiting clarification]

---

### AR-020: Organization Creation Limits

- **Owner Agent:** Agent 2
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 4 (API - organization endpoints), Agent 5 (UI - organization creation), Agent 6 (Implementation - validation)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** PRD doesn't specify if users can create multiple organizations or just one
- **Assumption Made:** One organization per user (user is automatically Owner of their organization)
- **Impact if Wrong:** If multiple organizations allowed, need organization selection UI, context switching
- **Resolution Note:** [Awaiting clarification]

---

## 15. DOWNSTREAM AGENT HANDOFF

### 15.1 Global Platform Context (All Agents)

Per Constitution Section C: Standard response/error envelopes, auth storage, API conventions apply.
Per Constitution Section D: Replit platform non-negotiables (pg driver, ports, deployment model).
Per Constitution Section F: Tech stack constraints apply.

### 15.2 For Agent 3: Data Modeling

**Database:**
- PostgreSQL via Replit managed database
- `pg` driver (Constitution D) - NO ORM
- Connection: Parse `DATABASE_URL` from Replit Secrets
- Query Pattern: Parameterized queries with $1, $2, etc.

**Key Entities Implied:**
- Users (with organizationId, role)
- Organizations
- Projects (with organizationId)
- Sources (with projectId, type: file/teamwork)
- Configurations (with sourceId)
- Processing Jobs (with configurationId)
- Datasets (with jobId)
- Custom Schemas (with projectId)
- Invitations (with organizationId)
- Password Reset Tokens (with userId)

**CRITICAL Architectural Decisions:**
- Multi-tenant isolation: Every resource has `organization_id` foreign key (ADR-007)
- Soft delete: `deleted_at TIMESTAMP NULL` on projects, sources, datasets (ADR-009)
- Encryption: `teamwork_api_key` stored as TEXT (encrypted `iv:ciphertext` format) (ADR-SEC-002)
- Cryptographic IDs: Use `crypto.randomUUID()` for all primary keys (ADR-011)

**Reference ADRs:**
- ADR-002: No ORM, direct pg driver
- ADR-007: Multi-tenant isolation
- ADR-009: Soft delete pattern
- ADR-SEC-002: Sensitive data encryption

### 15.3 For Agent 4: API Contract

**Framework:** Express.js (Constitution F)

**CRITICAL Response Envelopes:**
- Success: `{ data, meta: { timestamp } }` (ADR-006)
- Paginated: `{ data, pagination: { page, limit, total, totalPages, hasMore }, meta }` (ADR-006)
- Error: `{ error: { code, message, details? } }` (ADR-006)
- No Content: 204 status, no body

**CRITICAL:** All responses MUST use helpers from `server/lib/response.ts` (ADR-006)
- `sendSuccess(res, data)`
- `sendCreated(res, data)`
- `sendPaginated(res, data, pagination)`
- `sendNoContent(res)`

**FORBIDDEN:** Direct `res.json()` or `res.status().json()` calls in route handlers

**Authentication:**
- JWT Bearer tokens (ADR-005)
- Access token: 15 min expiry
- Refresh token: 7 day expiry
- Token claims: `{ userId, organizationId, role }`

**Authorization:**
- RBAC with roles: Owner, Admin, Member, Viewer (ADR-007)
- Middleware extracts `organizationId` from JWT
- Permission matrix defined in Section 5.2

**API Prefix:** `/api/` for all endpoints (Constitution C)

**Reference ADRs:**
- ADR-005: JWT configuration
- ADR-006: Response envelopes
- ADR-007: Multi-tenant authorization

### 15.4 For Agent 5: UI/UX Specification

**Framework Stack (Constitution F):**
- React 18+ with TypeScript
- Vite build tool
- Wouter router
- TanStack Query v5 for data fetching
- React Hook Form for forms
- Tailwind CSS for styling
- shadcn/ui for components
- Lucide React for icons

**Data Fetching:**
- TanStack Query for all API calls
- Response envelopes: `data`, `pagination`, `meta`, `error` fields
- Error handling: Extract `error.code` and `error.message`

**Authentication Flow:**
- Tokens stored in memory (no localStorage)
- Access token auto-refresh on 401
- Redirect to login on expired refresh token

**Key UI Requirements:**
- 25 pages total (per PRD Section 8)
- Multi-step configuration wizard
- Real-time processing status with auto-refresh
- Data preview components (table, JSON)
- File upload with drag-and-drop
- Filterable/searchable tables

**Reference ADRs:**
- ADR-006: Response envelope structure
- ADR-005: JWT token storage

### 15.5 For Agent 6: Implementation Orchestrator

**Technology Stack:**
- Frontend: React 18 + Vite + TypeScript
- Backend: Node.js 18 + Express + TypeScript
- Database: PostgreSQL (pg driver)
- File Upload: Multer
- File Parsing: papaparse (CSV), xlsx (Excel)
- Job Queue: In-memory (ADR-003)

**CRITICAL Utilities Required:**
- `server/lib/response.ts`: sendSuccess, sendCreated, sendPaginated, sendNoContent (ADR-006)
- `server/lib/jwt.ts`: generateAccessToken, generateRefreshToken, verifyToken (ADR-005)
- `server/services/encryption.service.ts`: encrypt, decrypt (ADR-SEC-002)
- `server/lib/job-queue.ts`: JobQueue class (ADR-003)
- `server/db/query-helpers.ts`: findByOrganization, findActive, etc. (ADR-002, ADR-007, ADR-009)

**Security Middleware (Constitution E):**
- helmet (security headers)
- cors (CORS configuration)
- express-rate-limit (rate limiting)
- morgan (HTTP logging)

**File Upload Configuration:**
- Multer with size limits (ADR-FILE-001)
- MIME type whitelist
- Upload directory: `uploads/`
- Filename: `crypto.randomUUID() + extension`

**Network Binding (ADR-NET-001):**
- Vite dev: `0.0.0.0:5000`
- Express dev: `127.0.0.1:3001`
- Express prod: `0.0.0.0:5000`
- NEVER bind to "localhost"

**Processing Pipeline:**
- Staged pipeline per ADR-010
- In-memory job queue with 3 concurrent workers
- Progress tracking per stage

**Reference ADRs:**
- ALL ADRs (ADR-001 through ADR-FILE-001, ADR-SEC-001, ADR-SEC-002, ADR-NET-001)

### 15.6 For Agent 7: QA & Deployment

**Health Endpoint (Constitution C):**
```json
GET /health
{
  "status": "healthy",
  "database": "connected",
  "timestamp": "2026-01-29T12:00:00.000Z"
}
```

**Deployment Verification:**
- Database connection successful
- Secrets loaded (JWT_SECRET, ENCRYPTION_KEY, DATABASE_URL)
- Uploads directory exists
- Port 5000 accessible
- Frontend static files served

**CRITICAL Verification Checks:**
- No direct `res.json()` in routes (all use helpers)
- No `Math.random()` in server code
- No "localhost" binding
- No ORM imports (Prisma, TypeORM, Sequelize)
- Response helpers exist and used
- Encryption service exists and used
- JWT expiry configured (15m, 7d)
- Security middleware registered
- Multi-tenant filters in queries

**Testing Priorities:**
1. First-run experience (< 5 min to output)
2. PII detection accuracy (zero leakage)
3. Multi-tenant isolation (no cross-organization access)
4. File upload security (size limits, MIME types)
5. JWT token refresh flow

**Reference ADRs:**
- ALL ADRs for verification criteria

### 15.7 For Agent 8: Code Review

**Audit Criteria:**
- Implementation matches all ADR specifications
- No deviations from Constitution requirements
- All security patterns enforced
- All response envelopes use helpers
- Multi-tenant isolation in all queries
- Soft delete pattern applied consistently
- Cryptographic randomness for all security values
- Network binding per ADR-NET-001
- No forbidden patterns (Math.random, localhost, direct res.json)

**Reference ADRs:**
- ALL ADRs for audit baseline

---

## DOCUMENT END

**Agent 2 (System Architecture) v1.0 Complete**

**Outputs:**
1. `/docs/02-ARCHITECTURE.md` (this document)
2. `/docs/architectural-decisions.json` (generated in next step)

**Next Agent:** Agent 3 (Data Modeling) will read this architecture to design database schema and queries.

**Date:** 2026-01-29

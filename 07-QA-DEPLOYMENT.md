# 07: QA & Deployment Specification - Foundry v1.0

## Document Metadata
- **Version:** 1.0
- **Date:** 2026-01-29
- **Author:** Agent 7 (QA & Deployment Specification)
- **Status:** Ready for Execution
- **Framework:** Agent Specification Framework v2.1
- **Constitution:** Inherited from Agent 0
- **Application:** Foundry - Multi-Tenant Data Preparation Platform

---

## Project Overview

**Foundry** is a multi-tenant data preparation platform that transforms raw business data from any source into clean, de-identified, structured datasets ready for AI systems, agents, and evaluation workflows.

**Key Characteristics:**
- Multi-tenant SaaS application with organization-level isolation
- 74 API endpoints, 25 UI pages, 14 database tables
- 100-500 concurrent users, up to 100,000 records per project
- Replit deployment (monolithic architecture, port 5000)
- PostgreSQL database with pg driver
- React 18 + Vite frontend, Node.js + Express backend
- File upload and API integration capabilities
- Background job processing for data transformation

---

## 1. Quality Assurance Requirements

### 1.1 Applicable Framework Gates

Based on Foundry's architecture and requirements, the following gates from the framework apply:

#### Phase 0 Gates (Pre-Flight Validation - BLOCKING)

**Gate #53: Stack Manifest Validation** ✅ Required
- **Purpose:** Validate all specification files present before code generation
- **Enforcement:** BLOCKING - Build cannot proceed without all specs
- **Validation:** All 11 required files, no versioned references outside VERSION HISTORY, ASCII encoding only
- **Script:** `verify-stack-manifest.sh`

**Gate #54: API Contract Compliance** ✅ Required  
- **Purpose:** Validate API contracts match specification
- **Applies to:** All 74 API endpoints
- **Validation:** Method/path/service mappings from service-contracts.json
- **Script:** `verify-api-contract.sh`

**Gate #55: Response Envelope Format** ✅ Required
- **Purpose:** Enforce standard response envelope format
- **Applies to:** All API responses
- **Required Format:** `{ data: T, meta: { timestamp: string } }`
- **Prevention:** Prevents 33 wrong response format issues (CRIT-003)
- **Implementation:** Response helper utilities in `server/utils/response.ts`
- **Script:** `verify-response-envelope.sh`

**Gate #56: Parameter Validation** ✅ Required
- **Purpose:** Safe parameter parsing with proper error handling
- **Applies to:** All route parameters and query strings
- **Prevention:** Prevents 48 unsafe parseInt operations (CRIT-004)
- **Implementation:** Validation utilities in `server/utils/validation.ts`
- **Script:** `verify-parameter-validation.sh`

**Gate #57: ErrorBoundary Component** ✅ Required
- **Purpose:** Graceful error handling in React application
- **Applies to:** Client-side React app
- **Prevention:** Prevents CRIT-001 (white screen crashes)
- **Implementation:** `client/src/components/ErrorBoundary.tsx` (class component)
- **Script:** `verify-error-boundary.sh`

**Gate #58: Transaction Enforcement** ✅ Required
- **Purpose:** Data consistency in multi-table operations
- **Applies to:** Registration (user+org), cascade deletes (project=4 tables, source=2 tables)
- **Prevention:** Prevents CRIT-002, HIGH-002, HIGH-003
- **Script:** `verify-transactions.sh`

**Gate #59: JWT Implementation** ✅ Required
- **Purpose:** Secure authentication with proper token management
- **Applies to:** Auth system
- **Requirements:** Access token (15 min), refresh token (7 days), HS256 algorithm
- **Script:** `verify-jwt-auth.sh`

**Gate #60: Multi-Tenant Isolation** ✅ Required
- **Purpose:** Organization-level data isolation
- **Applies to:** All database queries
- **Enforcement:** Every query includes `WHERE organizationId = $1`
- **Script:** `verify-tenant-isolation.sh`

**Gate #61: Password Security** ✅ Required
- **Purpose:** Secure password storage and validation
- **Requirements:** bcrypt hashing (salt rounds = 12), min 8 chars, complexity requirements
- **Script:** `verify-password-security.sh`

**Gate #62: File Upload Security** ✅ Required
- **Purpose:** Secure file handling with validation
- **Applies to:** CSV, Excel, JSON uploads
- **Requirements:** Size limits (50MB CSV/Excel, 25MB docs), MIME type validation, Multer streaming
- **Note:** Virus scanning (ClamAV) not available on Replit (see AR-006)
- **Script:** `verify-file-upload.sh`

**Gate #63: CORS Configuration** ✅ Required
- **Purpose:** Proper cross-origin request handling
- **Requirements:** Explicit origin list, credentials support, proper preflight handling
- **Script:** `verify-cors-config.sh`

**Gate #64: Soft Delete Pattern** ✅ Required
- **Purpose:** 30-day retention policy enforcement
- **Applies to:** Projects, datasets, configurations
- **Implementation:** deletedAt timestamp field, cleanup job
- **Script:** `verify-soft-delete.sh`

**Gate #65: TypeScript Compilation** ✅ Required
- **Purpose:** Type safety enforcement
- **Requirements:** Strict mode, no any types, all functions typed
- **Script:** `verify-typecheck-lint.sh`

**Gate #66: ESLint Validation** ✅ Required
- **Purpose:** Code quality and consistency
- **Config:** Airbnb style guide with TypeScript extensions
- **Script:** `verify-typecheck-lint.sh`

**Gate #67: Spec Freeze Hash** ✅ Required
- **Purpose:** Prevent specification mutations during build
- **Implementation:** SHA256 hash of all spec files, verified at build end
- **Script:** `verify-spec-freeze.sh`

**Gate #68: No Implicit Defaults** ✅ Required
- **Purpose:** Centralized configuration management
- **Requirements:** All config in `server/config/defaults.ts`, no scattered defaults
- **Script:** `verify-no-implicit-defaults.sh`

**Gate #69: Zero Console Noise** ✅ Required
- **Purpose:** Structured logging in production
- **Requirements:** No console.log/error/warn in production code, use logger.info/error/warn
- **Script:** `verify-zero-console-noise.sh`

**Gate #70: Ban Direct res.json** ✅ Required
- **Purpose:** Enforce response envelope consistency
- **Requirements:** No direct res.json() calls in routes, use response helpers only
- **Script:** `verify-response-envelope.sh` (deterministic check)

**Gate #73: Document Hygiene** ✅ Required
- **Purpose:** Clean specification documentation
- **Requirements:** No versioned references, proper canonical names, ASCII encoding
- **Script:** Part of Gate #53 validation

#### Conditional Gates

**Gate #71: Async Job Processing** ✅ Required
- **Purpose:** Background job queue for data processing
- **Applies to:** File parsing, PII detection, schema normalization, dataset generation
- **Implementation:** In-memory job queue (no Redis available on Replit per AR-005)
- **Requirements:** Max 10 concurrent jobs per organization, status tracking
- **Script:** `verify-job-queue.sh`

**Gate #72: PII Detection Accuracy** ✅ Required
- **Purpose:** Privacy-first data processing
- **Applies to:** De-identification pipeline
- **Requirements:** 90%+ zero PII leakage (from PRD success metrics)
- **Entity Types:** Email, phone, SSN, credit card, IP address, etc.
- **Script:** `verify-pii-detection.sh`

#### Not Applicable Gates

**Redis-Based Caching** ❌ Not Applicable
- **Reason:** Replit port conflicts, using in-memory queue instead (see AR-005)

**Virus Scanning (ClamAV)** ❌ Not Applicable  
- **Reason:** ClamAV not available on Replit (see AR-006)
- **Mitigation:** File size limits, MIME type validation, user trust model

**GraphQL Validation** ❌ Not Applicable
- **Reason:** Project uses REST API exclusively

**WebSocket Security** ❌ Not Applicable
- **Reason:** No real-time WebSocket features in MVP

**OAuth Provider** ❌ Not Applicable
- **Reason:** Teamwork Desk integration uses OAuth/API key (client only)

### 1.2 Project-Specific QA Requirements

Beyond framework gates, Foundry requires:

**Data Processing Accuracy:**
- PII detection accuracy: 90%+ (per PRD success metric)
- Schema detection accuracy: 95%+ for common formats (CSV, Excel, JSON)
- De-identification consistency: Zero false positives in production testing
- Data quality filtering: Accurate scoring for completeness, consistency

**Performance Requirements:**
- API response time: <200ms for 95th percentile (CRUD operations)
- File upload handling: Streaming for files >10MB
- Processing throughput: 100,000 records in <5 minutes (per PRD success criteria)
- Database query performance: <50ms average per query
- Page load time: <2s for all UI pages

**Multi-Tenant Isolation:**
- Zero cross-tenant data leakage (security critical)
- All database queries include organizationId filter
- Authorization checks in middleware + service layer
- JWT token contains both userId and organizationId

**Data Privacy:**
- PII detection before any storage/processing
- De-identified data only in outputs
- Encrypted storage for API keys/tokens (crypto module)
- No PII in logs or error messages

**Business Logic:**
- 30-day soft delete retention enforcement
- Project file limit: 100,000 records (per PRD)
- Concurrent job limit: 10 per organization
- User roles enforcement (Owner, Admin, Member, Viewer)

**Integration Requirements:**
- Teamwork Desk API connector functionality (per AR-004, AR-018)
- File format parsing: CSV (papaparse), Excel (xlsx), JSON (native)
- Output formats: JSONL, Q&A pairs (per PRD)

### 1.3 Testing Requirements

#### Unit Testing

**Coverage Target:** 80% minimum

**Required Coverage:**
- All service layer functions (12 service files)
- Utility functions (response helpers, validation, encryption)
- PII detection algorithms
- Schema normalization logic
- Data quality filtering algorithms

**Framework:** Jest  
**Run Command:** `npm test`

**Critical Test Scenarios:**
- PII detection: Email, phone, SSN, credit card patterns
- Schema normalization: CSV, Excel, JSON parsing
- Multi-tenant isolation: organizationId filtering
- Soft delete: deletedAt filtering and cleanup
- Transaction handling: User+org creation, cascade deletes

#### Integration Testing

**Required Coverage:**
- All 74 API endpoints from service-contracts.json
- Database transactions (user+org registration, cascade deletes)
- File upload pipeline (CSV, Excel, JSON)
- Background job queue operations
- Authentication flow (register, login, refresh, logout)
- Authorization checks for all roles (Owner, Admin, Member, Viewer)

**Framework:** Jest + Supertest  
**Database:** Separate test database instance

**Critical Integration Tests:**
1. **User Registration + Organization Creation** (transaction)
2. **File Upload → Parsing → PII Detection → Dataset Generation** (full pipeline)
3. **Project Cascade Delete** (4 tables: projects, sources, configurations, datasets)
4. **Multi-tenant isolation** (attempt cross-org access, expect 403)
5. **Teamwork Desk connector** (OAuth flow, API data fetching)
6. **Concurrent job processing** (10 job limit enforcement)

#### End-to-End Testing

**Framework:** Playwright or Cypress

**Critical User Flows:**
1. **First-Run Experience** (<5 minute success per PRD)
   - Register account → Create organization → Create project → Upload file → View dataset
   
2. **Multi-User Collaboration**
   - Owner invites Admin → Admin creates project → Member views project → Viewer downloads dataset

3. **Data Processing Pipeline**
   - Upload CSV → Configure de-identification → Process → Preview output → Download JSONL

4. **Teamwork Desk Integration**
   - Add Teamwork connector → Authenticate → Fetch tickets → Process → Generate dataset

5. **Role-Based Access Control**
   - Login as Member → Attempt organization settings (expect 403) → Access assigned project (expect 200)

#### Performance Testing

**Load Requirements:**
- Concurrent users: 100-500 simultaneous users
- Data volume: Up to 100,000 records per project
- Concurrent jobs: 10 per organization

**Performance Benchmarks:**
- API response time: <200ms (95th percentile)
- Database queries: <50ms average
- Page load time: <2s
- File processing: 100,000 records in <5 minutes
- Background job throughput: Process 10 jobs simultaneously

**Tools:** Apache JMeter or Artillery

#### Security Testing

**Required Tests:**
- Authentication bypass attempts
- Authorization escalation attempts (Member → Admin)
- Multi-tenant isolation (cross-org access attempts)
- SQL injection (parameterized query validation)
- XSS attacks (input sanitization)
- CSRF protection (token validation)
- File upload attacks (MIME type validation, size limits)
- JWT token tampering

### 1.4 Code Quality Standards

**TypeScript Configuration:**
- Strict mode: required
- No `any` types allowed (use `unknown` with type guards)
- All functions must have explicit return types
- All parameters must be typed
- Null safety: strict null checks enabled

**Linting:**
- ESLint: Airbnb style guide with TypeScript extensions
- Prettier: enabled for consistent formatting
- Pre-commit hooks: Run ESLint + Prettier on staged files

**Code Review Requirements:**
- All PRs require passing tests (unit + integration)
- TypeScript compilation must succeed
- ESLint must pass with zero warnings
- Test coverage must maintain 80%+
- No direct res.json() in routes
- No console.log/error/warn in production code
- All multi-table operations wrapped in transactions

**Documentation:**
- All functions must have JSDoc comments
- Complex algorithms require inline comments
- API endpoints documented in OpenAPI/Swagger format
- README with setup instructions

---

## 2. Deployment Configuration

### 2.1 Environment Requirements

**Runtime:**
- Node.js: 20.x LTS
- Package manager: npm (Replit default)

**Database:**
- PostgreSQL: 15+
- Driver: pg 8.x (no ORM per Constitution D)
- Required extensions: uuid-ossp (for UUID generation)
- Connection pooling: Managed by Replit

**Additional Services:**
- In-memory job queue (no Redis per AR-005)
- File storage: Local filesystem (ephemeral per AR-012)

**External APIs:**
- Teamwork Desk API (OAuth/API key authentication)

### 2.2 Replit Configuration

**File: `.replit`**

```toml
run = "npm run dev"

[deployment]
run = ["sh", "-c", "npm run build && npm start"]
deploymentTarget = "cloudrun"

[[ports]]
localPort = 5000
externalPort = 80

[env]
NODE_ENV = "production"
```

**File: `package.json` scripts**

```json
{
  "scripts": {
    "dev": "concurrently \"npm run dev:server\" \"npm run dev:client\"",
    "dev:server": "PORT=5000 tsx watch server/index.ts",
    "dev:client": "vite",
    "build": "npm run build:client && npm run build:server",
    "build:client": "vite build",
    "build:server": "tsc -p tsconfig.server.json",
    "start": "NODE_ENV=production node dist/server/index.js",
    "migrate": "node scripts/migrate.js",
    "migrate:rollback": "node scripts/migrate-rollback.js",
    "seed": "node scripts/seed.js",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint . --ext .ts,.tsx",
    "lint:fix": "eslint . --ext .ts,.tsx --fix",
    "typecheck": "tsc --noEmit && tsc -p tsconfig.server.json --noEmit"
  }
}
```

### 2.3 Environment Variables

**Required environment variables for deployment:**

```bash
# Database
DATABASE_URL=postgresql://user:password@host:5432/dbname

# Authentication (CRITICAL - must be random, unique per environment)
JWT_SECRET=[256-bit random hex, generate with: openssl rand -hex 32]
JWT_REFRESH_SECRET=[256-bit random hex, different from JWT_SECRET]

# Application
NODE_ENV=production
PORT=5000
APP_URL=https://[your-replit-app].repl.co

# Session
SESSION_SECRET=[256-bit random hex]

# Teamwork Desk Integration (per AR-004, AR-018)
TEAMWORK_CLIENT_ID=[provided by Teamwork Desk]
TEAMWORK_CLIENT_SECRET=[provided by Teamwork Desk]
TEAMWORK_OAUTH_CALLBACK_URL=[APP_URL]/api/integrations/teamwork/callback

# Rate Limiting (optional)
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# File Upload
MAX_FILE_SIZE_MB=50
MAX_UPLOAD_FILES=10

# Job Queue
MAX_CONCURRENT_JOBS_PER_ORG=10

# Logging
LOG_LEVEL=info
```

**Security Requirements:**
- All secrets stored in Replit Secrets (never in .env files committed to repo)
- JWT_SECRET and JWT_REFRESH_SECRET must be unique, randomly generated
- No default values allowed in production for secrets
- Rotate secrets periodically (recommendation: every 90 days)

**Development vs Production:**
```bash
# Development (.env.local)
NODE_ENV=development
DATABASE_URL=postgresql://localhost:5432/foundry_dev

# Production (Replit Secrets)
NODE_ENV=production
DATABASE_URL=[Replit managed PostgreSQL URL]
```

### 2.4 Database Migrations

**Migration Tool:** Custom SQL migration scripts (no ORM per Constitution D)

**Migration Files Location:** `server/db/migrations/`

**Migration File Naming Convention:**
```
YYYY-MM-DD-HH-MM-SS-description.sql
Example: 2026-01-29-10-00-00-create-users-table.sql
```

**Migration Sequence:**

```bash
# Apply all pending migrations
npm run migrate

# Rollback last migration
npm run migrate:rollback

# Seed initial data (development only)
npm run seed
```

**Migration Script Example (`scripts/migrate.js`):**
```javascript
// Read all .sql files from server/db/migrations/
// Execute in order based on timestamp in filename
// Track applied migrations in migrations table
// Transaction wrapper for each migration
```

**Initial Migration Files:**
1. `001-create-migrations-table.sql` (migration tracking)
2. `002-create-users-organizations-tables.sql` (auth + multi-tenant)
3. `003-create-projects-table.sql` (core entity)
4. `004-create-sources-table.sql` (data sources)
5. `005-create-configurations-table.sql` (processing config)
6. `006-create-datasets-table.sql` (output datasets)
7. `007-create-processing-jobs-table.sql` (job queue)
8. `008-create-invitations-table.sql` (user invitations)
9. `009-create-schemas-table.sql` (custom schemas)
10. `010-create-indexes.sql` (performance indexes)

**Rollback Strategy:**
- Each migration has corresponding rollback SQL file
- Test rollback in development before deploying
- Keep last 3 migration versions in repository
- Backup database before running migrations in production

**Data Integrity Constraints:**
- Foreign keys with ON DELETE CASCADE (projects → sources, sources → datasets)
- NOT NULL constraints on required fields
- UNIQUE constraints on emails, API keys
- CHECK constraints for valid enum values

### 2.5 Health Check Endpoint

**Endpoint:** `GET /api/health`

**Purpose:** Verify system health for monitoring and load balancers

**Expected Response (200 OK):**
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "timestamp": "2026-01-29T10:00:00.000Z",
  "checks": {
    "database": "ok",
    "jobQueue": "ok",
    "fileSystem": "ok"
  }
}
```

**Health Check Criteria:**
- Database connection successful (simple SELECT 1 query)
- Job queue operational (can add/process jobs)
- File storage writable (temp file write test)
- Response time <100ms

**Failure Response (503 Service Unavailable):**
```json
{
  "status": "unhealthy",
  "version": "1.0.0",
  "timestamp": "2026-01-29T10:00:00.000Z",
  "checks": {
    "database": "failed: connection timeout",
    "jobQueue": "ok",
    "fileSystem": "ok"
  }
}
```

**Implementation:**
- No authentication required (public endpoint)
- Shallow checks only (no expensive operations)
- Cache results for 10 seconds to prevent health check storms
- Log failures for alerting

### 2.6 Logging & Monitoring

**Logging Framework:** Winston or Pino (structured logging)

**Log Levels:**
- **error:** Application errors, exceptions, critical failures
- **warn:** Deprecation warnings, recoverable errors
- **info:** Important application events (user registration, project creation, processing completion)
- **debug:** Development-only detailed logs (NOT in production)

**Log Format (Production):**
```json
{
  "timestamp": "2026-01-29T10:00:00.000Z",
  "level": "info",
  "message": "User registered successfully",
  "userId": "uuid",
  "organizationId": "uuid",
  "duration": 45,
  "requestId": "uuid"
}
```

**Required Logging:**
- All API requests (method, path, status code, duration)
- Authentication events (login, logout, token refresh)
- Authorization failures (403 responses)
- Database errors
- Processing job lifecycle (queued, processing, completed, failed)
- File uploads (size, format, validation results)
- PII detection results (counts only, never actual PII)

**Prohibited Logging:**
- Passwords (plain text or hashed)
- JWT tokens (access or refresh)
- PII data (email, phone, SSN, etc.)
- API keys/secrets
- Credit card numbers

**Monitoring Metrics:**
- API response times (p50, p95, p99)
- Error rate (4xx, 5xx)
- Database query performance
- Active users (current sessions)
- Processing queue depth
- File upload success rate
- PII detection accuracy (sampled)

**Alerting Thresholds:**
- Error rate >5% for 5 minutes → ALERT
- API response time p95 >500ms for 5 minutes → ALERT
- Database connection failures → CRITICAL ALERT
- Processing job failures >10% → ALERT
- Health check failures → CRITICAL ALERT

### 2.7 Backup & Recovery

**Database Backups:**
- Managed by Replit (automatic backups)
- Frequency: Daily
- Retention: 7 days
- Manual backup before major deployments

**Disaster Recovery:**
- RTO (Recovery Time Objective): 4 hours
- RPO (Recovery Point Objective): 24 hours
- Runbook location: `docs/runbook-disaster-recovery.md`

**Backup Validation:**
- Test restore from backup: Monthly
- Document restore process
- Verify data integrity after restore

---

## 3. Pre-Deployment Verification Checklist

### 3.1 Code Quality Checks

- [ ] All TypeScript compilation successful (`npm run typecheck`)
- [ ] All ESLint checks pass (`npm run lint`)
- [ ] Code formatted with Prettier
- [ ] No direct `res.json()` calls in routes
- [ ] No `console.log/error/warn` in production code
- [ ] All functions have explicit return types
- [ ] No `any` types (use `unknown` with type guards)

### 3.2 Testing Verification

- [ ] Unit test coverage ≥80% (`npm run test:coverage`)
- [ ] All unit tests pass (`npm test`)
- [ ] All integration tests pass
- [ ] Critical E2E flows validated
- [ ] Performance benchmarks met (100K records in <5 min)
- [ ] Security tests pass (OWASP Top 10)

### 3.3 Framework Gate Validation

- [ ] Gate #53: Stack manifest validated
- [ ] Gate #54: API contract compliance verified
- [ ] Gate #55: Response envelope format enforced
- [ ] Gate #56: Parameter validation implemented
- [ ] Gate #57: ErrorBoundary component present
- [ ] Gate #58: Transactions enforce multi-table operations
- [ ] Gate #59: JWT authentication implemented correctly
- [ ] Gate #60: Multi-tenant isolation enforced
- [ ] Gate #61: Password security (bcrypt, complexity)
- [ ] Gate #62: File upload security (size, MIME validation)
- [ ] Gate #63: CORS configuration proper
- [ ] Gate #64: Soft delete pattern implemented
- [ ] Gate #65: TypeScript strict mode compilation
- [ ] Gate #66: ESLint validation passes
- [ ] Gate #67: Spec freeze hash verified
- [ ] Gate #68: No implicit defaults (centralized config)
- [ ] Gate #69: Zero console noise (structured logging)
- [ ] Gate #70: No direct res.json in routes
- [ ] Gate #71: Async job processing functional
- [ ] Gate #72: PII detection accuracy ≥90%
- [ ] Gate #73: Document hygiene validated

### 3.4 Database Verification

- [ ] All migrations applied successfully
- [ ] Database schema matches 03-DATA-MODEL.md (14 tables)
- [ ] Foreign key constraints properly configured
- [ ] Indexes created for performance
- [ ] Soft delete (deletedAt) columns present where required
- [ ] Multi-tenant (organizationId) columns present on all resources

### 3.5 API Verification

- [ ] All 74 endpoints from 04-API-CONTRACT.md implemented
- [ ] All endpoints return proper response envelope format
- [ ] Authentication required on protected endpoints
- [ ] Authorization checks enforce role-based access
- [ ] Error responses follow standard format
- [ ] Pagination implemented on list endpoints
- [ ] Rate limiting configured

### 3.6 UI Verification

- [ ] All 25 pages from 05-UI-SPECIFICATION.md implemented
- [ ] ErrorBoundary wraps entire application
- [ ] All forms have validation and error handling
- [ ] File upload with drag-and-drop functional
- [ ] Data previews display correctly
- [ ] Processing status updates in real-time
- [ ] Role-based UI elements show/hide correctly
- [ ] Responsive design on mobile/tablet/desktop

### 3.7 Security Verification

- [ ] All secrets in Replit Secrets (not committed to repo)
- [ ] JWT_SECRET and JWT_REFRESH_SECRET are unique, random
- [ ] Passwords hashed with bcrypt (salt rounds = 12)
- [ ] API keys/tokens encrypted before storage
- [ ] HTTPS enforced in production
- [ ] CORS properly configured
- [ ] SQL injection protected (parameterized queries)
- [ ] XSS protection (input sanitization)
- [ ] CSRF tokens on state-changing operations

### 3.8 Integration Verification

- [ ] Teamwork Desk OAuth flow functional
- [ ] Teamwork Desk API data fetching works
- [ ] File parsing (CSV, Excel, JSON) works
- [ ] PII detection identifies all entity types
- [ ] Schema normalization produces correct output
- [ ] Dataset generation creates JSONL and Q&A pair formats

### 3.9 Performance Verification

- [ ] API response time <200ms (95th percentile)
- [ ] Database queries <50ms average
- [ ] Page load time <2s
- [ ] 100,000 record processing <5 minutes
- [ ] Concurrent job processing (10 jobs) functional
- [ ] Memory usage stable under load

### 3.10 Documentation Verification

- [ ] README.md with setup instructions
- [ ] API documentation (OpenAPI/Swagger)
- [ ] Database schema diagram
- [ ] Environment variable documentation
- [ ] Deployment runbook
- [ ] Disaster recovery procedures

---

## 4. Deployment Process

### 4.1 Pre-Deployment Steps

1. **Code Freeze**
   - Merge all approved PRs to main branch
   - Create release branch: `release/v1.0.0`
   - Tag release: `git tag v1.0.0`

2. **Final Testing**
   - Run full test suite in staging environment
   - Execute all pre-deployment verification checks
   - Validate all gates pass

3. **Database Backup**
   - Backup production database (if existing deployment)
   - Document backup location and timestamp

4. **Secret Rotation** (if needed)
   - Generate new JWT secrets
   - Update Replit Secrets
   - Test with new secrets in staging

### 4.2 Deployment Steps

1. **Environment Setup**
   ```bash
   # Ensure all environment variables set in Replit Secrets
   - DATABASE_URL
   - JWT_SECRET
   - JWT_REFRESH_SECRET
   - SESSION_SECRET
   - TEAMWORK_CLIENT_ID
   - TEAMWORK_CLIENT_SECRET
   - APP_URL
   ```

2. **Database Migration**
   ```bash
   # Apply all pending migrations
   npm run migrate
   
   # Verify migration success
   # Check migrations table for applied migrations
   ```

3. **Build Application**
   ```bash
   # Install dependencies
   npm ci
   
   # Build client and server
   npm run build
   
   # Verify build artifacts
   ls -la dist/
   ```

4. **Start Application**
   ```bash
   # Start production server
   npm start
   
   # Server starts on port 5000
   # Replit maps to external port 80
   ```

5. **Health Check Validation**
   ```bash
   # Verify health endpoint responds
   curl https://[your-app].repl.co/api/health
   
   # Expected: {"status":"healthy",...}
   ```

6. **Smoke Testing**
   - Verify login page loads
   - Test user registration
   - Test project creation
   - Test file upload
   - Verify API endpoints respond

### 4.3 Post-Deployment Steps

1. **Monitor Logs**
   - Watch application logs for errors
   - Check database connection stability
   - Monitor API response times

2. **Verify Metrics**
   - Check health endpoint every 5 minutes
   - Verify API response times <200ms
   - Confirm no error spikes

3. **User Communication**
   - Announce deployment complete
   - Share release notes
   - Provide support contact

4. **Documentation Update**
   - Update deployment log
   - Document any issues encountered
   - Update runbook if process changed

### 4.4 Rollback Procedure

If deployment fails or critical issues discovered:

1. **Immediate Rollback**
   ```bash
   # Revert to previous release branch
   git checkout [previous-release-tag]
   
   # Rebuild
   npm run build
   
   # Restart
   npm start
   ```

2. **Database Rollback** (if migrations applied)
   ```bash
   # Run rollback script for last migration
   npm run migrate:rollback
   
   # Restore from backup if needed
   ```

3. **Verify Rollback**
   - Health check responds
   - Critical user flows work
   - No data loss

4. **Post-Rollback Analysis**
   - Document failure reason
   - Create fix plan
   - Schedule retry deployment

---

## 5. Monitoring & Maintenance

### 5.1 Continuous Monitoring

**System Health:**
- Health endpoint monitoring (every 1 minute)
- Uptime tracking (target: 99.5%)
- Response time monitoring (target: <200ms p95)

**Application Metrics:**
- Active users (current sessions)
- API request rate (requests/minute)
- Error rate (errors/total requests)
- Database query performance
- Processing job throughput
- File upload success rate

**Business Metrics:**
- New user registrations (daily)
- Projects created (daily)
- Datasets generated (daily)
- Processing success rate (target: 95%+)
- User retention (week 1: target 60%+)

### 5.2 Scheduled Maintenance

**Daily Tasks:**
- Check application logs for errors
- Verify backup completion
- Monitor disk space usage

**Weekly Tasks:**
- Review API performance metrics
- Check database slow queries
- Review error rate trends
- Analyze user activity patterns

**Monthly Tasks:**
- Security audit (dependencies, vulnerabilities)
- Performance optimization review
- Database query optimization
- Test disaster recovery procedures
- Review and rotate secrets if needed

### 5.3 Incident Response

**Severity Levels:**

**P0 - Critical (Response: Immediate)**
- Application completely down
- Database connection lost
- Data breach or security incident
- Multiple users affected

**P1 - High (Response: <2 hours)**
- Major feature broken
- Performance severely degraded
- Single critical user affected

**P2 - Medium (Response: <24 hours)**
- Minor feature broken
- Performance moderately degraded
- Small subset of users affected

**P3 - Low (Response: <1 week)**
- Minor UI issue
- Enhancement request
- Single user affected

**Incident Response Process:**
1. Detect issue (monitoring alert, user report)
2. Triage severity level
3. Assign responder
4. Investigate root cause
5. Implement fix or rollback
6. Verify resolution
7. Post-mortem documentation

---

## 6. Quality Metrics & Success Criteria

### 6.1 Expected Quality Metrics

Based on the framework's prevention-first architecture:

**First-Run Code Quality:** 99% expected
- 73 gates enforce best practices during generation
- 24 verification scripts catch issues in Phase 0-8
- Prevention-first utilities (response helpers, validation, ErrorBoundary, transactions)
- Template-based generation ensures consistency

**Gate Pass Rate:** 100% required
- All applicable gates must pass before deployment
- No exceptions for "minor" gate failures
- Blocking gates prevent build if failed

**Test Coverage:** 80%+ required
- Unit test coverage measured by Jest
- Integration tests for all 74 endpoints
- E2E tests for critical user flows
- Performance tests verify scale requirements

**Zero Blocking Issues:** Required
- No CRITICAL findings from Agent 8
- No HIGH findings that block deployment
- MEDIUM/LOW issues tracked but don't block

### 6.2 Success Criteria

This deployment is considered successful when:

**Specification Compliance:**
- [ ] All 73 applicable gates pass
- [ ] Spec stack unchanged (hash verified in Phase 8.X)
- [ ] All 74 endpoints from 04-API-CONTRACT.md implemented and working
- [ ] All 25 pages from 05-UI-SPECIFICATION.md implemented and working
- [ ] All 14 tables from 03-DATA-MODEL.md created with proper schema

**Technical Requirements:**
- [ ] Database migrations successful
- [ ] Health check returns 200 OK
- [ ] Test coverage >80%
- [ ] TypeScript compilation succeeds (strict mode)
- [ ] ESLint passes with zero warnings
- [ ] Agent 8 finds 0-1 minor issues (vs 18 in previous frameworks)

**Functional Requirements:**
- [ ] User registration and login work
- [ ] Organization management works
- [ ] Project CRUD operations work
- [ ] File upload (CSV, Excel, JSON) works
- [ ] Teamwork Desk connector functional
- [ ] PII detection accuracy ≥90%
- [ ] Dataset generation creates correct formats (JSONL, Q&A pairs)
- [ ] Background job processing functional (max 10 concurrent)

**Performance Requirements:**
- [ ] API response time <200ms (95th percentile)
- [ ] 100,000 record processing <5 minutes
- [ ] Page load time <2s
- [ ] Database queries <50ms average

**Security Requirements:**
- [ ] Multi-tenant isolation enforced (zero cross-org access)
- [ ] Authentication working (JWT with refresh tokens)
- [ ] Authorization enforcing role-based access
- [ ] Passwords hashed with bcrypt
- [ ] API keys/tokens encrypted
- [ ] CORS properly configured
- [ ] No PII in logs

**User Experience:**
- [ ] Critical user flows work end-to-end
- [ ] First-run experience <5 minutes (per PRD success metric)
- [ ] Error messages clear and actionable
- [ ] No white screen crashes (ErrorBoundary working)
- [ ] No errors in production logs (first hour)

**Business Metrics (Week 1):**
- [ ] First-run success rate: Target 80%+
- [ ] Time to first output: Target <5 minutes
- [ ] Processing success rate: Target 95%+
- [ ] Dataset quality (zero PII leakage): Target 90%+

---

## 7. Handoff to Claude Code Master Build Prompt

This `07-QA-DEPLOYMENT.md` specification provides Claude Code Master Build Prompt with:

✅ **73 applicable quality gates** (out of 73+ framework gates)
- Phase 0 gates (17): Pre-flight validation, blocking before any code generation
- Conditional gates (2): Async job processing, PII detection accuracy
- Not applicable gates (5): Redis caching, ClamAV, GraphQL, WebSocket, OAuth provider

✅ **Project-specific verification checklist**
- Data processing accuracy (PII detection 90%+, schema detection 95%+)
- Performance requirements (API <200ms, processing 100K records <5 min)
- Multi-tenant isolation (zero cross-org leakage)
- Data privacy (PII detection before storage, encrypted secrets)

✅ **Deployment configuration for Replit**
- .replit file with port 5000, deployment target cloudrun
- package.json scripts (dev, build, start, migrate, test, lint)
- Environment variables (DATABASE_URL, JWT secrets, Teamwork Desk credentials)
- Health check endpoint specification

✅ **Testing requirements**
- Unit tests: 80%+ coverage, Jest framework
- Integration tests: All 74 endpoints, database transactions
- E2E tests: 5 critical user flows (registration, processing pipeline, etc.)
- Performance tests: 100-500 concurrent users, 100K records
- Security tests: OWASP Top 10, multi-tenant isolation

✅ **Quality metrics expectations**
- First-run code quality: 99%
- Gate pass rate: 100%
- Test coverage: 80%+
- Agent 8 findings: 0-1 minor issues

✅ **Deployment readiness criteria**
- All gates pass
- All endpoints/pages implemented
- Health check operational
- No blocking issues from Agent 8

✅ **Monitoring and rollback procedures**
- Continuous health monitoring
- Incident response process (P0-P3 severity levels)
- Rollback procedures (code revert + database rollback)
- Backup and recovery strategy

Claude Code Master Build Prompt will use this specification to:

1. **Phase 0:** Create all 24 verification scripts (embedded in Build Prompt)
2. **Phase 0-8:** Run applicable gates after each implementation phase
3. **Phase 8:** Verify final deployment readiness with all gates
4. **Phase 8:** Trigger Agent 8 for final code review (expect 0-1 issues)
5. **Throughout:** Ensure 99% first-run production-grade code quality

---

## Agent 7 Complete

**Next Step:** Execute Agent 8 to create `08-CODE-REVIEW-PROTOCOL.md` OR proceed to Claude Code Master Build Prompt execution if all 8 specifications are ready.

**Output File:** `07-QA-DEPLOYMENT.md`

**Date:** 2026-01-29

---

## Document End

**07: QA & Deployment Specification - Foundry v1.0 Complete**

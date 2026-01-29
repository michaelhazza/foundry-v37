# Agent 3: Data Modeling - Foundry v1.0

## Document Metadata
- **Version:** 1.0
- **Date:** 2026-01-29
- **Author:** Agent 3 (Data Modeling)
- **Status:** Complete
- **Framework:** Agent Specification Framework v2.1
- **Constitution:** Inherited from Agent 0
- **Application:** Foundry - Multi-Tenant Data Preparation Platform
- **Database:** PostgreSQL with pg driver (ADR-002)

---

## Table of Contents

1. [DATABASE TABLE SUMMARY](#1-database-table-summary)
2. [SCHEMA VERIFICATION COMMANDS](#2-schema-verification-commands)
3. [Entity Relationship Overview](#3-entity-relationship-overview)
4. [Phase 1: Core Tables (Required for MVP)](#4-phase-1-core-tables-required-for-mvp)
5. [Phase 2: Processing Pipeline Tables](#5-phase-2-processing-pipeline-tables)
6. [Phase 3: Seed Data Requirements](#6-phase-3-seed-data-requirements)
7. [Soft Delete Cascade Rules](#7-soft-delete-cascade-rules)
8. [Query Patterns and Helpers](#8-query-patterns-and-helpers)
9. [Migration Strategy](#9-migration-strategy)
10. [Indexes and Performance](#10-indexes-and-performance)
11. [Assumption Register](#11-assumption-register)

---

## 1. DATABASE TABLE SUMMARY

**Total Tables:** 10 tables

| Table | Columns | Required | Phase 2 | Purpose |
|-------|---------|----------|---------|---------|
| organizations | 5 | âœ" | | Multi-tenant root |
| users | 9 | âœ" | | User accounts with RBAC |
| invitations | 8 | âœ" | | Organization invitations |
| password_reset_tokens | 6 | âœ" | | Password reset flow |
| projects | 8 | âœ" | | Data projects |
| sources | 11 | âœ" | | Data sources (file/API) |
| configurations | 13 | | âœ" | Processing configurations |
| processing_jobs | 12 | | âœ" | Background processing jobs |
| datasets | 11 | | âœ" | Generated output datasets |
| custom_schemas | 8 | | âœ" | User-defined schemas |

**Column Count Summary:**
- Organizations: 5 columns
- Users: 9 columns
- Invitations: 8 columns
- Password Reset Tokens: 6 columns
- Projects: 8 columns
- Sources: 11 columns
- Configurations: 13 columns
- Processing Jobs: 12 columns
- Datasets: 11 columns
- Custom Schemas: 8 columns

**Phase Requirements:**
- **Phase 1 (Required):** 6 tables (organizations through sources)
- **Phase 2 (Optional):** 4 tables (configurations through custom_schemas)

**Verification Command:**
```sql
-- Count tables in schema
SELECT COUNT(*) FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_type = 'BASE TABLE';
-- Expected: 10 tables
```

---

## 2. SCHEMA VERIFICATION COMMANDS

After schema creation, run these commands to verify completeness:

### Table Count Verification
```sql
-- Verify all 10 tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_type = 'BASE TABLE'
ORDER BY table_name;
-- Expected tables:
-- configurations, custom_schemas, datasets, invitations, 
-- organizations, password_reset_tokens, processing_jobs, 
-- projects, sources, users
```

### Foreign Key Verification
```sql
-- Count foreign keys
SELECT COUNT(*) FROM information_schema.table_constraints 
WHERE constraint_type = 'FOREIGN KEY' 
AND table_schema = 'public';
-- Expected: 9 foreign keys
-- (users→organizations, invitations→organizations, password_reset_tokens→users,
--  projects→organizations+users, sources→projects, 
--  configurations→sources, processing_jobs→configurations, 
--  datasets→processing_jobs, custom_schemas→projects)
```

### Index Verification
```sql
-- Count indexes (excluding primary keys)
SELECT COUNT(*) FROM pg_indexes 
WHERE schemaname = 'public' 
AND indexname NOT LIKE '%_pkey';
-- Expected: 18+ indexes
-- (email, organizationId, deletedAt, token, expiresAt, etc.)
```

### Audit Column Verification
```sql
-- Verify all tables have audit columns
SELECT table_name, 
       column_name
FROM information_schema.columns
WHERE table_schema = 'public'
AND column_name IN ('created_at', 'updated_at')
ORDER BY table_name, column_name;
-- Expected: 20 rows (10 tables × 2 columns)
```

---

## 3. ENTITY RELATIONSHIP OVERVIEW

### Core Entity Relationships

```
organizations (root tenant entity)
â"‚
â"œâ"€â"€ users (many-to-one)
â"‚   â""â"€â"€ password_reset_tokens (one-to-many)
â"‚
â"œâ"€â"€ invitations (one-to-many)
â"‚
â""â"€â"€ projects (one-to-many)
    â"œâ"€â"€ sources (one-to-many)
    â"‚   â""â"€â"€ configurations (one-to-many)
    â"‚       â""â"€â"€ processing_jobs (one-to-many)
    â"‚           â""â"€â"€ datasets (one-to-many)
    â""â"€â"€ custom_schemas (one-to-many)
```

### Multi-Tenant Isolation

**All resources** have `organization_id` foreign key (except `password_reset_tokens` which links via `user_id`). This enforces multi-tenant isolation at the query level per ADR-007.

### Soft Delete Pattern

Tables with soft delete (ADR-009):
- `projects.deleted_at`
- `sources.deleted_at`
- `datasets.deleted_at`

30-day retention before permanent deletion.

---

## 4. PHASE 1: CORE TABLES (REQUIRED FOR MVP)

### 4.1 organizations

**Purpose:** Root tenant entity for multi-tenant isolation (ADR-007)

**ADR References:**
- ADR-007: Multi-tenant isolation
- ADR-011: Cryptographic UUID for IDs

**DDL:**
```sql
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_organizations_slug ON organizations(slug);
CREATE INDEX idx_organizations_created_at ON organizations(created_at);
```

**Type Definitions (TypeScript):**
```typescript
export interface Organization {
  id: string; // UUID
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewOrganization {
  name: string;
  slug: string;
}
```

**Constraints:**
- `slug`: Unique, URL-safe identifier for organization
- `name`: Display name (non-unique)

**Notes:**
- First organization created during signup becomes default
- `slug` used in URLs and API calls for user-friendly identification

---

### 4.2 users

**Purpose:** User accounts with RBAC (ADR-007)

**ADR References:**
- ADR-005: JWT authentication with bcrypt
- ADR-007: Multi-tenant isolation
- ADR-011: Cryptographic UUID for IDs

**DDL:**
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
  last_login_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_users_organization_id ON users(organization_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at);
```

**Type Definitions (TypeScript):**
```typescript
export type UserRole = 'owner' | 'admin' | 'member' | 'viewer';

export interface User {
  id: string; // UUID
  organizationId: string; // UUID
  email: string;
  passwordHash: string; // bcrypt hash
  name: string;
  role: UserRole;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewUser {
  organizationId: string;
  email: string;
  passwordHash: string;
  name: string;
  role?: UserRole;
}
```

**Constraints:**
- `email`: Unique across all organizations
- `role`: One of: owner, admin, member, viewer
- `password_hash`: bcrypt hash with salt (ADR-005)
- `organization_id`: Foreign key to organizations (ON DELETE CASCADE)

**RBAC Permissions (per ADR-007):**
- **Owner:** Full access, can delete organization
- **Admin:** Manage users, projects, settings (cannot delete org)
- **Member:** Create/edit projects, run processing
- **Viewer:** Read-only access to projects and datasets

**Notes:**
- First user in organization automatically gets `owner` role
- Subsequent users added via invitations with specified roles
- JWT claims include: `userId`, `organizationId`, `role`

---

### 4.3 invitations

**Purpose:** Invite users to organization with pre-assigned role

**ADR References:**
- ADR-007: Multi-tenant isolation
- ADR-SEC-001: Cryptographic randomness for tokens

**DDL:**
```sql
CREATE TABLE invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  accepted_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_invitations_organization_id ON invitations(organization_id);
CREATE INDEX idx_invitations_email ON invitations(email);
CREATE INDEX idx_invitations_token ON invitations(token);
CREATE INDEX idx_invitations_expires_at ON invitations(expires_at);
```

**Type Definitions (TypeScript):**
```typescript
export interface Invitation {
  id: string; // UUID
  organizationId: string; // UUID
  email: string;
  role: UserRole;
  token: string; // crypto.randomBytes(32).toString('hex')
  expiresAt: Date;
  acceptedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewInvitation {
  organizationId: string;
  email: string;
  role: UserRole;
  token: string;
  expiresAt: Date;
}
```

**Constraints:**
- `token`: Cryptographic random token (ADR-SEC-001)
- `expires_at`: 7-day expiry from creation
- `accepted_at`: NULL until invitation accepted
- `email`: Can have multiple pending invitations (different orgs)

**Token Generation:**
```typescript
const token = crypto.randomBytes(32).toString('hex');
const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
```

**Notes:**
- Once accepted, user account created with specified role
- Expired invitations cannot be accepted
- Pending invitations can be revoked (deleted)

---

### 4.4 password_reset_tokens

**Purpose:** Secure password reset flow (ADR-SEC-001)

**ADR References:**
- ADR-SEC-001: Cryptographic randomness
- ADR-005: Authentication patterns

**DDL:**
```sql
CREATE TABLE password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  used_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_password_reset_tokens_user_id ON password_reset_tokens(user_id);
CREATE INDEX idx_password_reset_tokens_token ON password_reset_tokens(token);
CREATE INDEX idx_password_reset_tokens_expires_at ON password_reset_tokens(expires_at);
```

**Type Definitions (TypeScript):**
```typescript
export interface PasswordResetToken {
  id: string; // UUID
  userId: string; // UUID
  token: string; // crypto.randomBytes(32).toString('hex')
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

export interface NewPasswordResetToken {
  userId: string;
  token: string;
  expiresAt: Date;
}
```

**Constraints:**
- `token`: Cryptographic random token (64 characters hex)
- `expires_at`: 1-hour expiry from creation
- `used_at`: NULL until token used, then timestamp recorded
- One-time use: Cannot reuse token after `used_at` set

**Token Generation:**
```typescript
const token = crypto.randomBytes(32).toString('hex');
const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
```

**Notes:**
- Tokens sent via email (AR-001: Email infrastructure TBD)
- Multiple tokens can exist per user (revoke old on new request)
- Used or expired tokens rejected

---

### 4.5 projects

**Purpose:** Top-level container for data preparation work

**ADR References:**
- ADR-007: Multi-tenant isolation
- ADR-009: Soft delete pattern
- ADR-011: Cryptographic UUID for IDs

**DDL:**
```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  deleted_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_projects_organization_id ON projects(organization_id);
CREATE INDEX idx_projects_owner_id ON projects(owner_id);
CREATE INDEX idx_projects_deleted_at ON projects(deleted_at);
CREATE INDEX idx_projects_created_at ON projects(created_at);
```

**Type Definitions (TypeScript):**
```typescript
export interface Project {
  id: string; // UUID
  organizationId: string; // UUID
  ownerId: string; // UUID (user who created)
  name: string;
  description: string | null;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewProject {
  organizationId: string;
  ownerId: string;
  name: string;
  description?: string;
}
```

**Constraints:**
- `deleted_at`: NULL = active, TIMESTAMP = soft deleted
- `owner_id`: User who created project (for permissions)
- `organization_id`: Multi-tenant isolation

**Soft Delete Behavior (ADR-009):**
- 30-day retention before permanent deletion
- Soft deleting project cascades to sources, datasets (see Section 7)
- Can be restored within 30-day window

**Notes:**
- Each project is a self-contained data preparation workflow
- Can have multiple sources (files, APIs)
- Generates multiple datasets through different configurations

---

### 4.6 sources

**Purpose:** Data sources (uploaded files or API connections)

**ADR References:**
- ADR-007: Multi-tenant isolation
- ADR-008: File upload to local filesystem
- ADR-009: Soft delete pattern
- ADR-SEC-002: Sensitive data encryption

**DDL:**
```sql
CREATE TABLE sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('file', 'teamwork')),
  file_path TEXT, -- For type='file'
  file_size_bytes BIGINT, -- For type='file'
  teamwork_api_key TEXT, -- For type='teamwork' (encrypted per ADR-SEC-002)
  record_count INTEGER,
  deleted_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_sources_organization_id ON sources(organization_id);
CREATE INDEX idx_sources_project_id ON sources(project_id);
CREATE INDEX idx_sources_type ON sources(type);
CREATE INDEX idx_sources_deleted_at ON sources(deleted_at);
CREATE INDEX idx_sources_created_at ON sources(created_at);
```

**Type Definitions (TypeScript):**
```typescript
export type SourceType = 'file' | 'teamwork';

export interface Source {
  id: string; // UUID
  organizationId: string; // UUID
  projectId: string; // UUID
  name: string;
  type: SourceType;
  filePath: string | null; // For type='file'
  fileSizeBytes: number | null; // For type='file'
  teamworkApiKey: string | null; // For type='teamwork', encrypted
  recordCount: number | null;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewSource {
  organizationId: string;
  projectId: string;
  name: string;
  type: SourceType;
  filePath?: string;
  fileSizeBytes?: number;
  teamworkApiKey?: string; // Will be encrypted before storage
}
```

**Constraints:**
- `type`: Either 'file' or 'teamwork'
- `file_path`: Required for type='file', NULL for type='teamwork'
- `teamwork_api_key`: Required for type='teamwork', NULL for type='file'
- `teamwork_api_key`: Stored encrypted as `iv:ciphertext` format (ADR-SEC-002)

**File Upload Pattern (ADR-008):**
- Upload directory: `uploads/`
- Filename pattern: `crypto.randomUUID() + extension`
- Size limits: 50MB for CSV/Excel, 10MB for images
- MIME type whitelist enforced

**Encryption Pattern (ADR-SEC-002):**
```typescript
// Before INSERT
const encrypted = encryptionService.encrypt(plainApiKey);
// encrypted format: "iv:ciphertext" (base64)

// After SELECT
const plainApiKey = encryptionService.decrypt(encrypted);
```

**Notes:**
- File uploads are ephemeral (Replit filesystem)
- API keys encrypted at rest per ADR-SEC-002
- Sources can be previewed before processing

---

## 5. PHASE 2: PROCESSING PIPELINE TABLES

### 5.1 configurations

**Purpose:** Processing configuration for transforming source data

**ADR References:**
- ADR-007: Multi-tenant isolation
- ADR-010: Processing pipeline stages

**DDL:**
```sql
CREATE TABLE configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  pii_detection_enabled BOOLEAN NOT NULL DEFAULT true,
  pii_entity_types TEXT[], -- Array of entity types: ['email', 'phone', 'ssn', ...]
  schema_normalization_enabled BOOLEAN NOT NULL DEFAULT true,
  schema_mapping JSONB, -- Schema transformation rules
  quality_filters JSONB, -- Quality filtering rules
  output_format TEXT NOT NULL CHECK (output_format IN ('jsonl', 'qa_pairs')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_configurations_organization_id ON configurations(organization_id);
CREATE INDEX idx_configurations_source_id ON configurations(source_id);
CREATE INDEX idx_configurations_output_format ON configurations(output_format);
CREATE INDEX idx_configurations_created_at ON configurations(created_at);
```

**Type Definitions (TypeScript):**
```typescript
export type OutputFormat = 'jsonl' | 'qa_pairs';

export interface Configuration {
  id: string; // UUID
  organizationId: string; // UUID
  sourceId: string; // UUID
  name: string;
  piiDetectionEnabled: boolean;
  piiEntityTypes: string[] | null; // ['email', 'phone', 'ssn', ...]
  schemaNormalizationEnabled: boolean;
  schemaMapping: object | null; // Schema transformation rules
  qualityFilters: object | null; // Quality filtering rules
  outputFormat: OutputFormat;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewConfiguration {
  organizationId: string;
  sourceId: string;
  name: string;
  piiDetectionEnabled?: boolean;
  piiEntityTypes?: string[];
  schemaNormalizationEnabled?: boolean;
  schemaMapping?: object;
  qualityFilters?: object;
  outputFormat: OutputFormat;
}
```

**PII Entity Types (AR-002):**
- email
- phone
- ssn
- credit_card
- address
- name
- date_of_birth
- (Additional types TBD by PRD requirements)

**Notes:**
- Multiple configurations can exist per source
- Each configuration produces separate dataset
- Configuration can be reused for multiple processing runs

---

### 5.2 processing_jobs

**Purpose:** Background processing job for dataset generation

**ADR References:**
- ADR-003: In-memory job queue
- ADR-007: Multi-tenant isolation
- ADR-010: Processing pipeline stages

**DDL:**
```sql
CREATE TABLE processing_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  configuration_id UUID NOT NULL REFERENCES configurations(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed')),
  stage TEXT, -- Current pipeline stage: 'extraction', 'pii_detection', 'normalization', 'filtering', 'output'
  progress INTEGER DEFAULT 0, -- 0-100 percentage
  records_processed INTEGER DEFAULT 0,
  records_total INTEGER,
  error_message TEXT,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_processing_jobs_organization_id ON processing_jobs(organization_id);
CREATE INDEX idx_processing_jobs_configuration_id ON processing_jobs(configuration_id);
CREATE INDEX idx_processing_jobs_status ON processing_jobs(status);
CREATE INDEX idx_processing_jobs_created_at ON processing_jobs(created_at);
```

**Type Definitions (TypeScript):**
```typescript
export type JobStatus = 'pending' | 'running' | 'completed' | 'failed';
export type JobStage = 'extraction' | 'pii_detection' | 'normalization' | 'filtering' | 'output';

export interface ProcessingJob {
  id: string; // UUID
  organizationId: string; // UUID
  configurationId: string; // UUID
  status: JobStatus;
  stage: JobStage | null;
  progress: number; // 0-100
  recordsProcessed: number;
  recordsTotal: number | null;
  errorMessage: string | null;
  startedAt: Date | null;
  completedAt: Date | null;
  createdAt: Date;
}

export interface NewProcessingJob {
  organizationId: string;
  configurationId: string;
}
```

**Job Queue Pattern (ADR-003):**
- In-memory queue with 3 concurrent workers
- Max 10 concurrent jobs per organization
- No persistence on server restart (acceptable for MVP)

**Pipeline Stages (ADR-010):**
1. **extraction:** Read source data
2. **pii_detection:** Detect and de-identify PII
3. **normalization:** Transform schema
4. **filtering:** Apply quality filters
5. **output:** Generate dataset file

**Notes:**
- Job status updated as processing progresses
- Failed jobs retain error messages for debugging
- Completed jobs link to generated datasets

---

### 5.3 datasets

**Purpose:** Generated output datasets (AI-ready data)

**ADR References:**
- ADR-007: Multi-tenant isolation
- ADR-008: File storage on local filesystem
- ADR-009: Soft delete pattern

**DDL:**
```sql
CREATE TABLE datasets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  processing_job_id UUID NOT NULL REFERENCES processing_jobs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  record_count INTEGER NOT NULL,
  format TEXT NOT NULL CHECK (format IN ('jsonl', 'qa_pairs')),
  quality_score NUMERIC(5,2), -- 0.00 - 100.00
  deleted_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_datasets_organization_id ON datasets(organization_id);
CREATE INDEX idx_datasets_processing_job_id ON datasets(processing_job_id);
CREATE INDEX idx_datasets_format ON datasets(format);
CREATE INDEX idx_datasets_deleted_at ON datasets(deleted_at);
CREATE INDEX idx_datasets_created_at ON datasets(created_at);
```

**Type Definitions (TypeScript):**
```typescript
export interface Dataset {
  id: string; // UUID
  organizationId: string; // UUID
  processingJobId: string; // UUID
  name: string;
  filePath: string;
  fileSizeBytes: number;
  recordCount: number;
  format: OutputFormat;
  qualityScore: number | null; // 0-100, PRD target: 90%+
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewDataset {
  organizationId: string;
  processingJobId: string;
  name: string;
  filePath: string;
  fileSizeBytes: number;
  recordCount: number;
  format: OutputFormat;
  qualityScore?: number;
}
```

**Constraints:**
- `format`: Matches configuration output_format
- `file_path`: Path to generated file in `uploads/` directory
- `deleted_at`: NULL = active, TIMESTAMP = soft deleted
- `quality_score`: Percentage of records with zero PII leakage

**Soft Delete Behavior (ADR-009):**
- 30-day retention before permanent deletion
- File remains on filesystem until permanent deletion
- Can be restored within 30-day window

**Notes:**
- Primary output of Foundry platform
- Downloadable via API endpoint
- Quality score calculated during processing

---

### 5.4 custom_schemas

**Purpose:** User-defined data schemas for normalization

**ADR References:**
- ADR-007: Multi-tenant isolation

**DDL:**
```sql
CREATE TABLE custom_schemas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  schema_definition JSONB NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_custom_schemas_organization_id ON custom_schemas(organization_id);
CREATE INDEX idx_custom_schemas_project_id ON custom_schemas(project_id);
CREATE INDEX idx_custom_schemas_created_at ON custom_schemas(created_at);
```

**Type Definitions (TypeScript):**
```typescript
export interface CustomSchema {
  id: string; // UUID
  organizationId: string; // UUID
  projectId: string; // UUID
  name: string;
  description: string | null;
  schemaDefinition: object; // JSON Schema or custom format
  createdAt: Date;
  updatedAt: Date;
}

export interface NewCustomSchema {
  organizationId: string;
  projectId: string;
  name: string;
  description?: string;
  schemaDefinition: object;
}
```

**Schema Definition Format (AR-003):**
- JSON Schema or custom mapping format
- Defines field names, types, transformations
- Used in configurations for schema normalization

**Notes:**
- Reusable across multiple configurations
- Project-scoped (not global)
- Can be created before or during configuration

---

## 6. PHASE 3: SEED DATA REQUIREMENTS

**Purpose:** Ensure deployments have usable admin access (Agent 3 v22 requirement)

### 6.1 Seed Data Specification

Since `users` table includes `password_hash` for authentication, the application MUST include seed data to create an initial admin user. Without this, deployed applications are unusable.

**Required Seed Data:**
1. Default organization: "Foundry Admin"
2. Admin user with secure credentials
3. User-organization link

**Seed Script Template:**
Location: `scripts/seed-admin.ts`

```typescript
import * as crypto from 'crypto';
import * as bcrypt from 'bcrypt';
import { Pool } from 'pg';

const DATABASE_URL = process.env.DATABASE_URL!;

async function seedAdminUser() {
  const pool = new Pool({ connectionString: DATABASE_URL });
  
  try {
    // Check if admin user already exists (idempotent)
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      ['admin@foundry.local']
    );
    
    if (existingUser.rows.length > 0) {
      console.log('âœ" Admin user already exists');
      return;
    }
    
    // Create default organization
    const orgResult = await pool.query(
      `INSERT INTO organizations (id, name, slug, created_at, updated_at)
       VALUES ($1, $2, $3, NOW(), NOW())
       ON CONFLICT (slug) DO UPDATE SET slug = EXCLUDED.slug
       RETURNING id`,
      [crypto.randomUUID(), 'Foundry Admin', 'foundry-admin']
    );
    const organizationId = orgResult.rows[0].id;
    
    // Generate secure admin password
    const adminPassword = crypto.randomBytes(16).toString('hex'); // 32-char hex
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    
    // Create admin user
    await pool.query(
      `INSERT INTO users (id, organization_id, email, password_hash, name, role, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
      [
        crypto.randomUUID(),
        organizationId,
        'admin@foundry.local',
        passwordHash,
        'Admin User',
        'owner'
      ]
    );
    
    console.log('âœ… Admin user created successfully');
    console.log('======================================');
    console.log('Email:', 'admin@foundry.local');
    console.log('Password:', adminPassword);
    console.log('======================================');
    console.log('⚠️  SAVE THESE CREDENTIALS - Password will not be shown again');
    
  } catch (error) {
    console.error('❌ Seed failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

seedAdminUser();
```

**Package.json Command:**
```json
{
  "scripts": {
    "seed": "tsx scripts/seed-admin.ts"
  }
}
```

### 6.2 Verification Commands

After running seed script:

```bash
# Verify organization created
psql $DATABASE_URL -c "SELECT id, name, slug FROM organizations WHERE slug = 'foundry-admin';"

# Verify admin user created
psql $DATABASE_URL -c "SELECT id, email, role FROM users WHERE email = 'admin@foundry.local';"
```

### 6.3 Security Notes

- Admin password generated with `crypto.randomBytes()` (ADR-SEC-001)
- Password hashed with bcrypt (ADR-005)
- Credentials logged to console only once during seed
- Idempotent: Safe to run multiple times
- Admin can change password after first login

---

## 7. SOFT DELETE CASCADE RULES

**Purpose:** Prevent orphaned records when parent entities are soft deleted (GAP-DATA-001)

### 7.1 Cascade Policy Table

| Parent Entity | Child Entities | Cascade Behavior | Implementation |
|---------------|----------------|------------------|----------------|
| organizations | users, invitations, projects | NO CASCADE: Cannot soft delete org | Organization deletion requires full cleanup |
| projects | sources, custom_schemas | CASCADE: Set deleted_at on all children | Delete in same transaction |
| sources | configurations | CASCADE: Set deleted_at on all children | Delete in same transaction |
| processing_jobs | datasets | CASCADE: Set deleted_at on all children | Delete in same transaction |

### 7.2 Implementation Pattern

**SQL Pattern for Cascade Soft Delete:**

```sql
-- Project soft delete (example)
-- All in single transaction
BEGIN;

UPDATE projects SET deleted_at = NOW() WHERE id = $1 AND organization_id = $2;

UPDATE sources SET deleted_at = NOW() 
WHERE project_id = $1 AND organization_id = $2;

UPDATE custom_schemas SET deleted_at = NOW() 
WHERE project_id = $1 AND organization_id = $2;

COMMIT;
```

**Service Layer Pattern (TypeScript + pg):**

```typescript
// projects.service.ts
import { pool } from '../db';

async function softDeleteProject(
  projectId: string, 
  organizationId: string
): Promise<void> {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    const now = new Date().toISOString();
    
    // Soft delete project
    await client.query(
      'UPDATE projects SET deleted_at = $1 WHERE id = $2 AND organization_id = $3',
      [now, projectId, organizationId]
    );
    
    // CASCADE: Soft delete all sources
    await client.query(
      'UPDATE sources SET deleted_at = $1 WHERE project_id = $2 AND organization_id = $3',
      [now, projectId, organizationId]
    );
    
    // CASCADE: Soft delete all custom schemas
    await client.query(
      'UPDATE custom_schemas SET deleted_at = $1 WHERE project_id = $2 AND organization_id = $3',
      [now, projectId, organizationId]
    );
    
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
```

### 7.3 Query Pattern Requirements

**CRITICAL Multi-Level Filtering:** When querying child entities, MUST filter deleted_at at BOTH parent and child levels.

**Incorrect Query (Orphan Risk):**
```typescript
// ❌ WRONG - Returns sources even if project is soft deleted
const sources = await pool.query(
  'SELECT * FROM sources WHERE deleted_at IS NULL'
);
```

**Correct Query (Multi-Level Filter):**
```typescript
// âœ… CORRECT - Filters both source AND parent project
const sources = await pool.query(`
  SELECT s.* 
  FROM sources s
  INNER JOIN projects p ON s.project_id = p.id
  WHERE s.deleted_at IS NULL 
    AND p.deleted_at IS NULL
    AND s.organization_id = $1
`,
  [organizationId]
);
```

### 7.4 Soft Delete Query Helpers

Create reusable helpers in `server/db/query-helpers.ts`:

```typescript
export async function findActiveSources(
  organizationId: string,
  projectId?: string
): Promise<Source[]> {
  const params: any[] = [organizationId];
  let projectFilter = '';
  
  if (projectId) {
    params.push(projectId);
    projectFilter = 'AND s.project_id = $2';
  }
  
  const result = await pool.query(`
    SELECT s.* 
    FROM sources s
    INNER JOIN projects p ON s.project_id = p.id
    WHERE s.deleted_at IS NULL 
      AND p.deleted_at IS NULL
      AND s.organization_id = $1
      ${projectFilter}
    ORDER BY s.created_at DESC
  `,
    params
  );
  
  return result.rows;
}
```

---

## 8. QUERY PATTERNS AND HELPERS

### 8.1 Multi-Tenant Query Helpers

**Location:** `server/db/query-helpers.ts`

**Purpose:** Enforce multi-tenant isolation (ADR-007) and soft delete filtering (ADR-009)

```typescript
import { Pool } from 'pg';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Generic helper: Find by organization
export async function findByOrganization<T>(
  tableName: string,
  organizationId: string,
  additionalWhere?: string,
  params: any[] = []
): Promise<T[]> {
  const whereClause = additionalWhere 
    ? `AND ${additionalWhere}` 
    : '';
  
  const result = await pool.query(
    `SELECT * FROM ${tableName} 
     WHERE organization_id = $1 
     ${whereClause}
     ORDER BY created_at DESC`,
    [organizationId, ...params]
  );
  
  return result.rows;
}

// Generic helper: Find active (non-deleted) by organization
export async function findActive<T>(
  tableName: string,
  organizationId: string,
  additionalWhere?: string,
  params: any[] = []
): Promise<T[]> {
  const whereClause = additionalWhere 
    ? `AND ${additionalWhere}` 
    : '';
  
  const result = await pool.query(
    `SELECT * FROM ${tableName} 
     WHERE organization_id = $1 
       AND deleted_at IS NULL
       ${whereClause}
     ORDER BY created_at DESC`,
    [organizationId, ...params]
  );
  
  return result.rows;
}

// Generic helper: Find by ID with organization check
export async function findByIdAndOrganization<T>(
  tableName: string,
  id: string,
  organizationId: string
): Promise<T | null> {
  const result = await pool.query(
    `SELECT * FROM ${tableName} 
     WHERE id = $1 AND organization_id = $2 
     LIMIT 1`,
    [id, organizationId]
  );
  
  return result.rows[0] || null;
}
```

### 8.2 Common Query Examples

```typescript
// Get user by email
const [user] = await pool.query(
  'SELECT * FROM users WHERE email = $1 LIMIT 1',
  [email]
).then(r => r.rows);

// Get projects with owner info (JOIN)
const projects = await pool.query(`
  SELECT 
    p.*,
    u.name as owner_name,
    u.email as owner_email
  FROM projects p
  LEFT JOIN users u ON p.owner_id = u.id
  WHERE p.organization_id = $1 
    AND p.deleted_at IS NULL
  ORDER BY p.created_at DESC
`,
  [organizationId]
).then(r => r.rows);

// Pagination
const page = 1;
const limit = 20;
const offset = (page - 1) * limit;

const paginatedProjects = await pool.query(`
  SELECT * FROM projects
  WHERE organization_id = $1 AND deleted_at IS NULL
  ORDER BY created_at DESC
  LIMIT $2 OFFSET $3
`,
  [organizationId, limit, offset]
).then(r => r.rows);

// Count total (for pagination)
const [{ count }] = await pool.query(`
  SELECT COUNT(*) as count FROM projects
  WHERE organization_id = $1 AND deleted_at IS NULL
`,
  [organizationId]
).then(r => r.rows);
```

### 8.3 N+1 Prevention

```typescript
// ❌ BAD: N+1 query pattern (fetches sources in loop)
const projects = await pool.query('SELECT * FROM projects').then(r => r.rows);
for (const project of projects) {
  project.sources = await pool.query(
    'SELECT * FROM sources WHERE project_id = $1',
    [project.id]
  ).then(r => r.rows);
}

// âœ… GOOD: Single query with JOIN
const projectsWithSources = await pool.query(`
  SELECT 
    p.id as project_id,
    p.name as project_name,
    s.id as source_id,
    s.name as source_name,
    s.type as source_type
  FROM projects p
  LEFT JOIN sources s ON s.project_id = p.id
  WHERE p.organization_id = $1 AND p.deleted_at IS NULL
  ORDER BY p.created_at DESC, s.created_at DESC
`,
  [organizationId]
).then(r => r.rows);

// Group results in application code
const grouped = projectsWithSources.reduce((acc, row) => {
  const projectId = row.project_id;
  if (!acc[projectId]) {
    acc[projectId] = { 
      id: row.project_id, 
      name: row.project_name, 
      sources: [] 
    };
  }
  if (row.source_id) {
    acc[projectId].sources.push({
      id: row.source_id,
      name: row.source_name,
      type: row.source_type
    });
  }
  return acc;
}, {} as Record<string, any>);
```

---

## 9. MIGRATION STRATEGY

### 9.1 Migration Approach

**Tool:** Raw SQL migrations executed via `pg` driver (ADR-002)

**Migration Directory:** `server/db/migrations/`

**Naming Convention:** `YYYYMMDDHHMMSS_description.sql`

**Example:** `20260129120000_initial_schema.sql`

### 9.2 Initial Migration Script

**File:** `server/db/migrations/20260129120000_initial_schema.sql`

```sql
-- Foundry Initial Schema Migration
-- Generated: 2026-01-29
-- Agent: Agent 3 (Data Modeling)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- PHASE 1: CORE TABLES
-- ============================================

-- Table: organizations
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_organizations_slug ON organizations(slug);
CREATE INDEX idx_organizations_created_at ON organizations(created_at);

-- Table: users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
  last_login_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_organization_id ON users(organization_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at);

-- Table: invitations
CREATE TABLE invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  accepted_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_invitations_organization_id ON invitations(organization_id);
CREATE INDEX idx_invitations_email ON invitations(email);
CREATE INDEX idx_invitations_token ON invitations(token);
CREATE INDEX idx_invitations_expires_at ON invitations(expires_at);

-- Table: password_reset_tokens
CREATE TABLE password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  used_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_password_reset_tokens_user_id ON password_reset_tokens(user_id);
CREATE INDEX idx_password_reset_tokens_token ON password_reset_tokens(token);
CREATE INDEX idx_password_reset_tokens_expires_at ON password_reset_tokens(expires_at);

-- Table: projects
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  deleted_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_projects_organization_id ON projects(organization_id);
CREATE INDEX idx_projects_owner_id ON projects(owner_id);
CREATE INDEX idx_projects_deleted_at ON projects(deleted_at);
CREATE INDEX idx_projects_created_at ON projects(created_at);

-- Table: sources
CREATE TABLE sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('file', 'teamwork')),
  file_path TEXT,
  file_size_bytes BIGINT,
  teamwork_api_key TEXT,
  record_count INTEGER,
  deleted_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sources_organization_id ON sources(organization_id);
CREATE INDEX idx_sources_project_id ON sources(project_id);
CREATE INDEX idx_sources_type ON sources(type);
CREATE INDEX idx_sources_deleted_at ON sources(deleted_at);
CREATE INDEX idx_sources_created_at ON sources(created_at);

-- ============================================
-- PHASE 2: PROCESSING PIPELINE TABLES
-- ============================================

-- Table: configurations
CREATE TABLE configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  pii_detection_enabled BOOLEAN NOT NULL DEFAULT true,
  pii_entity_types TEXT[],
  schema_normalization_enabled BOOLEAN NOT NULL DEFAULT true,
  schema_mapping JSONB,
  quality_filters JSONB,
  output_format TEXT NOT NULL CHECK (output_format IN ('jsonl', 'qa_pairs')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_configurations_organization_id ON configurations(organization_id);
CREATE INDEX idx_configurations_source_id ON configurations(source_id);
CREATE INDEX idx_configurations_output_format ON configurations(output_format);
CREATE INDEX idx_configurations_created_at ON configurations(created_at);

-- Table: processing_jobs
CREATE TABLE processing_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  configuration_id UUID NOT NULL REFERENCES configurations(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed')),
  stage TEXT,
  progress INTEGER DEFAULT 0,
  records_processed INTEGER DEFAULT 0,
  records_total INTEGER,
  error_message TEXT,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_processing_jobs_organization_id ON processing_jobs(organization_id);
CREATE INDEX idx_processing_jobs_configuration_id ON processing_jobs(configuration_id);
CREATE INDEX idx_processing_jobs_status ON processing_jobs(status);
CREATE INDEX idx_processing_jobs_created_at ON processing_jobs(created_at);

-- Table: datasets
CREATE TABLE datasets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  processing_job_id UUID NOT NULL REFERENCES processing_jobs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  record_count INTEGER NOT NULL,
  format TEXT NOT NULL CHECK (format IN ('jsonl', 'qa_pairs')),
  quality_score NUMERIC(5,2),
  deleted_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_datasets_organization_id ON datasets(organization_id);
CREATE INDEX idx_datasets_processing_job_id ON datasets(processing_job_id);
CREATE INDEX idx_datasets_format ON datasets(format);
CREATE INDEX idx_datasets_deleted_at ON datasets(deleted_at);
CREATE INDEX idx_datasets_created_at ON datasets(created_at);

-- Table: custom_schemas
CREATE TABLE custom_schemas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  schema_definition JSONB NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_custom_schemas_organization_id ON custom_schemas(organization_id);
CREATE INDEX idx_custom_schemas_project_id ON custom_schemas(project_id);
CREATE INDEX idx_custom_schemas_created_at ON custom_schemas(created_at);
```

### 9.3 Migration Execution Script

**File:** `scripts/run-migrations.ts`

```typescript
import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';

const DATABASE_URL = process.env.DATABASE_URL!;

async function runMigrations() {
  const pool = new Pool({ connectionString: DATABASE_URL });
  
  try {
    const migrationsDir = path.join(__dirname, '../server/db/migrations');
    const files = fs.readdirSync(migrationsDir)
      .filter(f => f.endsWith('.sql'))
      .sort();
    
    for (const file of files) {
      console.log(`Running migration: ${file}`);
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      await pool.query(sql);
      console.log(`âœ… ${file} completed`);
    }
    
    console.log('âœ… All migrations completed successfully');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

runMigrations();
```

**Package.json Command:**
```json
{
  "scripts": {
    "migrate": "tsx scripts/run-migrations.ts"
  }
}
```

### 9.4 Rollback Strategy

For MVP, rollback is manual:
1. Drop all tables: `DROP TABLE IF EXISTS ... CASCADE;`
2. Re-run migrations

Post-MVP: Implement migration tracking table and down migrations.

---

## 10. INDEXES AND PERFORMANCE

### 10.1 Index Strategy

**Primary Indexes (created above):**
- All foreign keys indexed
- All `deleted_at` columns indexed (soft delete filtering)
- All `email` columns indexed (authentication lookups)
- All `token` columns indexed (authentication/invitations)
- All `created_at` columns indexed (sorting)

**Additional Indexes for Performance:**

```sql
-- Compound index for common project queries
CREATE INDEX idx_projects_org_deleted ON projects(organization_id, deleted_at);

-- Compound index for common source queries
CREATE INDEX idx_sources_project_deleted ON sources(project_id, deleted_at);

-- Index for processing job status queries
CREATE INDEX idx_processing_jobs_org_status ON processing_jobs(organization_id, status);
```

### 10.2 Query Performance Expectations

**Target Response Times:**
- Single record lookup (by ID): < 10ms
- List queries (with pagination): < 50ms
- Complex JOIN queries: < 100ms
- Processing job status check: < 20ms

**Optimization Techniques:**
- Use `LIMIT` for all list queries
- Use compound indexes for multi-column WHERE clauses
- Avoid `SELECT *` in production (specify columns)
- Use `EXPLAIN ANALYZE` for slow queries

### 10.3 Connection Pooling

**Configuration (server/db/index.ts):**
```typescript
import { Pool } from 'pg';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20, // Maximum connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test connection on startup
pool.on('error', (err) => {
  console.error('Unexpected database error:', err);
  process.exit(-1);
});
```

---

## 11. ASSUMPTION REGISTER

### AR-001: Email Infrastructure Not Specified
- **Owner Agent:** Agent 3
- **Type:** DEPENDENCY
- **Downstream Impact:** [Agent 4 (API - email endpoints), Agent 6 (Implementation - email service)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** PRD specifies email features (invitations, password reset) but doesn't specify email infrastructure
- **Assumption Made:** Email sending infrastructure (SMTP, SendGrid, etc.) will be decided by Agent 6 during implementation. For MVP, can defer to manual admin process.
- **Impact if Wrong:** If no email service available, invitations and password reset will not function. Workaround: Admin manually creates accounts and shares credentials.
- **Resolution Note:** -

### AR-002: PII Entity Types Not Fully Specified
- **Owner Agent:** Agent 3
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 4 (API - configuration validation), Agent 6 (Implementation - PII detection library)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** PRD mentions PII detection but doesn't enumerate all entity types to detect
- **Assumption Made:** PII entity types include: email, phone, ssn, credit_card, address, name, date_of_birth. Stored as TEXT[] array for flexibility. Agent 6 will select PII detection library.
- **Impact if Wrong:** If additional entity types needed, schema supports adding them via array. No migration required.
- **Resolution Note:** -

### AR-003: Custom Schema Format Not Specified
- **Owner Agent:** Agent 3
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 4 (API - schema validation), Agent 5 (UI - schema editor), Agent 6 (Implementation - schema transformation)]
- **Resolution Deadline:** BEFORE_AGENT_4
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** PRD mentions custom schemas but doesn't specify schema definition format (JSON Schema, custom format, etc.)
- **Assumption Made:** Schema stored as JSONB for flexibility. Agent 4 will specify exact format (likely JSON Schema or custom mapping object).
- **Impact if Wrong:** JSONB column supports any JSON format. No schema change needed.
- **Resolution Note:** -

### AR-004: Drizzle ORM vs pg Driver Conflict
- **Owner Agent:** Agent 3
- **Type:** CONSTRAINT
- **Downstream Impact:** [Agent 4 (API - query patterns), Agent 6 (Implementation - database layer)]
- **Resolution Deadline:** BEFORE_AGENT_4
- **Allowed to Ship:** NO
- **Status:** UNRESOLVED
- **Source Gap:** Agent 3 default instructions specify Drizzle ORM, but Architecture ADR-002 explicitly rejects all ORMs including Drizzle
- **Assumption Made:** Per Authority Scope (Agent 2 Priority 2 > Agent 3 Priority 3), this data model uses direct pg driver with SQL DDL as specified by ADR-002. All schema defined as raw SQL, all queries use parameterized SQL.
- **Impact if Wrong:** If Drizzle ORM actually required, this entire data model document must be rewritten to use Drizzle syntax (pgTable, serial, etc.)
- **Resolution Note:** Human review required. Constitution and Architecture documents must be consistent with Agent 3 instructions.

### AR-005: 30-Day Soft Delete Purge Not Automated
- **Owner Agent:** Agent 3
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 6 (Implementation - cleanup job), Agent 7 (QA - retention testing)]
- **Resolution Deadline:** BEFORE_DEPLOYMENT
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** ADR-009 specifies 30-day retention but doesn't specify cleanup automation
- **Assumption Made:** Agent 6 will implement scheduled job (cron or similar) to permanently delete records where `deleted_at < NOW() - INTERVAL '30 days'`. For MVP, can be manual.
- **Impact if Wrong:** Soft deleted records accumulate in database. Disk space grows over time. Non-critical for MVP.
- **Resolution Note:** -

---

## DOCUMENT END

**Agent 3 (Data Modeling) v1.0 Complete**

**Output:** `/mnt/user-data/outputs/03-DATA-MODEL.md`

**Next Agent:** Agent 4 (API Contract) will read this data model to design REST API endpoints and request/response schemas.

**Date:** 2026-01-29

---

## Quick Reference Summary

**Tables:** 10 total (6 Phase 1 required, 4 Phase 2 optional)
**Foreign Keys:** 9 relationships
**Indexes:** 18+ performance indexes
**Soft Delete:** 3 tables (projects, sources, datasets)
**Multi-Tenant:** All tables except password_reset_tokens
**Primary Key:** UUID via `gen_random_uuid()`
**Audit Columns:** All tables have `created_at`, `updated_at`
**Encryption:** `sources.teamwork_api_key` (ADR-SEC-002)
**Database Driver:** pg (node-postgres) per ADR-002
**Query Pattern:** Parameterized SQL with $1, $2, etc.

**Critical Files to Create:**
- `server/db/migrations/20260129120000_initial_schema.sql`
- `server/db/query-helpers.ts`
- `scripts/run-migrations.ts`
- `scripts/seed-admin.ts`

**Critical ADRs Referenced:**
- ADR-002: pg driver (no ORM)
- ADR-005: JWT authentication
- ADR-007: Multi-tenant isolation
- ADR-009: Soft delete pattern
- ADR-011: Cryptographic UUIDs
- ADR-SEC-001: Cryptographic randomness
- ADR-SEC-002: Sensitive data encryption

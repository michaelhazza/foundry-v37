# Product Requirements Document: Foundry

## Document Metadata
- Version: 1.0
- Date: 2026-01-29
- Author: Agent 1 (Product Definition)
- Status: Complete
- Framework: Agent Specification Framework v2.1
- Constitution: Inherited from Agent 0

---

## 1. Executive Summary

Foundry is a multi-tenant data preparation platform that transforms raw business data from any source into clean, de-identified, structured datasets ready for AI systems, agents, and evaluation workflows.

The platform addresses a critical gap in AI adoption: organizations want to use their own data to power intelligent systems, but the path from "data in systems" to "AI-ready datasets" is fragmented, manual, and technically complex. Foundry eliminates this barrier by providing a universal, configurable preparation layer that works across industries, data types, and AI strategies.

The MVP delivers immediate value through file upload support and the Teamwork Desk API connector, enabling users to generate AI-ready datasets in under five minutes without requiring technical expertise. Success is measured by the ability of a non-technical user to upload a file and download clean, de-identified, structured output within their first session.

This product deploys to Replit as a full-stack monolithic application with PostgreSQL database, targeting 100-500 concurrent users processing up to 100,000 records per project.

**Core Value Proposition:** One platform. Any source. AI-ready data.

---

## 2. Problem Statement

Organizations increasingly need to use their own operational data to power AI agents, internal tools, and intelligent workflows. However, they face four critical barriers:

### 2.1 Fragmented Data Sources
Operational data is scattered across helpdesks, CRMs, document stores, spreadsheets, databases, and internal tools. There is no unified way to extract and combine this information for AI use. Each source requires custom integration code and specialized knowledge.

### 2.2 Privacy and Compliance Risk
Raw business data contains customer PII, internal identifiers, sensitive commercial information, and regulated data. This data cannot be safely used for AI training or evaluation without consistent de-identification and governance controls. Current approaches are manual, error-prone, and inconsistent.

### 2.3 Inconsistent Data Formats
Each source structures data differently. Conversations, tickets, documents, and records all require different handling. AI systems require consistent, predictable structures to perform reliably, but achieving this consistency currently requires custom engineering for every source and use case.

### 2.4 High Technical Barrier
Today, preparing AI-ready datasets requires custom engineering work for every source, schema, and use case. This work is slow (weeks to months), expensive (dedicated data engineers), and difficult to maintain as sources and requirements change.

**Impact:** Without Foundry, organizations either:
- Spend significant engineering resources on custom data preparation pipelines
- Use external datasets that don't reflect their specific domain knowledge
- Abandon AI initiatives due to data readiness challenges
- Risk compliance violations by using raw data without proper de-identification

**With Foundry:** Organizations gain immediate access to their operational data in AI-ready formats, with privacy-first processing, zero custom engineering, and the ability to iterate as their AI strategies evolve.

---

## 3. Success Metrics

| Metric | Target | Measurement Method | Timeframe |
|--------|--------|-------------------|-----------|
| First-Run Success Rate | 80%+ | % of users who successfully generate output in their first session | First 30 days post-MVP |
| Time to First Output | <5 minutes | Median time from project creation to first dataset download | Ongoing |
| Dataset Quality Score | 90%+ | % of de-identified records with zero PII leakage (automated scan) | Per processing run |
| User Retention (Week 1) | 60%+ | % of users who return within 7 days of first session | Weekly cohorts |
| API Connector Adoption | 40%+ | % of active projects using Teamwork Desk connector (vs file upload only) | Monthly |
| Processing Success Rate | 95%+ | % of processing runs that complete without errors | Per processing run |
| Dataset Generation Volume | 1,000+ datasets | Total datasets generated across all organizations | First 90 days |
| Project Completion Rate | 70%+ | % of projects that produce at least one downloaded dataset | Monthly |

**Primary Success Indicator:** A non-technical user can generate a clean, de-identified dataset from their own data without documentation or support within 5 minutes.

---

## 4. User Personas

### Primary Persona: Product Manager - AI/ML Initiatives

**Name:** Sarah Chen  
**Role:** Senior Product Manager, AI Products  
**Organization Size:** 50-500 employees  
**Tech Savvy:** Intermediate (understands concepts, doesn't code)

**Goals:**
- Enable AI product features without waiting for engineering resources
- Prepare evaluation datasets for testing AI agent performance
- Create training data from real customer interactions
- Maintain data privacy compliance for AI initiatives
- Demonstrate ROI on AI investments quickly

**Pain Points:**
- Current process requires weeks of engineering time for each data source
- Manual PII redaction is error-prone and doesn't scale
- Can't iterate quickly on AI experiments due to data preparation bottleneck
- Lacks visibility into data quality and lineage for compliance reporting
- Existing tools are either too technical or too limited in scope

**Behaviors:**
- Works primarily in web interfaces and SaaS tools
- Collaborates with engineering teams but doesn't write production code
- Manages multiple AI initiatives simultaneously
- Needs to demonstrate progress to stakeholders weekly
- Values speed and reliability over advanced customization

**Typical Workflow:**
- Export data from operational systems (Zendesk, Salesforce, etc.)
- Request engineering team to clean and structure data
- Wait 2-4 weeks for engineering to deliver
- Discover data needs changes, repeat cycle
- Eventually compromise on data quality to meet deadlines

**Success with Foundry:**
- Uploads data directly from operational systems
- Configures de-identification rules through UI in minutes
- Downloads AI-ready datasets same day
- Iterates on data requirements without engineering dependencies
- Provides compliance team with full lineage documentation

---

### Secondary Persona: Data Engineer - AI Infrastructure

**Name:** Marcus Rodriguez  
**Role:** Senior Data Engineer  
**Organization Size:** 200-2,000 employees  
**Tech Savvy:** Advanced (writes Python, SQL, infrastructure as code)

**Goals:**
- Reduce time spent on repetitive data preparation tasks
- Standardize data pipelines across multiple AI projects
- Ensure consistent privacy controls across all AI data workflows
- Enable non-technical teams to self-serve for basic data needs
- Focus engineering time on complex ML infrastructure, not data cleaning

**Pain Points:**
- Spends 60% of time on data extraction and cleaning instead of ML infrastructure
- Every new AI project requires custom data preparation code
- Maintaining different de-identification logic for each project creates risk
- Product teams constantly request "one more data source" integration
- Lack of audit trail for data transformations complicates compliance

**Behaviors:**
- Prefers automated, repeatable workflows over manual processes
- Values code quality, testing, and documentation
- Evaluates tools based on extensibility and integration capabilities
- Needs full transparency into data transformations for debugging
- Works closely with security and compliance teams

**Typical Workflow:**
- Receives data preparation request from product team
- Writes custom Python scripts for extraction, cleaning, de-identification
- Creates one-off pipeline for specific use case
- Documents process (if time permits)
- Maintains multiple fragile pipelines as requirements change

**Success with Foundry:**
- Configures reusable data pipelines through UI
- Delegates routine data preparation to product teams
- Maintains centralized de-identification rules across all projects
- Exports processing configurations as code when needed
- Focuses engineering effort on ML model infrastructure

---

### Tertiary Persona: Compliance Officer - Data Privacy

**Name:** Jennifer Patel  
**Role:** Data Privacy & Compliance Manager  
**Organization Size:** 500+ employees  
**Tech Savvy:** Beginner (understands regulations, limited technical knowledge)

**Goals:**
- Ensure AI initiatives comply with GDPR, CCPA, and industry regulations
- Maintain audit trail for all data processing activities
- Prevent PII exposure in AI training datasets
- Validate de-identification effectiveness before data leaves secure systems
- Respond to data subject access requests efficiently

**Pain Points:**
- No visibility into what data is being used for AI projects
- Manual PII redaction processes are inconsistent and hard to verify
- Difficult to audit data transformations in custom Python scripts
- Lack of centralized control over privacy rules across projects
- Post-hoc discovery of PII in AI datasets creates regulatory risk

**Behaviors:**
- Reviews data processing activities through documentation and reports
- Requires evidence of privacy controls for audit purposes
- Collaborates with legal, security, and engineering teams
- Prefers preventive controls over reactive remediation
- Needs clear explanations of technical processes in business terms

**Success with Foundry:**
- Reviews all de-identification rules configured in the platform
- Audits processing lineage for every dataset
- Validates that PII detection is comprehensive and accurate
- Exports compliance reports for regulatory submissions
- Establishes organization-wide privacy policies enforced at platform level

---

## 5. FEATURE COUNT SUMMARY (For Claude Code)

**[CRITICAL] This section provides explicit counts and verification commands for Claude Code to validate implementation completeness.**

### Authentication & User Management
- **API Endpoints:** 8 endpoints
  - POST /api/auth/register
  - POST /api/auth/login
  - POST /api/auth/logout
  - POST /api/auth/refresh
  - GET /api/auth/me
  - PUT /api/auth/profile
  - POST /api/auth/change-password
  - POST /api/auth/invite-user
- **UI Pages:** 4 pages
  - /login
  - /register
  - /profile
  - /invite-users
- **Key Files:**
  - server/routes/auth.routes.ts
  - server/services/auth.service.ts
  - client/pages/LoginPage.tsx
  - client/pages/RegisterPage.tsx
  - client/pages/ProfilePage.tsx
- **Verification:** `grep -c "router\." server/routes/auth.routes.ts` should equal 8

### Organization Management
- **API Endpoints:** 6 endpoints
  - POST /api/organizations
  - GET /api/organizations/:id
  - PUT /api/organizations/:id
  - GET /api/organizations/:id/members
  - POST /api/organizations/:id/members
  - DELETE /api/organizations/:id/members/:userId
- **UI Pages:** 2 pages
  - /organization/settings
  - /organization/members
- **Key Files:**
  - server/routes/organizations.routes.ts
  - server/services/organizations.service.ts
  - client/pages/OrganizationSettingsPage.tsx
  - client/pages/OrganizationMembersPage.tsx
- **Verification:** `grep -c "router\." server/routes/organizations.routes.ts` should equal 6

### Project Management
- **API Endpoints:** 9 endpoints
  - POST /api/projects
  - GET /api/projects
  - GET /api/projects/:id
  - PUT /api/projects/:id
  - DELETE /api/projects/:id
  - POST /api/projects/:id/duplicate
  - GET /api/projects/:id/processing-runs
  - GET /api/projects/:id/datasets
  - POST /api/projects/:id/archive
- **UI Pages:** 5 pages
  - /projects
  - /projects/new
  - /projects/:id
  - /projects/:id/edit
  - /projects/:id/history
- **Key Files:**
  - server/routes/projects.routes.ts
  - server/services/projects.service.ts
  - client/pages/ProjectsListPage.tsx
  - client/pages/ProjectDetailPage.tsx
  - client/pages/CreateProjectPage.tsx
- **Verification:** `grep -c "router\." server/routes/projects.routes.ts` should equal 9

### Data Source Management
- **API Endpoints:** 12 endpoints
  - POST /api/sources/file-upload
  - GET /api/sources
  - GET /api/sources/:id
  - PUT /api/sources/:id
  - DELETE /api/sources/:id
  - GET /api/sources/:id/preview
  - POST /api/sources/teamwork/connect
  - POST /api/sources/teamwork/test-connection
  - GET /api/sources/teamwork/tickets
  - GET /api/sources/supported-types
  - POST /api/sources/:id/refresh
  - GET /api/sources/:id/metadata
- **UI Pages:** 4 pages
  - /sources
  - /sources/add
  - /sources/:id
  - /sources/:id/configure
- **Key Files:**
  - server/routes/sources.routes.ts
  - server/services/sources.service.ts
  - server/services/teamwork.service.ts
  - client/pages/SourcesListPage.tsx
  - client/pages/AddSourcePage.tsx
- **Verification:** `grep -c "router\." server/routes/sources.routes.ts` should equal 12

### Processing Pipeline & Configuration
- **API Endpoints:** 10 endpoints
  - POST /api/projects/:id/process
  - GET /api/projects/:id/process/status
  - POST /api/projects/:id/config/deidentification
  - GET /api/projects/:id/config
  - PUT /api/projects/:id/config
  - POST /api/projects/:id/config/validate
  - GET /api/projects/:id/config/preview
  - POST /api/projects/:id/process/stop
  - GET /api/projects/:id/process/logs
  - POST /api/projects/:id/config/schema-mapping
- **UI Pages:** 4 pages
  - /projects/:id/configure
  - /projects/:id/process
  - /projects/:id/process/status
  - /projects/:id/configure/deidentification
- **Key Files:**
  - server/routes/processing.routes.ts
  - server/services/processing.service.ts
  - server/services/deidentification.service.ts
  - client/pages/ConfigureProjectPage.tsx
  - client/pages/ProcessStatusPage.tsx
- **Verification:** `grep -c "router\." server/routes/processing.routes.ts` should equal 10

### Dataset Management & Export
- **API Endpoints:** 8 endpoints
  - GET /api/datasets
  - GET /api/datasets/:id
  - GET /api/datasets/:id/download
  - DELETE /api/datasets/:id
  - GET /api/datasets/:id/preview
  - GET /api/datasets/:id/stats
  - POST /api/datasets/:id/regenerate
  - GET /api/datasets/:id/lineage
- **UI Pages:** 3 pages
  - /datasets
  - /datasets/:id
  - /datasets/:id/preview
- **Key Files:**
  - server/routes/datasets.routes.ts
  - server/services/datasets.service.ts
  - server/services/export.service.ts
  - client/pages/DatasetsListPage.tsx
  - client/pages/DatasetDetailPage.tsx
- **Verification:** `grep -c "router\." server/routes/datasets.routes.ts` should equal 8

### Canonical Schema Management
- **API Endpoints:** 6 endpoints
  - GET /api/schemas
  - GET /api/schemas/:id
  - POST /api/schemas/validate
  - GET /api/schemas/:id/fields
  - POST /api/schemas/:id/test-mapping
  - GET /api/schemas/recommended
- **UI Pages:** 2 pages
  - /schemas
  - /schemas/:id
- **Key Files:**
  - server/routes/schemas.routes.ts
  - server/services/schemas.service.ts
  - client/pages/SchemasListPage.tsx
  - client/pages/SchemaDetailPage.tsx
- **Verification:** `grep -c "router\." server/routes/schemas.routes.ts` should equal 6

### Dashboard & Analytics
- **API Endpoints:** 4 endpoints
  - GET /api/dashboard/overview
  - GET /api/dashboard/recent-activity
  - GET /api/dashboard/usage-stats
  - GET /api/dashboard/quality-metrics
- **UI Pages:** 1 page
  - /dashboard
- **Key Files:**
  - server/routes/dashboard.routes.ts
  - server/services/analytics.service.ts
  - client/pages/DashboardPage.tsx
- **Verification:** `grep -c "router\." server/routes/dashboard.routes.ts` should equal 4

### **TOTAL COUNTS**
- **Total API Endpoints:** 63 endpoints
- **Total UI Pages:** 25 pages
- **Total Database Tables:** 12 tables (see Data Modeling assumptions)
- **Total Service Files:** 15 services

### **Verification Commands for Claude Code**
```bash
# Verify total endpoint count across all route files
find server/routes -name "*.routes.ts" -exec grep -h "router\." {} \; | wc -l
# Expected: 63

# Verify total page count
find client/pages -name "*Page.tsx" | wc -l
# Expected: 25

# Verify service files
find server/services -name "*.service.ts" | wc -l
# Expected: 15
```

---

## 6. MVP SCOPE BOUNDARIES (For Claude Code)

**[CRITICAL] This section defines explicit IN/OUT scope to prevent feature creep and implementation gaps.**

### IN SCOPE - MVP FEATURES (Must Ship)

**Authentication & User Management:**
- [✓] User registration with email verification
- [✓] Email/password login with JWT tokens
- [✓] Profile management (name, email, password change)
- [✓] Organization invitation system (invite-only onboarding)
- [✓] Session management (24h token expiry)

**Organization Management:**
- [✓] Single organization per user (no multi-org support in MVP)
- [✓] Organization creation during registration
- [✓] Organization settings (name, configuration)
- [✓] Member management (view members, invite, remove)
- [✓] Role-based access control (Owner, Admin, Member)

**Project Management:**
- [✓] Create new project with name and description
- [✓] View list of all projects in organization
- [✓] View project details and status
- [✓] Edit project configuration
- [✓] Delete project (soft delete with 30-day retention)
- [✓] Project processing history view
- [✓] Duplicate existing project configuration

**Data Source Management:**
- [✓] File upload (CSV, Excel, JSON)
- [✓] Automatic column detection and preview
- [✓] File metadata storage (filename, size, upload date)
- [✓] Teamwork Desk API connector with OAuth
- [✓] Test connection functionality
- [✓] Source data cached for 30 days
- [✓] Manual source refresh capability

**Processing Pipeline:**
- [✓] PII detection (email, phone, SSN, credit card)
- [✓] Automatic de-identification with masking
- [✓] Custom masking rules per project
- [✓] Schema normalization to conversational format
- [✓] Quality filtering (empty fields, duplicate detection)
- [✓] Role identification in conversational data (agent/customer)
- [✓] Manual batch processing (trigger and monitor)
- [✓] Processing status tracking (queued, running, complete, failed)
- [✓] Processing logs and error reporting

**Dataset Management:**
- [✓] View list of generated datasets
- [✓] Dataset metadata (created date, record count, size)
- [✓] Download dataset in JSONL format
- [✓] Download dataset in Q&A pairs format
- [✓] Dataset preview (first 100 records)
- [✓] Dataset statistics (PII detected, records processed, quality score)
- [✓] Processing lineage (source → transformations → output)
- [✓] Dataset retention (persist until manually deleted)
- [✓] Regenerate dataset from cached source data

**Configuration Management:**
- [✓] De-identification rule configuration UI
- [✓] Field mapping for schema normalization
- [✓] Quality filter configuration
- [✓] Output format selection
- [✓] Configuration validation before processing
- [✓] Configuration preview with sample data

**Dashboard & Analytics:**
- [✓] Organization overview (total projects, datasets, processing runs)
- [✓] Recent activity feed (last 10 actions)
- [✓] Usage statistics (data processed, datasets generated)
- [✓] Quality metrics (average PII detection rate, processing success rate)

### OUT OF SCOPE - Post-MVP Features (Explicitly Deferred)

**Authentication & User Management:**
- [✗] Social login (Google, GitHub, etc.)
- [✗] SSO/SAML integration
- [✗] Multi-factor authentication
- [✗] API key management for programmatic access
- [✗] User activity audit logs
- [✗] Password reset flow (manual admin recovery only in MVP)

**Organization Management:**
- [✗] Multi-organization membership per user
- [✗] Organization switcher UI
- [✗] Hierarchical organization structures
- [✗] Fine-grained permission system (beyond Owner/Admin/Member)
- [✗] Organization usage billing and quotas
- [✗] Organization transfer/ownership change

**Project Management:**
- [✗] Project templates (pre-configured project types)
- [✗] Project tags and categorization
- [✗] Project sharing across organizations
- [✗] Project version history/snapshots
- [✗] Automated project scheduling (recurring processing)
- [✗] Project archiving (soft delete only in MVP)

**Data Source Management:**
- [✗] Additional API connectors (Zendesk, Freshdesk, Intercom, HubSpot, Salesforce)
- [✗] Database direct connections (PostgreSQL, MySQL)
- [✗] Slack integration
- [✗] Notion integration
- [✗] Real-time data streaming
- [✗] Webhook triggers for source updates
- [✗] Automated source polling/refresh
- [✗] Source data versioning

**Processing Pipeline:**
- [✗] Advanced NLP processing (topic extraction, intent classification)
- [✗] Sentiment analysis
- [✗] Automatic categorization
- [✗] Custom enrichment plugins
- [✗] External data enrichment (geocoding, company data)
- [✗] Multi-language support (English only in MVP)
- [✗] Custom PII entity types beyond standard patterns
- [✗] Machine learning-based PII detection

**Dataset Management:**
- [✗] Additional export formats (CSV, Parquet, Avro)
- [✗] Direct push to AI training platforms (OpenAI, Anthropic, etc.)
- [✗] Cloud storage integrations (S3, GCS, Azure Blob)
- [✗] Dataset versioning and diff
- [✗] Dataset merging/combining
- [✗] Incremental dataset updates
- [✗] Dataset access control (beyond organization-level)

**Configuration Management:**
- [✗] Visual pipeline builder (drag-and-drop)
- [✗] Configuration version control
- [✗] Configuration import/export
- [✗] Configuration marketplace/sharing
- [✗] A/B testing configurations

**Analytics & Monitoring:**
- [✗] Advanced analytics dashboards
- [✗] Cost tracking and optimization recommendations
- [✗] Data quality trend analysis
- [✗] Processing performance metrics
- [✗] Export usage reports
- [✗] Compliance audit reports (detailed)

**Platform Features:**
- [✗] Self-service onboarding (invite-only in MVP)
- [✗] Usage-based billing
- [✗] Connector marketplace
- [✗] Schema marketplace
- [✗] Custom schema creation (pre-defined schemas only)
- [✗] Webhook notifications
- [✗] Email notifications
- [✗] In-app notifications
- [✗] Mobile apps (web-only in MVP)

### Implementation Priority Verification

**Claude Code must verify during implementation:**
```bash
# Verify no out-of-scope features were implemented
grep -r "social.*login\|OAuth.*Google\|SAML" server/ client/
# Expected: No matches (empty result)

grep -r "project.*template\|template.*library" server/ client/
# Expected: No matches (empty result)

grep -r "webhook\|notification.*email\|notification.*push" server/ client/
# Expected: No matches (empty result)
```

**Warning:** If any out-of-scope features appear in codebase during Agent 8 audit, implementation has deviated from spec. Remove or document as assumption violation.

---

## 7. User Stories

### MVP User Stories

**[Priority: P1 - Critical for MVP]**

#### US-AUTH-001: User Registration (Size: M)
**As a** new user  
**I want to** register for Foundry with my work email  
**So that** I can access the platform and create my first organization

**Acceptance Criteria:**
- User visits registration page
- User provides first name, last name, email, and password
- System validates email format and password strength (min 8 characters, 1 uppercase, 1 number)
- System sends verification email with confirmation link
- User clicks confirmation link and is marked as verified
- System creates organization with user as Owner
- User is redirected to dashboard after verification
- System prevents duplicate email registration
- System displays clear error messages for validation failures

**Dependencies:** None (foundational)

---

#### US-AUTH-002: User Login (Size: S)
**As a** registered user  
**I want to** log in to Foundry with my credentials  
**So that** I can access my organization's projects and data

**Acceptance Criteria:**
- User visits login page
- User provides email and password
- System validates credentials against stored hash
- System generates JWT token with 24h expiry
- System returns token and user profile data
- User is redirected to dashboard
- System displays error for invalid credentials
- System prevents login for unverified emails

**Dependencies:** US-AUTH-001

---

#### US-AUTH-003: User Profile Management (Size: S)
**As a** logged-in user  
**I want to** update my profile information  
**So that** my account details remain current

**Acceptance Criteria:**
- User navigates to profile page
- User sees current first name, last name, and email
- User can edit first name and last name
- User can change password with current password verification
- System validates new password strength
- System saves changes and displays success confirmation
- System prevents email changes (support-only in MVP)

**Dependencies:** US-AUTH-002

---

#### US-AUTH-004: Organization User Invitation (Size: M)
**As an** organization Owner or Admin  
**I want to** invite team members to my organization  
**So that** we can collaborate on data preparation projects

**Acceptance Criteria:**
- User navigates to organization members page
- User clicks "Invite Member" button
- User provides invitee email and selects role (Admin or Member)
- System sends invitation email with registration link
- Invitee completes registration via invite link
- System adds invitee to organization with specified role
- System prevents duplicate invitations to same email
- System displays list of pending and accepted invitations

**Dependencies:** US-AUTH-001, US-ORG-001

---

#### US-ORG-001: Organization Management (Size: M)
**As an** organization Owner  
**I want to** configure my organization settings  
**So that** I can control organization-level defaults and branding

**Acceptance Criteria:**
- User navigates to organization settings page
- User sees organization name, created date, and member count
- User can edit organization name
- System saves changes and displays confirmation
- System enforces unique organization names within platform
- User can view organization ID for reference

**Dependencies:** US-AUTH-001

---

#### US-ORG-002: View Organization Members (Size: S)
**As an** organization Owner or Admin  
**I want to** view all members of my organization  
**So that** I can understand who has access to our data

**Acceptance Criteria:**
- User navigates to organization members page
- User sees list of all members with name, email, role, and join date
- List displays Owner, Admins, and Members separately
- User can search/filter members by name or email
- System displays member count
- User can see last login date for each member

**Dependencies:** US-AUTH-001, US-ORG-001

---

#### US-ORG-003: Remove Organization Member (Size: S)
**As an** organization Owner or Admin  
**I want to** remove members from my organization  
**So that** former team members no longer have access to our data

**Acceptance Criteria:**
- User navigates to organization members page
- User clicks "Remove" button next to member name
- System displays confirmation dialog
- User confirms removal
- System removes member from organization
- Removed member loses access to all organization projects
- System prevents Owner from removing themselves
- System displays success confirmation

**Dependencies:** US-ORG-002

---

#### US-PROJ-001: Create New Project (Size: M)
**As a** user  
**I want to** create a new data preparation project  
**So that** I can configure how my data should be processed

**Acceptance Criteria:**
- User navigates to projects list page
- User clicks "Create Project" button
- User provides project name and optional description
- System validates name is unique within organization
- System creates project in "Draft" status
- User is redirected to project configuration page
- System displays success confirmation
- System records creation timestamp and creator

**Dependencies:** US-AUTH-002, US-ORG-001

---

#### US-PROJ-002: View Projects List (Size: S)
**As a** user  
**I want to** view all projects in my organization  
**So that** I can select which project to work on

**Acceptance Criteria:**
- User navigates to projects list page
- User sees all projects with name, description, status, last modified date
- List displays projects in reverse chronological order (most recent first)
- User can filter projects by status (Draft, Configured, Processing, Complete)
- User can search projects by name or description
- User can click project to view details
- System displays empty state if no projects exist

**Dependencies:** US-AUTH-002

---

#### US-PROJ-003: View Project Details (Size: M)
**As a** user  
**I want to** view detailed information about a specific project  
**So that** I can understand its configuration and processing history

**Acceptance Criteria:**
- User selects project from list
- User sees project name, description, created date, last modified date
- User sees associated data sources
- User sees processing configuration summary
- User sees list of generated datasets
- User sees recent processing runs with status
- User can navigate to configure, process, or view datasets
- System displays project status (Draft, Configured, Processing, Complete, Failed)

**Dependencies:** US-PROJ-002

---

#### US-PROJ-004: Edit Project Configuration (Size: M)
**As a** user  
**I want to** update my project's name and description  
**So that** I can keep project information current and clear

**Acceptance Criteria:**
- User navigates to project details page
- User clicks "Edit" button
- User modifies project name or description
- System validates name is unique within organization
- System saves changes and displays confirmation
- System updates "last modified" timestamp
- User sees updated information immediately

**Dependencies:** US-PROJ-003

---

#### US-PROJ-005: Delete Project (Size: M)
**As a** user with appropriate permissions  
**I want to** delete a project I no longer need  
**So that** my project list remains organized

**Acceptance Criteria:**
- User navigates to project details page
- User clicks "Delete Project" button
- System displays warning about data loss
- User confirms deletion
- System soft-deletes project (marks as deleted, retains 30 days)
- System removes project from active projects list
- System retains associated datasets and source data during retention period
- System prevents deletion of projects with active processing runs

**Dependencies:** US-PROJ-003

---

#### US-PROJ-006: View Project Processing History (Size: M)
**As a** user  
**I want to** view all processing runs for a project  
**So that** I can track processing attempts and diagnose failures

**Acceptance Criteria:**
- User navigates to project processing history page
- User sees list of all processing runs with timestamp, status, duration, record count
- List displays runs in reverse chronological order
- User can filter by status (Queued, Running, Complete, Failed)
- User can view processing logs for each run
- User can see error messages for failed runs
- System displays empty state if no processing runs exist

**Dependencies:** US-PROJ-003

---

#### US-SOURCE-001: Upload File as Data Source (Size: L)
**As a** user  
**I want to** upload a file (CSV, Excel, JSON) as a data source  
**So that** I can prepare it for AI use

**Acceptance Criteria:**
- User navigates to add source page
- User selects "File Upload" option
- User drags and drops file or clicks to browse
- System validates file type (CSV, Excel .xlsx, JSON)
- System validates file size (max 100MB)
- System uploads file and extracts metadata
- System automatically detects columns and data types
- System displays file preview (first 10 rows)
- User confirms source or cancels
- System stores file in secure storage
- System displays success confirmation

**Dependencies:** US-PROJ-001

---

#### US-SOURCE-002: View Data Sources List (Size: S)
**As a** user  
**I want to** view all data sources in my organization  
**So that** I can select sources to use in projects

**Acceptance Criteria:**
- User navigates to sources list page
- User sees all sources with name, type, size, upload/connection date
- List groups sources by type (File, API)
- User can search sources by name
- User can filter sources by type
- User can click source to view details
- System displays empty state if no sources exist

**Dependencies:** US-AUTH-002

---

#### US-SOURCE-003: View Data Source Details (Size: M)
**As a** user  
**I want to** view detailed information about a data source  
**So that** I can understand its structure and contents

**Acceptance Criteria:**
- User selects source from list
- User sees source name, type, size, upload/connection date
- User sees column names and data types (for structured data)
- User sees sample data (first 100 rows)
- User sees which projects use this source
- User can download original source data
- User can refresh source data (re-upload or re-fetch from API)

**Dependencies:** US-SOURCE-002

---

#### US-SOURCE-004: Connect Teamwork Desk API (Size: XL)
**As a** user  
**I want to** connect my Teamwork Desk account as a data source  
**So that** I can prepare support ticket data for AI training

**Acceptance Criteria:**
- User navigates to add source page
- User selects "Teamwork Desk" connector
- User provides Teamwork Desk domain and API key
- System tests connection and validates credentials
- System displays success or error message
- System fetches list of available ticket queues
- User selects which queues to import
- System fetches ticket data from selected queues
- System displays preview of fetched data
- User confirms and system stores connection configuration
- System caches fetched data for 30 days

**Dependencies:** US-PROJ-001

---

#### US-SOURCE-005: Test API Connection (Size: M)
**As a** user  
**I want to** test my API connection before saving  
**So that** I can verify credentials are correct

**Acceptance Criteria:**
- User provides API credentials in connection form
- User clicks "Test Connection" button
- System attempts connection with provided credentials
- System displays success message if connection works
- System displays specific error message if connection fails
- User can proceed to save connection only if test succeeds
- System displays connection metadata (account name, available data)

**Dependencies:** US-SOURCE-004

---

#### US-SOURCE-006: Refresh API Source Data (Size: M)
**As a** user  
**I want to** manually refresh data from API sources  
**So that** I can process the latest data

**Acceptance Criteria:**
- User navigates to API source details page
- User clicks "Refresh Data" button
- System re-fetches data from API using stored credentials
- System displays progress indicator
- System updates cached data with new results
- System displays refresh timestamp
- System shows record count delta (records added/removed)
- User sees updated preview of source data

**Dependencies:** US-SOURCE-004

---

#### US-SOURCE-007: Delete Data Source (Size: M)
**As a** user  
**I want to** delete a data source I no longer need  
**So that** my sources list remains organized

**Acceptance Criteria:**
- User navigates to source details page
- User clicks "Delete Source" button
- System checks if source is used in any active projects
- System displays warning if source is in use
- User confirms deletion
- System soft-deletes source (marks as deleted, retains 30 days)
- System removes source from sources list
- System retains cached data during retention period

**Dependencies:** US-SOURCE-003

---

#### US-CONFIG-001: Configure De-identification Rules (Size: L)
**As a** user  
**I want to** define which PII should be detected and how it should be masked  
**So that** my datasets are safe for AI use

**Acceptance Criteria:**
- User navigates to project configuration page
- User sees list of PII entity types (email, phone, SSN, credit card, names, addresses)
- User can toggle detection on/off for each entity type
- User can select masking strategy per entity type (redact, hash, tokenize, partial mask)
- User can add custom regex patterns for domain-specific PII
- System validates regex patterns
- User can preview de-identification on sample data
- System displays which fields will be affected
- System saves configuration and displays confirmation

**Dependencies:** US-PROJ-001, US-SOURCE-001

---

#### US-CONFIG-002: Configure Schema Mapping (Size: L)
**As a** user  
**I want to** map source fields to canonical schema fields  
**So that** my output data has consistent structure

**Acceptance Criteria:**
- User navigates to schema mapping configuration
- User sees source data structure (columns/fields)
- User sees target canonical schema (conversational format in MVP)
- User maps source fields to schema fields via dropdown or drag-and-drop
- System suggests automatic mappings based on field names
- User can accept or override automatic suggestions
- User can preview mapped output structure
- System validates all required schema fields are mapped
- System saves mapping configuration

**Dependencies:** US-CONFIG-001, US-SOURCE-001

---

#### US-CONFIG-003: Configure Quality Filters (Size: M)
**As a** user  
**I want to** define quality criteria for records  
**So that** low-quality data is excluded from my datasets

**Acceptance Criteria:**
- User navigates to quality filter configuration
- User can set minimum required fields (records missing these are filtered)
- User can enable duplicate detection
- User can set minimum text length thresholds
- User can enable filtering of empty/null records
- User can preview filter impact on sample data
- System displays estimated record retention percentage
- System saves filter configuration

**Dependencies:** US-CONFIG-002

---

#### US-CONFIG-004: Select Output Format (Size: M)
**As a** user  
**I want to** choose the format for my exported dataset  
**So that** it matches my AI system's requirements

**Acceptance Criteria:**
- User navigates to output format configuration
- User sees available formats (Conversational JSONL, Q&A Pairs)
- User selects desired format
- User sees format schema documentation
- User can preview output format with sample data
- System saves format selection
- System validates format is compatible with configured schema

**Dependencies:** US-CONFIG-003

---

#### US-CONFIG-005: Validate Configuration Before Processing (Size: M)
**As a** user  
**I want to** validate my project configuration  
**So that** I can identify issues before processing large datasets

**Acceptance Criteria:**
- User completes all configuration steps
- User clicks "Validate Configuration" button
- System checks all required fields are mapped
- System checks de-identification rules are defined
- System checks output format is selected
- System checks data sources are accessible
- System runs validation on sample data (first 100 records)
- System displays validation results with specific issues
- System prevents processing if critical errors exist
- System allows processing if only warnings exist

**Dependencies:** US-CONFIG-004

---

#### US-PROCESS-001: Trigger Manual Processing (Size: L)
**As a** user  
**I want to** manually trigger data processing  
**So that** I can generate AI-ready datasets

**Acceptance Criteria:**
- User navigates to project processing page
- User reviews configuration summary
- User clicks "Start Processing" button
- System validates configuration is complete
- System creates processing run record
- System queues processing job
- System displays processing status page
- User sees progress indicator
- System processes data according to configuration
- System generates dataset when complete
- System displays success or error message

**Dependencies:** US-CONFIG-005

---

#### US-PROCESS-002: View Processing Status (Size: M)
**As a** user  
**I want to** monitor the status of an active processing run  
**So that** I know when my dataset is ready

**Acceptance Criteria:**
- User navigates to processing status page
- User sees current status (Queued, Running, Complete, Failed)
- User sees progress percentage (if available)
- User sees estimated time remaining (if available)
- User sees current processing stage
- User sees record count processed so far
- Page auto-refreshes every 5 seconds during processing
- User sees completion time when finished
- User can navigate to dataset when complete

**Dependencies:** US-PROCESS-001

---

#### US-PROCESS-003: View Processing Logs (Size: M)
**As a** user  
**I want to** view detailed logs of a processing run  
**So that** I can diagnose failures or understand processing behavior

**Acceptance Criteria:**
- User navigates to processing run details
- User sees timestamped log entries for each processing stage
- User sees warnings and errors highlighted
- User sees statistics (records processed, PII detected, records filtered)
- User can filter logs by severity (info, warning, error)
- User can search logs by keyword
- User can download logs as text file
- System displays stack traces for errors

**Dependencies:** US-PROCESS-002

---

#### US-PROCESS-004: Stop Processing Run (Size: M)
**As a** user  
**I want to** stop an in-progress processing run  
**So that** I can cancel jobs with incorrect configuration

**Acceptance Criteria:**
- User navigates to processing status page for running job
- User clicks "Stop Processing" button
- System displays confirmation dialog
- User confirms stop action
- System gracefully stops processing
- System marks run as "Stopped by User"
- System saves partial results (if any)
- System displays stop confirmation message

**Dependencies:** US-PROCESS-002

---

#### US-DATASET-001: View Datasets List (Size: S)
**As a** user  
**I want to** view all generated datasets  
**So that** I can select which dataset to download or inspect

**Acceptance Criteria:**
- User navigates to datasets list page
- User sees all datasets with name, project, created date, record count, file size
- List displays datasets in reverse chronological order
- User can filter datasets by project
- User can search datasets by name
- User can click dataset to view details
- System displays empty state if no datasets exist

**Dependencies:** US-PROCESS-001

---

#### US-DATASET-002: View Dataset Details (Size: M)
**As a** user  
**I want to** view detailed information about a dataset  
**So that** I can understand its contents and quality

**Acceptance Criteria:**
- User selects dataset from list
- User sees dataset name, created date, record count, file size
- User sees associated project and source data
- User sees quality metrics (PII detected, records filtered, quality score)
- User sees processing configuration used
- User sees output format
- User can preview first 100 records
- User can download complete dataset

**Dependencies:** US-DATASET-001

---

#### US-DATASET-003: Download Dataset (Size: M)
**As a** user  
**I want to** download a generated dataset  
**So that** I can use it in my AI systems

**Acceptance Criteria:**
- User navigates to dataset details page
- User clicks "Download Dataset" button
- System generates download file in configured format (JSONL or Q&A pairs)
- System initiates browser download
- File downloads with descriptive filename (project-name_timestamp.jsonl)
- Downloaded file contains all processed records
- System logs download event for audit trail

**Dependencies:** US-DATASET-002

---

#### US-DATASET-004: Preview Dataset Records (Size: M)
**As a** user  
**I want to** preview dataset contents before downloading  
**So that** I can verify quality and structure

**Acceptance Criteria:**
- User navigates to dataset preview page
- User sees first 100 records formatted for readability
- User can navigate through preview (pagination or scroll)
- User sees record structure matches configured output format
- User can search within preview
- User sees PII is properly masked in preview
- System displays record count and preview limitation notice

**Dependencies:** US-DATASET-002

---

#### US-DATASET-005: View Dataset Statistics (Size: M)
**As a** user  
**I want to** view statistical information about a dataset  
**So that** I can assess data quality and characteristics

**Acceptance Criteria:**
- User navigates to dataset statistics page
- User sees total record count
- User sees PII detection statistics (count per entity type)
- User sees quality metrics (records filtered, filter reasons)
- User sees processing time and timestamp
- User sees data distribution charts (if applicable)
- User sees field completeness percentages

**Dependencies:** US-DATASET-002

---

#### US-DATASET-006: View Processing Lineage (Size: M)
**As a** user  
**I want to** view the complete lineage of a dataset  
**So that** I can understand how source data was transformed

**Acceptance Criteria:**
- User navigates to dataset lineage page
- User sees source data information
- User sees processing configuration used
- User sees transformation steps applied (de-identification, filtering, normalization)
- User sees timestamp of processing
- User sees which user triggered processing
- System displays lineage in chronological flow diagram
- User can click each stage to see detailed settings

**Dependencies:** US-DATASET-005

---

#### US-DATASET-007: Delete Dataset (Size: S)
**As a** user  
**I want to** delete a dataset I no longer need  
**So that** my datasets list remains organized

**Acceptance Criteria:**
- User navigates to dataset details page
- User clicks "Delete Dataset" button
- System displays confirmation dialog
- User confirms deletion
- System permanently deletes dataset file
- System removes dataset from datasets list
- System retains metadata for audit trail (marked as deleted)
- System displays deletion confirmation

**Dependencies:** US-DATASET-002

---

#### US-DATASET-008: Regenerate Dataset (Size: M)
**As a** user  
**I want to** regenerate a dataset with updated configuration  
**So that** I can improve dataset quality without re-uploading source data

**Acceptance Criteria:**
- User navigates to dataset details page
- User clicks "Regenerate" button
- System checks source data is still cached (within 30 days)
- System displays current project configuration
- User can modify configuration before regenerating
- User clicks "Regenerate Dataset" button
- System creates new processing run with cached source data
- System generates new dataset version
- System retains original dataset unless user chooses to replace

**Dependencies:** US-DATASET-006, US-PROCESS-001

---

#### US-DASH-001: View Organization Dashboard (Size: M)
**As a** user  
**I want to** see an overview of my organization's activity  
**So that** I can quickly understand current status

**Acceptance Criteria:**
- User navigates to dashboard page
- User sees total project count
- User sees total dataset count
- User sees total processing runs count
- User sees active processing runs count
- User sees recent activity feed (last 10 actions across organization)
- User sees quick links to create project, add source, view datasets
- Dashboard data refreshes automatically every 30 seconds

**Dependencies:** US-AUTH-002, US-ORG-001

---

#### US-DASH-002: View Usage Statistics (Size: M)
**As a** user  
**I want to** view usage statistics for my organization  
**So that** I can understand data processing volume

**Acceptance Criteria:**
- User navigates to usage statistics section of dashboard
- User sees total data processed (bytes)
- User sees total datasets generated
- User sees processing runs by status (complete, failed)
- User sees statistics for current month
- User can filter statistics by date range
- User sees charts visualizing usage trends

**Dependencies:** US-DASH-001

---

#### US-DASH-003: View Quality Metrics (Size: M)
**As a** user  
**I want to** view quality metrics across all datasets  
**So that** I can assess overall data preparation effectiveness

**Acceptance Criteria:**
- User navigates to quality metrics section of dashboard
- User sees average PII detection rate
- User sees average processing success rate
- User sees average quality score across datasets
- User sees common filter reasons (why records are excluded)
- User sees metrics for current month
- User can filter metrics by project
- User sees quality trend charts

**Dependencies:** US-DASH-002

---

### Post-MVP User Stories

**[Priority: P2/P3 - Post-MVP Features]**

#### US-AUTH-005: Password Reset Flow (Size: M)
**Removed from MVP**  
**Reason:** Manual admin recovery sufficient for invite-only MVP  
**Alternative:** Users request password reset from organization admin  
**Planned for:** Phase 2 (when self-service onboarding launches)

---

#### US-AUTH-006: Multi-Factor Authentication (Size: L)
**Removed from MVP**  
**Reason:** Organization-level access control provides sufficient security for MVP  
**Alternative:** Strong password requirements + 24h token expiry  
**Planned for:** Phase 3 (enterprise security hardening)

---

#### US-SOURCE-008: Connect Additional API Sources (Size: XL per connector)
**Removed from MVP**  
**Reason:** Teamwork Desk validates connector pattern; additional connectors add scope without validating new capabilities  
**Alternative:** Users export data from other platforms as CSV/Excel  
**Planned for:** Phase 2 (Zendesk, Freshdesk); Phase 3 (Salesforce, HubSpot)

---

#### US-PROCESS-005: Automated Processing Scheduling (Size: L)
**Removed from MVP**  
**Reason:** Manual processing validates core pipeline; automation is optimization  
**Alternative:** Users manually trigger processing when source data changes  
**Planned for:** Phase 2 (recurring daily/weekly schedules)

---

#### US-DATASET-009: Additional Export Formats (Size: M per format)
**Removed from MVP**  
**Reason:** JSONL validates export capability; additional formats are convenience  
**Alternative:** Users post-process JSONL to other formats externally  
**Planned for:** Phase 2 (CSV, Parquet)

---

#### US-DATASET-010: Cloud Storage Integration (Size: L)
**Removed from MVP**  
**Reason:** Download validates access pattern; cloud push is optimization  
**Alternative:** Users manually upload downloaded datasets to their cloud storage  
**Planned for:** Phase 3 (S3, GCS, Azure Blob direct export)

---

#### US-CONFIG-006: Advanced NLP Processing (Size: XL)
**Removed from MVP**  
**Reason:** Core preparation (de-identification, normalization) is minimum viable; NLP enrichment is enhancement  
**Alternative:** Users apply NLP processing in downstream AI pipelines  
**Planned for:** Phase 3 (topic extraction, intent classification, sentiment analysis)

---

#### US-PROJ-007: Project Templates (Size: L)
**Removed from MVP**  
**Reason:** Manual configuration validates setup flow; templates are speed optimization  
**Alternative:** Users duplicate successful projects for reuse  
**Planned for:** Phase 2 (after identifying common configuration patterns from MVP usage)

---

#### US-ORG-004: Fine-Grained Permissions (Size: XL)
**Removed from MVP**  
**Reason:** Owner/Admin/Member roles sufficient for MVP team collaboration  
**Alternative:** Admins have full access, Members have read-only  
**Planned for:** Phase 3 (project-level permissions, custom roles)

---

#### US-NOTIF-001: Email Notifications (Size: L)
**Removed from MVP**  
**Reason:** In-app status page provides sufficient visibility for manual processing  
**Alternative:** Users monitor processing status page or check dashboard  
**Planned for:** Phase 2 (processing complete, processing failed emails)

---

## 8. User Flows & Page Inventory

### Primary User Flows

**Flow 1: First-Time User Onboarding (Invite-Based)**
1. User receives invitation email from organization admin
2. User clicks invitation link → `/register?invite=TOKEN`
3. User completes registration form (name, password)
4. User verifies email via confirmation link
5. User is automatically added to inviting organization
6. User logs in → `/login`
7. User sees dashboard with guided "Create First Project" prompt → `/dashboard`

**Flow 2: File Upload to Dataset Generation (Core Value)**
1. User creates new project → `/projects/new`
2. User provides project name and description
3. User clicks "Add Data Source" → `/sources/add`
4. User selects "File Upload" option
5. User uploads CSV/Excel/JSON file
6. System displays file preview with auto-detected columns
7. User confirms source and returns to project
8. User configures de-identification rules → `/projects/:id/configure/deidentification`
9. User configures schema mapping → `/projects/:id/configure/mapping`
10. User configures quality filters → `/projects/:id/configure/filters`
11. User selects output format → `/projects/:id/configure/format`
12. User clicks "Validate Configuration" → System validates and displays results
13. User clicks "Start Processing" → `/projects/:id/process`
14. System displays processing status page → `/projects/:id/process/status`
15. Processing completes → System displays success message
16. User navigates to datasets → `/datasets`
17. User clicks generated dataset → `/datasets/:id`
18. User downloads dataset file
19. **Outcome:** User has AI-ready dataset in <5 minutes

**Flow 3: Teamwork Desk API Connection**
1. User creates new project → `/projects/new`
2. User clicks "Add Data Source" → `/sources/add`
3. User selects "Teamwork Desk" connector
4. User enters Teamwork Desk domain and API key → `/sources/add/teamwork`
5. User clicks "Test Connection" → System validates credentials
6. System displays available ticket queues
7. User selects queues to import
8. System fetches and caches ticket data
9. System displays data preview
10. User confirms connection
11. User proceeds to configure processing (same as Flow 2, steps 8-19)

**Flow 4: Iterative Dataset Improvement**
1. User downloads dataset → `/datasets/:id`
2. User reviews dataset and identifies quality issues
3. User navigates to project configuration → `/projects/:id/configure`
4. User adjusts de-identification rules or filters
5. User clicks "Regenerate Dataset" from dataset detail page → `/datasets/:id`
6. System re-processes cached source data with new configuration
7. User downloads new dataset version
8. **Outcome:** Improved dataset without re-uploading source data

**Flow 5: Team Collaboration**
1. Organization owner invites team member → `/organization/members`
2. New member receives invitation email
3. New member registers and joins organization (Flow 1)
4. New member views existing projects → `/projects`
5. New member views project details → `/projects/:id`
6. New member views generated datasets → `/datasets`
7. New member downloads datasets for their AI work
8. **Outcome:** Team shares access to prepared datasets

**Flow 6: Project Management Lifecycle**
1. User creates multiple projects for different AI initiatives → `/projects/new`
2. User views all projects → `/projects`
3. User filters projects by status
4. User searches for specific project by name
5. User archives completed projects (soft delete) → `/projects/:id`
6. User duplicates successful project configuration → `/projects/:id`
7. User creates new project based on duplicate
8. **Outcome:** Organized multi-project workspace

### Complete Page Inventory

**Authentication & Profile (4 pages)**
- `/login` - User login page (accessed by: All)
- `/register` - User registration page (accessed by: All, with optional invite token)
- `/register/verify` - Email verification confirmation page (accessed by: Unverified users)
- `/profile` - User profile management page (accessed by: Authenticated users)

**Organization Management (2 pages)**
- `/organization/settings` - Organization settings and configuration (accessed by: Owner)
- `/organization/members` - Organization member list and invite management (accessed by: Owner, Admin)

**Dashboard & Overview (1 page)**
- `/dashboard` - Organization overview dashboard with stats and activity (accessed by: All authenticated users)

**Project Management (5 pages)**
- `/projects` - List of all projects in organization (accessed by: All authenticated users)
- `/projects/new` - Create new project form (accessed by: Owner, Admin, Member)
- `/projects/:id` - Project detail view with configuration summary (accessed by: All authenticated users)
- `/projects/:id/edit` - Edit project name and description (accessed by: Owner, Admin)
- `/projects/:id/history` - Project processing history and logs (accessed by: All authenticated users)

**Data Source Management (4 pages)**
- `/sources` - List of all data sources (accessed by: All authenticated users)
- `/sources/add` - Add new data source (file upload or API) (accessed by: Owner, Admin, Member)
- `/sources/add/teamwork` - Teamwork Desk specific connector configuration (accessed by: Owner, Admin, Member)
- `/sources/:id` - Data source details and preview (accessed by: All authenticated users)

**Processing Configuration (5 pages)**
- `/projects/:id/configure` - Main configuration hub/wizard (accessed by: Owner, Admin, Member)
- `/projects/:id/configure/deidentification` - De-identification rules configuration (accessed by: Owner, Admin, Member)
- `/projects/:id/configure/mapping` - Schema field mapping configuration (accessed by: Owner, Admin, Member)
- `/projects/:id/configure/filters` - Quality filter configuration (accessed by: Owner, Admin, Member)
- `/projects/:id/configure/format` - Output format selection (accessed by: Owner, Admin, Member)

**Processing Execution (2 pages)**
- `/projects/:id/process` - Trigger processing and review configuration (accessed by: Owner, Admin, Member)
- `/projects/:id/process/status` - Real-time processing status and progress (accessed by: All authenticated users)

**Dataset Management (3 pages)**
- `/datasets` - List of all generated datasets (accessed by: All authenticated users)
- `/datasets/:id` - Dataset details, statistics, and lineage (accessed by: All authenticated users)
- `/datasets/:id/preview` - Dataset record preview and search (accessed by: All authenticated users)

**Schema Reference (2 pages)**
- `/schemas` - List of available canonical schemas (accessed by: All authenticated users)
- `/schemas/:id` - Canonical schema documentation and structure (accessed by: All authenticated users)

**Shared Components (not routes)**
- Navigation header with organization name and user menu
- Sidebar navigation for main sections
- Error page for 404/500 errors
- Loading states for async operations
- Empty state components for zero-data scenarios

**Total Pages:** 25 unique routes  
**Total Components:** 30+ (pages + shared components)

---

## 9. Non-Functional Requirements

### Performance

**Page Load Times:**
- Initial page load: <2 seconds (95th percentile)
- Subsequent page navigation: <500ms (95th percentile)
- API response time: <300ms for queries, <1s for mutations (95th percentile)
- File upload: 100MB file uploads in <30 seconds on standard broadband

**Processing Performance:**
- Small datasets (<1,000 records): <30 seconds
- Medium datasets (1,000-10,000 records): <5 minutes
- Large datasets (10,000-100,000 records): <30 minutes
- Processing throughput: 500+ records/second minimum

**Scalability (MVP Targets):**
- Concurrent users: 100-500 simultaneous active users
- Database size: Up to 1TB total storage
- Processing queue: Handle 10 concurrent processing jobs
- File storage: Up to 500GB of cached source files

### Security

**Authentication & Authorization:**
- JWT-based authentication with 24-hour token expiry
- Secure password hashing using bcrypt (cost factor 12)
- Role-based access control (Owner, Admin, Member)
- Session invalidation on logout
- Protection against brute force login attempts (rate limiting)

**Data Protection:**
- All data encrypted at rest (PostgreSQL encryption)
- All data encrypted in transit (HTTPS/TLS 1.3)
- PII detection using pattern matching and validation
- Secure file upload with virus scanning (ClamAV integration)
- Data isolation per organization (tenant separation)

**API Security:**
- CORS configuration restricting origins
- Helmet.js security headers
- Rate limiting on API endpoints (100 requests/minute per user)
- Input validation and sanitization on all endpoints
- SQL injection prevention via parameterized queries
- XSS prevention via content security policy

**Secrets Management:**
- API keys encrypted in database
- Environment variables for sensitive configuration
- No hardcoded credentials in codebase
- Secrets rotation capability for Teamwork Desk API keys

### Accessibility

**WCAG 2.1 AA Compliance:**
- Keyboard navigation for all interactive elements
- Screen reader compatibility (ARIA labels)
- Color contrast ratios minimum 4.5:1 for text
- Focus indicators visible on all interactive elements
- Form validation with clear error messages
- Alt text for all meaningful images
- Semantic HTML structure

**Usability:**
- Mobile-responsive design (desktop-first approach)
- Browser support: Latest 2 versions of Chrome, Firefox, Safari, Edge
- Touch-friendly controls for tablet use
- Consistent navigation across all pages
- Clear visual hierarchy and information architecture

### Reliability

**Uptime & Availability:**
- Target uptime: 99.5% (allows ~3.6 hours downtime/month)
- Graceful degradation for non-critical features
- Background job retry logic (3 attempts with exponential backoff)
- Database connection pooling with automatic recovery

**Data Integrity:**
- Automatic database backups (daily)
- Point-in-time recovery capability
- Transaction-based operations for critical workflows
- Foreign key constraints to prevent orphaned records
- Data validation on input and before storage

**Error Handling:**
- User-friendly error messages (no stack traces exposed)
- Comprehensive error logging for debugging
- Automatic error reporting to monitoring system
- Graceful handling of network failures
- Retry logic for transient failures

### Monitoring & Observability

**Logging:**
- Application logs with structured JSON format
- Request/response logging for all API calls
- Processing pipeline logs with full audit trail
- Error logs with stack traces and context
- Log retention: 30 days minimum

**Metrics:**
- API endpoint response times
- Processing job success/failure rates
- Database query performance
- File upload success rates
- User activity metrics

**Alerting:**
- Processing job failures
- API error rate spikes (>5% error rate)
- Database connection issues
- Disk space warnings (<10% free)
- Unusual PII detection patterns (potential data leakage)

### Compliance & Privacy

**Data Retention:**
- Source data cached: 30 days
- Processed datasets: Indefinite until user deletion
- Deleted projects: 30-day soft delete retention
- Processing logs: 90 days
- Audit trails: 1 year minimum

**Data Lineage:**
- Full traceability from source to dataset
- Transformation history recorded
- User attribution for all data operations
- Timestamp tracking for all events

**Privacy Controls:**
- De-identification as mandatory processing step
- PII detection validation before dataset export
- Data access restricted to organization members
- No data sharing across organizations
- User-initiated data deletion capability

### Browser Support

**Minimum Requirements:**
- Desktop: Chrome 110+, Firefox 110+, Safari 16+, Edge 110+
- Tablet: iOS Safari 16+, Chrome Android 110+
- JavaScript: ES2020+ features required
- Local Storage: Required for session management
- WebSockets: Not required (polling fallback available)

**Not Supported:**
- Internet Explorer (any version)
- Mobile browsers (phone screens <768px width)
- JavaScript disabled browsers
- Third-party cookie blocking (requires first-party cookies)

---

## 10. Constraints & Assumptions

### Platform Constraints (Replit-Specific)

**Infrastructure:**
- Single container deployment (no microservices)
- PostgreSQL database via Neon (Replit-managed)
- Storage limits: Practical limit ~10GB for MVP
- Memory limits: 4GB RAM maximum
- CPU: Shared compute resources
- Network: HTTPS provided by Replit reverse proxy
- Port binding: Must bind to 0.0.0.0:5000 for external access

**Development:**
- Monorepo structure (client + server in same repository)
- File-based configuration (no external config management)
- Environment variables via Replit Secrets
- Git-based deployment via Replit native Git integration
- No Docker/Kubernetes complexity

**Operational:**
- Automatic restarts on crashes (Replit managed)
- Log viewing via Replit console
- No CDN for static assets (served directly)
- No load balancer (single instance)
- Manual scaling (upgrade Replit tier if needed)

### Technical Assumptions

**Database:**
- PostgreSQL 14+ features available
- Database backups handled by Neon
- Maximum 100 concurrent connections
- Row-level security not required (application-level sufficient)
- Full-text search using PostgreSQL (no Elasticsearch)

**File Storage:**
- Files stored in Replit filesystem initially
- Migration to S3/GCS in Phase 2 if storage exceeds limits
- No distributed file system needed
- File uploads limited to 100MB to prevent abuse
- Virus scanning using ClamAV binary

**Processing:**
- Synchronous processing for small datasets (<1,000 records)
- Background job queue for large datasets (using Bull with Redis)
- Single worker process initially
- Processing jobs retained for 30 days
- No distributed processing (single machine)

**External Integrations:**
- Teamwork Desk API uses OAuth 2.0 or API key (verify in implementation)
- API rate limits: Teamwork Desk allows 100 requests/minute (verify documentation)
- API credential validation before saving
- OAuth token refresh handled automatically

### Business Assumptions

**User Behavior:**
- Target users are non-technical (product managers, analysts)
- Primary use case: Support ticket data preparation
- Average project: 3-5 data sources, 10,000-50,000 records
- Users willing to wait 5-30 minutes for processing
- Users check processing status manually (no proactive notifications needed)

**Organization Model:**
- Single organization per user (no multi-org in MVP)
- Organization size: 5-20 users typical
- Organization data isolation is critical (strict tenant separation)
- Most organizations will have 1-2 active projects concurrently

**Data Characteristics:**
- Most source data is conversational (support tickets, chat logs)
- UTF-8 encoding standard (no special character sets)
- English language primary (no i18n in MVP)
- PII patterns: Standard US/EU formats (email, phone, SSN, credit card)
- Schema consistency: Most sources map to conversational schema

**Growth Assumptions:**
- MVP: 10-50 organizations
- Month 3: 100-500 organizations
- Month 6: 500-2,000 organizations
- Processing volume: 1M records/month initially, 10M by month 6

### Security Assumptions

**Authentication:**
- Email verification required before access
- Password complexity enforced (8+ chars, uppercase, number)
- No account recovery in MVP (admin-assisted)
- JWT tokens sufficient (no refresh tokens in MVP)
- Session management via HTTP-only cookies

**Data Privacy:**
- Organization admin responsible for validating de-identification effectiveness
- System provides tools, users responsible for compliance
- No external data sharing (datasets downloaded only)
- Audit trail sufficient for compliance reporting
- No right-to-deletion automation (manual admin process)

**API Security:**
- Rate limiting prevents abuse
- API credentials stored encrypted
- No API key rotation in MVP (manual replacement)
- CORS restricted to Replit domain
- No public API (authenticated users only)

### Compliance Assumptions

**GDPR/CCPA:**
- Users are data controllers, Foundry is data processor
- Terms of service clarify data processing responsibilities
- No automated data subject access request handling
- Manual data deletion upon request
- Data processing addendum provided to enterprise customers

**SOC 2 / ISO 27001:**
- Not required for MVP launch
- Planned for Phase 3 (enterprise expansion)
- Current controls sufficient for SMB market

**Industry-Specific:**
- No HIPAA compliance required (healthcare data excluded)
- No PCI DSS compliance required (credit card data masked, not stored)
- No financial services specific compliance (GLBA, etc.)

---

## 11. Out of Scope (Explicit)

### Explicitly NOT Included in This Product

**AI Model Training/Inference:**
- Foundry prepares data, does not train or run AI models
- Users export datasets for use in external AI platforms
- No built-in model fine-tuning or evaluation
- No inference API for trained models

**Data Warehousing:**
- Foundry is not a long-term data storage solution
- Source data cached temporarily (30 days)
- Datasets persist until deletion, but no analytics beyond basic stats
- No query interface for historical data analysis
- No reporting or BI dashboard capabilities

**Manual Data Labeling:**
- No human-in-the-loop annotation interface
- No labeling workflows or task assignment
- No quality control for manual labels
- Users handle labeling in external tools (Label Studio, Prodigy, etc.)

**Source System Replacement:**
- Foundry does not replace CRMs, helpdesks, or operational systems
- Read-only access to source systems (no write-back)
- No workflow automation in source systems
- No real-time sync or bi-directional integration

**Real-Time Data Streaming:**
- Batch processing only (no real-time pipelines)
- No event streaming or message queues for live data
- No webhooks for real-time data changes
- Source data fetched on-demand or scheduled, not continuous

**Custom ML Feature Engineering:**
- Basic de-identification and normalization only
- No statistical feature generation
- No dimensionality reduction
- No custom transformation logic beyond configuration

**Advanced Analytics:**
- No machine learning on the data itself
- No predictive analytics or forecasting
- No anomaly detection
- No clustering or segmentation
- Basic descriptive statistics only (record counts, field distribution)

**Multi-Language Support:**
- English-only UI and processing in MVP
- No translation or localization
- PII detection patterns English-focused

**Fine-Grained Audit/Compliance:**
- Basic audit trail only (who did what, when)
- No advanced compliance reporting
- No automated compliance validation
- No data lineage visualization beyond simple list

**Advanced User Management:**
- No SSO/SAML in MVP
- No custom roles beyond Owner/Admin/Member
- No project-level permissions
- No approval workflows

---

## 12. ASSUMPTION REGISTER

### AR-001: Organization Membership Model
- **Owner Agent:** Agent 1
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 3 (Data Model), Agent 4 (API), Agent 5 (UI)]
- **Resolution Deadline:** BEFORE_AGENT_3
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** Executive brief does not specify if users can belong to multiple organizations simultaneously
- **Assumption Made:** Users belong to exactly one organization at a time (standard B2B SaaS pattern). Organization is created during user registration. No organization switching capability in MVP.
- **Impact if Wrong:** If users need multiple organizations, requires junction table (users_organizations), auth context must track "current organization", UI needs organization switcher dropdown in header, all API queries need organization scoping parameter, session management becomes more complex. Data model changes from one-to-many (user -> organization) to many-to-many (users <-> organizations).
- **Resolution Note:** [To be resolved by Agent 3 or user clarification]

---

### AR-002: User Invitation Flow Scope
- **Owner Agent:** Agent 1
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 4 (API), Agent 5 (UI), Agent 7 (QA)]
- **Resolution Deadline:** BEFORE_AGENT_4
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** "Invite-only onboarding" mentioned but invitation mechanics not specified (magic link vs token, expiry, resend capability)
- **Assumption Made:** Invitations use secure token appended to registration URL, tokens expire after 7 days, invitations can be resent by admin, one-time use tokens (consumed upon registration), no pre-flight email validation (invite sent to any email).
- **Impact if Wrong:** If different invitation model needed (e.g., require invitee email pre-verification, multi-use tokens, no expiry), affects auth flow, database schema (invitation tracking), and email template design. More complex invitation model could require separate invitations table instead of inline token in user record.
- **Resolution Note:** [To be resolved by Agent 4 or user clarification]

---

### AR-003: Role-Based Access Control Granularity
- **Owner Agent:** Agent 1
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 3 (Data Model), Agent 4 (API), Agent 5 (UI)]
- **Resolution Deadline:** BEFORE_AGENT_3
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** Executive brief mentions "role-based access" but does not specify role definitions or permissions matrix
- **Assumption Made:** Three roles with these permissions:
  - **Owner:** Full access (all CRUD operations, member management, org settings, cannot be removed)
  - **Admin:** Project and data management (create/edit/delete projects, sources, datasets; invite members; cannot modify org settings or remove Owner)
  - **Member:** Read and contribute (view all, create projects/sources, trigger processing; cannot delete org-level resources or manage members)
- **Impact if Wrong:** If more granular permissions needed (project-level access control, read-only roles, custom permissions), requires permission system redesign, affects database schema (permissions table), UI conditional rendering, and API authorization logic. Could require full RBAC system vs simple role enum.
- **Resolution Note:** [To be resolved by Agent 3 or user clarification]

---

### AR-004: Teamwork Desk Authentication Method
- **Owner Agent:** Agent 1
- **Type:** DEPENDENCY
- **Downstream Impact:** [Agent 2 (Architecture), Agent 4 (API), Agent 6 (Implementation)]
- **Resolution Deadline:** BEFORE_AGENT_4
- **Allowed to Ship:** NO
- **Status:** UNRESOLVED
- **Source Gap:** Executive brief states "Teamwork Desk (Mandatory for MVP)" but does not specify authentication method (OAuth 2.0, API key, basic auth)
- **Assumption Made:** Teamwork Desk uses API key authentication (based on common helpdesk patterns). Requires domain (subdomain.teamwork.com) + API key for connection. API key stored encrypted in database.
- **Impact if Wrong:** If OAuth 2.0 required instead of API key, affects auth flow significantly (redirect-based OAuth, callback URL handling, token refresh logic, state management). Requires OAuth client configuration, callback endpoint, and token storage. Implementation complexity increases 3-5x. Must verify Teamwork Desk API documentation before Agent 4.
- **Resolution Note:** [CRITICAL - Must verify Teamwork Desk API docs before proceeding to Agent 4]

---

### AR-005: Processing Job Queue Technology
- **Owner Agent:** Agent 1
- **Type:** CONSTRAINT
- **Downstream Impact:** [Agent 2 (Architecture), Agent 6 (Implementation)]
- **Resolution Deadline:** BEFORE_AGENT_2
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** Executive brief specifies batch processing but does not specify job queue implementation
- **Assumption Made:** Background job queue implemented using Bull (Redis-based) for processing jobs. Replit supports Redis addon. Processing jobs are queued, workers process sequentially. Job status tracked in PostgreSQL for persistence.
- **Impact if Wrong:** If Redis not available or Bull not suitable, alternative queue needed (database-based queue like pg-boss, or simple cron-based polling). Bull provides better performance and retry logic, but adds Redis dependency. Database-based queue simpler but less performant at scale. Agent 2 must validate Redis availability in Replit.
- **Resolution Note:** [To be resolved by Agent 2 based on Replit capabilities]

---

### AR-006: File Upload Virus Scanning Requirement
- **Owner Agent:** Agent 1
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 2 (Architecture), Agent 6 (Implementation), Agent 7 (QA)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** NO (security risk)
- **Status:** UNRESOLVED
- **Source Gap:** Security requirements mention "secure file upload" but virus scanning not explicitly specified
- **Assumption Made:** ClamAV virus scanning required for all uploaded files before processing. Scan occurs immediately after upload, before file is stored. Infected files rejected with clear error message. ClamAV binary available in Replit environment or via addon.
- **Impact if Wrong:** If virus scanning not required, reduces implementation complexity but increases security risk. If ClamAV unavailable in Replit, need alternative (cloud-based scanning API like VirusTotal). Cloud-based scanning adds API dependency and cost. Agent 2 must validate ClamAV availability; Agent 6 must implement scanning integration.
- **Resolution Note:** [CRITICAL - Must verify Replit ClamAV support or alternative before Agent 6]

---

### AR-007: PII Detection Entity Types
- **Owner Agent:** Agent 1
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 6 (Implementation)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** Executive brief mentions PII detection but does not specify complete list of entity types
- **Assumption Made:** PII detection covers these entity types for MVP:
  - Email addresses (regex pattern)
  - Phone numbers (US/international formats)
  - Social Security Numbers (SSN, US format)
  - Credit card numbers (major issuers, Luhn validation)
  - Names (first name + last name patterns, capitalization heuristics)
  - Addresses (US format with street, city, state, zip)
  Custom patterns can be added via regex in de-identification configuration.
- **Impact if Wrong:** If additional entity types needed (passport numbers, driver licenses, bank accounts, IP addresses, etc.), requires additional regex patterns and validation logic. If named entity recognition (NER) ML models required for name detection instead of heuristics, significantly increases complexity and processing time. Regex-based detection faster but less accurate than ML-based NER.
- **Resolution Note:** [To be resolved by Agent 6 based on implementation feasibility]

---

### AR-008: Canonical Schema Specification
- **Owner Agent:** Agent 1
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 3 (Data Model), Agent 4 (API), Agent 6 (Implementation)]
- **Resolution Deadline:** BEFORE_AGENT_3
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** Executive brief mentions "canonical schemas" and "conversation data models" but does not provide schema structure
- **Assumption Made:** Conversational schema for MVP includes these required fields:
  - `id`: Unique conversation/ticket identifier
  - `timestamp`: Conversation date/time
  - `messages`: Array of message objects
    - `role`: "agent" | "customer"
    - `text`: De-identified message content
    - `timestamp`: Message timestamp
  - `metadata`: Object with source-specific fields
    - `source_type`: "file" | "teamwork_desk"
    - `source_id`: Original source identifier
    - `tags`: Array of tags/categories
  Output format: JSONL (one conversation per line)
- **Impact if Wrong:** If schema structure different (flatter structure, different field names, additional required fields), affects mapping configuration, processing pipeline, and downstream AI consumption. More complex schema (nested structures, relationships) harder to map from varied sources. Agent 3 must validate schema design aligns with typical AI training data formats.
- **Resolution Note:** [To be resolved by Agent 3 with validation from user on AI system requirements]

---

### AR-009: Dataset Export Format Details
- **Owner Agent:** Agent 1
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 4 (API), Agent 6 (Implementation)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** Executive brief specifies "Conversational JSONL" and "Q&A pairs" but does not define Q&A pair structure
- **Assumption Made:** Two export formats supported:
  1. **Conversational JSONL:** Full conversation objects as specified in AR-008, one per line
  2. **Q&A Pairs JSONL:** Each line contains:
     - `question`: Customer message text (de-identified)
     - `answer`: Agent response text (de-identified)
     - `metadata`: Subset of conversation metadata
     Derived by extracting customer-agent message pairs from conversations.
- **Impact if Wrong:** If Q&A format requires different structure (multi-turn context, response confidence scores, alternative answers), affects export processing logic. If additional formats needed (CSV, JSON array, Parquet), increases implementation scope. JSONL chosen for large dataset efficiency (line-by-line processing), but some AI platforms prefer other formats.
- **Resolution Note:** [To be resolved by Agent 6, may need user validation on target AI platform requirements]

---

### AR-010: Database Soft Delete Implementation
- **Owner Agent:** Agent 1
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 3 (Data Model), Agent 4 (API)]
- **Resolution Deadline:** BEFORE_AGENT_3
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** PRD specifies "soft delete with 30-day retention" but does not specify implementation pattern
- **Assumption Made:** Soft delete implemented via `deleted_at` timestamp column on main tables (projects, sources, datasets). NULL = active, timestamp = deleted. Queries filter `WHERE deleted_at IS NULL` by default. Cleanup job runs daily to hard delete records older than 30 days. Users cannot access soft-deleted records (no "trash bin" UI in MVP).
- **Impact if Wrong:** If soft-deleted records need to be restorable by users (trash bin), requires UI for viewing deleted items and restore functionality. If retention period varies by resource type, requires configuration table. If compliance requires instant hard delete for some data types, soft delete pattern insufficient. Simple timestamp approach efficient but less flexible than dedicated deleted_records table with restore capability.
- **Resolution Note:** [To be resolved by Agent 3 based on compliance requirements]

---

### AR-011: Processing Pipeline Stage Order
- **Owner Agent:** Agent 1
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 6 (Implementation)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** Executive brief lists processing capabilities but does not specify execution order
- **Assumption Made:** Processing pipeline executes in this order:
  1. **Ingestion:** Load source data into memory or staging table
  2. **Validation:** Check data format, required fields, structural integrity
  3. **Normalization:** Map source fields to canonical schema
  4. **De-identification:** Detect and mask PII in all text fields
  5. **Filtering:** Apply quality filters (remove empty, duplicates, low-quality)
  6. **Role Identification:** Classify messages as agent/customer (for conversational data)
  7. **Output Formatting:** Convert to JSONL or Q&A format
  8. **Export:** Write to file and store metadata
- **Impact if Wrong:** If order changes (e.g., de-identification before normalization, filtering before de-identification), affects processing logic and potentially quality. De-identification after normalization ensures consistent field names. Filtering before de-identification more efficient but may leak PII in logs. Order chosen prioritizes data safety (de-identify early) over performance.
- **Resolution Note:** [To be resolved by Agent 6, may need performance testing to optimize]

---

### AR-012: Source Data Caching Storage Location
- **Owner Agent:** Agent 1
- **Type:** CONSTRAINT
- **Downstream Impact:** [Agent 2 (Architecture), Agent 6 (Implementation)]
- **Resolution Deadline:** BEFORE_AGENT_2
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** "Source data cached for 30 days" specified but storage location not defined
- **Assumption Made:** Source data stored in Replit filesystem initially (same container as application). Path: `/home/runner/APPNAME/data/sources/{organization_id}/{source_id}/`. Cleanup job deletes files older than 30 days. File metadata (path, size, upload date) stored in database. If filesystem storage exceeds Replit limits (~10GB), migrate to S3/GCS in Phase 2.
- **Impact if Wrong:** If cloud storage (S3/GCS) required from MVP due to scale or compliance, adds infrastructure complexity and cost. Cloud storage requires SDK integration, credential management, and different access patterns. Filesystem storage simpler for MVP but doesn't scale beyond 10GB. Agent 2 must decide based on expected data volume.
- **Resolution Note:** [To be resolved by Agent 2 based on Replit storage limits and expected data volume]

---

### AR-013: Password Reset Exclusion Impact
- **Owner Agent:** Agent 1
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 5 (UI), Agent 7 (QA)]
- **Resolution Deadline:** BEFORE_DEPLOYMENT
- **Allowed to Ship:** YES (with documented workaround)
- **Status:** UNRESOLVED
- **Source Gap:** Password reset explicitly excluded from MVP, but user experience impact not assessed
- **Assumption Made:** Users who forget passwords contact organization admin via email/Slack. Admin uses Replit console to manually reset password in database (requires bcrypt hash generation). Admin communicates new temporary password to user. User logs in and changes password via profile page. This is acceptable for MVP due to invite-only small user base (10-50 orgs * 5-20 users = 50-1000 total users).
- **Impact if Wrong:** If manual admin reset unacceptable or impractical (high support burden, security concerns about password sharing), password reset flow must be implemented in MVP. Adds email sending, token generation, secure reset link, and reset form UI. Increases MVP scope by ~1 week. Agent 7 must document manual reset procedure for support team.
- **Resolution Note:** [To be resolved by user acceptance of manual admin reset or scope addition]

---

### AR-014: Email Notification Exclusion Impact
- **Owner Agent:** Agent 1
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 5 (UI), Agent 7 (QA)]
- **Resolution Deadline:** BEFORE_DEPLOYMENT
- **Allowed to Ship:** YES (with documented workaround)
- **Status:** UNRESOLVED
- **Source Gap:** Email notifications excluded from MVP, but user experience impact not assessed
- **Assumption Made:** Users monitor processing status page manually or check dashboard for completion. For long-running jobs (10-30 minutes), users may leave tab open or return periodically. This is acceptable for MVP because processing is manually triggered (users expect to monitor) and typical dataset <10K records processes in <5 minutes. Page includes auto-refresh every 5 seconds during processing.
- **Impact if Wrong:** If users abandon long-running jobs due to lack of notifications (high failure rate, low completion rate), email notifications become necessary for MVP. Adds email service integration (SendGrid/Mailgun), email templates, and notification preferences. Increases MVP scope by ~1 week. Agent 7 must track processing abandonment rate as key metric.
- **Resolution Note:** [To be resolved by user acceptance of manual monitoring or scope addition based on beta feedback]

---

### AR-015: Replit Deployment Constraints Validation
- **Owner Agent:** Agent 1
- **Type:** DEPENDENCY
- **Downstream Impact:** [Agent 2 (Architecture)]
- **Resolution Deadline:** BEFORE_AGENT_2
- **Allowed to Ship:** NO
- **Status:** UNRESOLVED
- **Source Gap:** PRD assumes Replit capabilities based on standard features, but specific limitations may exist
- **Assumption Made:** Replit provides:
  - PostgreSQL via Neon (managed, no setup required)
  - Redis addon available for Bull job queue
  - Secrets management for environment variables
  - HTTPS/SSL via reverse proxy
  - Filesystem storage up to 10GB
  - 4GB RAM, shared CPU
  - External API access (Teamwork Desk connectivity)
  All assumptions based on public Replit documentation.
- **Impact if Wrong:** If any assumed capability unavailable (e.g., Redis addon doesn't exist, filesystem storage limited to 1GB), requires architectural changes. Redis unavailability forces database-based queue (pg-boss). Storage limits force immediate cloud storage migration. Agent 2 MUST validate all Replit capabilities before finalizing architecture. This is a critical dependency blocker.
- **Resolution Note:** [CRITICAL - Agent 2 must validate with Replit documentation or support before proceeding]

---

### AR-016: Dataset Record Count Limit
- **Owner Agent:** Agent 1
- **Type:** CONSTRAINT
- **Downstream Impact:** [Agent 6 (Implementation), Agent 7 (QA)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** "Up to 100,000 records per project" mentioned but enforcement mechanism not specified
- **Assumption Made:** System enforces 100K record limit per processing run. Limit checked during validation phase before processing starts. If source data exceeds 100K records, user receives error message: "Dataset exceeds 100,000 record limit. Please filter source data or contact support for enterprise tier." No automatic sampling or pagination in MVP. Limit prevents processing job timeouts and excessive resource consumption.
- **Impact if Wrong:** If 100K limit too restrictive for target users (users commonly have 200K-500K record datasets), requires increasing limit or implementing chunked processing. Chunked processing significantly more complex (split source, process in batches, merge results). Higher limit increases processing time and resource usage. Agent 6 must implement limit validation; Agent 7 must test limit enforcement.
- **Resolution Note:** [To be resolved by user validation of typical dataset sizes]

---

### AR-017: Concurrent Processing Job Limit
- **Owner Agent:** Agent 1
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 2 (Architecture), Agent 6 (Implementation)]
- **Resolution Deadline:** BEFORE_AGENT_2
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** "Handle 10 concurrent processing jobs" mentioned but prioritization not specified
- **Assumption Made:** Processing queue allows maximum 10 concurrent jobs across all organizations (global limit). Jobs processed FIFO (first in, first out) with no prioritization. If queue full, new jobs wait in "Queued" status. No per-organization concurrency limits (first come first served). This prevents resource exhaustion but may cause delays during peak usage.
- **Impact if Wrong:** If per-organization concurrency needed (prevent one org from monopolizing queue), requires queue partitioning logic. If prioritization needed (paid tiers get priority), requires priority queue implementation. Simple FIFO fair but less flexible. Agent 2 must design queue architecture; Agent 6 implements limits.
- **Resolution Note:** [To be resolved by Agent 2 based on fairness vs complexity tradeoff]

---

### AR-018: Teamwork Desk API Rate Limiting
- **Owner Agent:** Agent 1
- **Type:** DEPENDENCY
- **Downstream Impact:** [Agent 6 (Implementation)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** NO
- **Status:** UNRESOLVED
- **Source Gap:** Teamwork Desk API rate limits not verified (assumed 100 requests/minute)
- **Assumption Made:** Teamwork Desk API allows 100 requests/minute. Source data fetching implements retry logic with exponential backoff if rate limit hit. Large ticket imports may require multiple requests (pagination). If rate limited, processing pauses and retries after 60 seconds.
- **Impact if Wrong:** If rate limit significantly lower (e.g., 10 requests/minute), large imports take much longer (500 tickets = 50 requests = 5+ minutes with rate limiting). If rate limit higher (e.g., 1000 requests/minute), current retry logic overly conservative. Agent 6 MUST verify actual Teamwork Desk API rate limits in official documentation before implementation.
- **Resolution Note:** [CRITICAL - Agent 6 must verify Teamwork Desk API documentation for accurate rate limits]

---

### AR-019: Q&A Pair Extraction Logic
- **Owner Agent:** Agent 1
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 6 (Implementation)]
- **Resolution Deadline:** BEFORE_AGENT_6
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** Q&A pair output format defined (AR-009) but extraction logic from conversations not specified
- **Assumption Made:** Q&A pairs extracted by:
  1. Identifying consecutive customer-agent message pairs in chronological order
  2. Customer message becomes "question"
  3. Immediate following agent message becomes "answer"
  4. Multi-turn conversations produce multiple Q&A pairs
  5. Agent messages without preceding customer message are skipped
  6. Customer messages without following agent response are skipped
  This produces simple one-to-one Q&A pairs suitable for chatbot training.
- **Impact if Wrong:** If more sophisticated extraction needed (multi-turn context, aggregating multiple agent responses, handling branching conversations), extraction logic becomes significantly more complex. Simple consecutive pairing fast but loses conversation context. Alternative: Include N previous messages as context, but increases complexity and output size. Agent 6 must implement extraction; may need user validation on AI training requirements.
- **Resolution Note:** [To be resolved by Agent 6 with potential user feedback on AI system needs]

---

### AR-020: Session Token Storage Method
- **Owner Agent:** Agent 1
- **Type:** ASSUMPTION
- **Downstream Impact:** [Agent 4 (API), Agent 6 (Implementation)]
- **Resolution Deadline:** BEFORE_AGENT_4
- **Allowed to Ship:** YES
- **Status:** UNRESOLVED
- **Source Gap:** JWT authentication specified but token storage location not defined
- **Assumption Made:** JWT tokens stored in HTTP-only cookies (not localStorage) for security. Cookie attributes: `httpOnly=true`, `secure=true` (HTTPS only), `sameSite=strict` (CSRF prevention). Token sent automatically with every request. Frontend does not access token directly. 24h expiry enforced server-side.
- **Impact if Wrong:** If localStorage preferred (common SPA pattern), easier frontend state management but vulnerable to XSS. HTTP-only cookies more secure but require CORS configuration for cross-origin requests. If Replit HTTPS proxy doesn't set `secure` flag correctly, cookie won't work. Agent 4 must define cookie configuration; Agent 6 implements cookie handling.
- **Resolution Note:** [To be resolved by Agent 4 with security best practices consideration]

---

## 13. VALIDATION FOOTER

### Document Status
**Status:** COMPLETE  
**Date:** 2026-01-29  
**Review Required:** YES (Assumption Register items AR-004, AR-006, AR-015, AR-018 are critical blockers)

### Confidence Scores (1-10 scale)

| Section | Confidence | Rationale |
|---------|-----------|-----------|
| Problem Statement | 9 | Clear from executive brief, validated against common market pain points |
| User Personas | 8 | Based on typical data preparation users, but not validated with real target users |
| Feature Count Summary | 9 | Explicit counts derived from user stories, verification commands provided |
| MVP Scope Boundaries | 9 | Clear IN/OUT scope with explicit exclusions, sized for 3-month MVP timeline |
| User Stories | 8 | Comprehensive coverage of MVP features, but some ACs may need refinement during implementation |
| Page Inventory | 9 | Complete list derived from user stories, matches feature areas |
| Non-Functional Requirements | 8 | Standard SaaS requirements, but Replit-specific performance targets not validated |
| Constraints & Assumptions | 7 | Replit constraints assumed from documentation, need validation (AR-015) |
| Success Metrics | 8 | Measurable and realistic, but targets not validated against industry benchmarks |
| Assumption Register | 10 | All gaps documented with lifecycle metadata, critical blockers identified |

**Overall Confidence:** 8/10 (High confidence with identified risk areas)

### Known Blockers

**Critical (Must Resolve Before Implementation):**
1. **AR-015:** Replit deployment constraints validation → Agent 2 blocker
2. **AR-004:** Teamwork Desk authentication method → Agent 4 blocker
3. **AR-006:** Virus scanning availability in Replit → Agent 6 blocker
4. **AR-018:** Teamwork Desk API rate limits → Agent 6 blocker

**High (Should Resolve Before MVP):**
5. **AR-013:** Password reset exclusion impact → User acceptance or scope addition
6. **AR-014:** Email notification exclusion impact → User acceptance or beta validation

**Medium (Can Resolve During Implementation):**
7. **AR-008:** Canonical schema structure → Agent 3 with user validation
8. **AR-019:** Q&A pair extraction logic → Agent 6 with user validation

### Recommended Validation Actions

**Before Agent 2 (Architecture):**
- [ ] Validate Replit capabilities (PostgreSQL, Redis, storage limits) via documentation
- [ ] Verify ClamAV availability or alternative virus scanning approach
- [ ] Confirm expected data volume to size storage appropriately

**Before Agent 4 (API Contract):**
- [ ] Verify Teamwork Desk API authentication method (OAuth vs API key)
- [ ] Verify Teamwork Desk API rate limits and pagination requirements
- [ ] Confirm JWT cookie vs localStorage decision with security review

**Before Agent 6 (Implementation):**
- [ ] Validate canonical schema structure with sample AI training data requirements
- [ ] Confirm Q&A pair extraction logic meets AI system needs
- [ ] Verify PII detection entity types are sufficient for target use cases

**User Acceptance Required:**
- [ ] Approve manual password reset procedure for MVP (AR-013)
- [ ] Approve manual processing monitoring without email notifications (AR-014)
- [ ] Validate 100K record limit is acceptable for target users (AR-016)

---

## 14. DOWNSTREAM AGENT HANDOFF BRIEF

### Executive Summary for Downstream Agents

**Product:** Foundry - Multi-tenant data preparation platform  
**Core Function:** Transform raw business data into clean, de-identified, AI-ready datasets  
**MVP Timeline:** 3-month development cycle  
**Deployment:** Replit (PostgreSQL, single container, monolithic full-stack)  
**Primary Source:** Teamwork Desk API + file uploads (CSV, Excel, JSON)

**Key Differentiators:**
- Privacy-first processing (de-identification mandatory)
- Configuration over code (no-code data pipeline setup)
- Source-agnostic architecture (unified interface for any data source)
- Immediate value (<5 minute time to first output)

---

### For Agent 2: System Architecture

**Deployment Platform:** Replit (CRITICAL - validate capabilities per AR-015)

**Infrastructure Requirements:**
- PostgreSQL database via Neon
- Redis for job queue (validate availability per AR-005)
- File storage: Replit filesystem initially, plan S3/GCS migration path
- ClamAV for virus scanning (validate availability per AR-006)
- HTTPS via Replit reverse proxy

**Scale Targets:**
- 100-500 concurrent users
- 10 concurrent processing jobs
- 100K records per processing run maximum
- 1TB database storage capacity
- 10GB filesystem storage (validate limit)

**Performance Requirements:**
- API response: <300ms (queries), <1s (mutations)
- Page load: <2s initial, <500ms navigation
- Processing throughput: 500+ records/second
- File upload: 100MB in <30 seconds

**External Integrations:**
- Teamwork Desk API (OAuth or API key - validate per AR-004)
- Rate limit handling with exponential backoff (verify limits per AR-018)

**Critical Architecture Decisions Needed:**
- Confirm Redis availability for Bull queue
- Confirm ClamAV availability or alternative
- Validate Replit storage and compute limits
- Design queue concurrency management (AR-017)

---

### For Agent 3: Data Modeling

**Core Entities:**
1. **Organizations** (multi-tenant isolation)
   - Validate single org per user model (AR-001)
   - Organization-level settings and defaults

2. **Users** (authentication & authorization)
   - JWT-based authentication
   - Three roles: Owner, Admin, Member (validate permissions per AR-003)
   - Invitation system (validate flow per AR-002)

3. **Projects** (data preparation workflows)
   - Soft delete with 30-day retention (validate pattern per AR-010)
   - Configuration storage (de-identification rules, schema mappings, filters)

4. **Data Sources** (file uploads + API connections)
   - File metadata + cached source data (30-day retention)
   - API connection credentials (encrypted)
   - Source type polymorphism (file vs API)

5. **Processing Runs** (batch job execution)
   - Status tracking (queued, running, complete, failed)
   - Processing logs and error messages
   - Timestamp and duration tracking

6. **Datasets** (generated outputs)
   - Format type (JSONL conversational, Q&A pairs)
   - Quality metrics and statistics
   - Processing lineage metadata

7. **Canonical Schemas** (pre-defined data structures)
   - Conversational schema for MVP (validate structure per AR-008)
   - Field definitions and data types

**Data Isolation:**
- Row-level organization scoping on all tables
- No data sharing across organizations
- Tenant isolation at application layer

**Relationships:**
- User -> Organization (1:1 initially, validate per AR-001)
- Organization -> Projects (1:N)
- Project -> Sources (N:N, junction table)
- Project -> Processing Runs (1:N)
- Processing Run -> Datasets (1:1 or 1:N if versioning)
- Source -> Cached Data (1:1, separate file storage)

**Schema Design Considerations:**
- Soft delete pattern (deleted_at timestamps per AR-010)
- Audit trail fields (created_at, updated_at, created_by, updated_by)
- JSON columns for flexible configuration storage
- Encrypted columns for API credentials

---

### For Agent 4: API Contract

**Authentication Pattern:**
- JWT Bearer tokens (24-hour expiry)
- HTTP-only cookies vs localStorage (decide per AR-020)
- No refresh tokens in MVP
- Invitation token validation on registration

**Authorization Pattern:**
- Role-based access control (Owner, Admin, Member per AR-003)
- Organization-scoped queries (automatic filtering)
- Endpoint-level permission checks

**API Conventions:**
- RESTful endpoints following standard CRUD patterns
- JSON request/response bodies
- Consistent error envelope (reference Constitution Section D)
- Pagination for list endpoints (page, limit, total)
- Filter and search query parameters

**Endpoint Groups (Total: 63 endpoints per Section 5):**
- Authentication: 8 endpoints
- Organization Management: 6 endpoints
- Project Management: 9 endpoints
- Data Source Management: 12 endpoints (includes Teamwork Desk)
- Processing Pipeline: 10 endpoints
- Dataset Management: 8 endpoints
- Canonical Schemas: 6 endpoints
- Dashboard/Analytics: 4 endpoints

**External API Integration:**
- Teamwork Desk connector (validate auth method per AR-004)
- Rate limit handling (verify limits per AR-018)
- Connection testing endpoint before saving credentials
- Pagination handling for large data fetches

**Critical API Decisions Needed:**
- JWT cookie configuration (httpOnly, secure, sameSite)
- Teamwork Desk OAuth vs API key implementation
- File upload streaming vs buffering (100MB files)
- Processing status polling vs WebSocket (polling for MVP)

---

### For Agent 5: UI/UX Specification

**Design System:**
- Tailwind CSS for styling
- Component library: Shadcn/UI or custom React components
- Responsive design (desktop-first, mobile support Phase 2)
- Accessibility: WCAG 2.1 AA compliance

**Key User Flows (from Section 8):**
1. **First-time onboarding** (invite-based registration)
2. **File upload to dataset** (core value, <5 minutes)
3. **Teamwork Desk connection** (API integration)
4. **Iterative dataset improvement** (regeneration)
5. **Team collaboration** (member management)

**Page Inventory (Total: 25 pages per Section 8):**
- Authentication: 4 pages
- Organization: 2 pages
- Dashboard: 1 page
- Projects: 5 pages
- Sources: 4 pages
- Configuration: 5 pages
- Processing: 2 pages
- Datasets: 3 pages
- Schemas: 2 pages

**UI Patterns:**
- **Forms:** Extensive form validation (configuration, settings, invitations)
- **Lists:** Filterable/searchable tables (projects, sources, datasets)
- **Wizards:** Multi-step configuration (de-identification, mapping, filters, format)
- **Status:** Real-time processing status with auto-refresh
- **Preview:** Data previews throughout (source preview, config preview, dataset preview)

**State Management:**
- React Context or Redux for global state (auth, organization context)
- React Query for server state caching
- Form state with React Hook Form

**Critical UI Decisions Needed:**
- Configuration wizard flow (linear steps vs free navigation)
- File upload UI (drag-and-drop vs file picker)
- Processing status display (polling interval, progress indicators)
- Data preview formatting (table vs JSON vs custom)

---

### For Agent 6: Implementation Orchestrator

**Technology Stack (from Constitution):**
- Frontend: React 18+, Vite, Tailwind CSS, TypeScript
- Backend: Node.js, Express, TypeScript
- Database: PostgreSQL (via Neon)
- Job Queue: Bull (Redis-based, validate per AR-005)
- ORM: Prisma or TypeORM
- File Upload: Multer with streaming
- Virus Scanning: ClamAV (validate per AR-006)
- Authentication: JWT with bcrypt password hashing

**Implementation Priorities:**
1. **Phase 1 (Week 1-2):** Core infrastructure
   - Database schema setup
   - Authentication system
   - Organization multi-tenancy
   - File upload pipeline

2. **Phase 2 (Week 3-4):** Data source management
   - File upload and preview
   - Teamwork Desk connector (validate AR-004, AR-018)
   - Source metadata storage

3. **Phase 3 (Week 5-6):** Processing pipeline
   - Configuration system
   - PII detection (validate entity types per AR-007)
   - Schema normalization (validate structure per AR-008)
   - Quality filtering

4. **Phase 4 (Week 7-8):** Dataset generation
   - Output formatting (JSONL, Q&A pairs per AR-009, AR-019)
   - Dataset storage and metadata
   - Download endpoints
   - Processing status tracking

5. **Phase 5 (Week 9-10):** UI implementation
   - All 25 pages from Section 8
   - Configuration wizard
   - Data preview components
   - Processing status dashboard

6. **Phase 6 (Week 11-12):** Testing & refinement
   - End-to-end testing
   - Performance optimization
   - Security hardening
   - Documentation

**Scaffolding Requirements:**
- Project structure: Monorepo with client/ and server/ directories
- Database migrations via Prisma or TypeORM
- Environment configuration via .env (Replit Secrets)
- TypeScript configuration for both frontend and backend
- Testing setup: Jest + React Testing Library + Supertest

**Critical Implementation Decisions Needed:**
- ORM selection (Prisma vs TypeORM)
- Job queue implementation (validate Redis availability)
- File storage location (filesystem vs S3, per AR-012)
- Processing pipeline stage order (per AR-011)

---

### For Agent 7: QA & Deployment

**Testing Requirements:**
- **Unit Tests:** All service layer functions, utility functions
- **Integration Tests:** API endpoints, database operations, external API calls
- **E2E Tests:** Critical user flows (file upload, processing, download)
- **Security Tests:** Authentication, authorization, PII detection accuracy
- **Performance Tests:** Processing throughput, API response times, concurrent job handling

**Deployment Checklist:**
- Replit environment configuration (validate all assumptions per AR-015)
- Database migration execution
- Secrets management (JWT secret, API keys, database credentials)
- File storage directory setup (per AR-012)
- ClamAV installation/configuration (per AR-006)
- Redis setup for job queue (per AR-005)

**Critical Test Scenarios:**
1. **First-run experience** (<5 minute time to output)
2. **PII detection accuracy** (zero leakage validation)
3. **100K record processing** (performance under limit)
4. **Teamwork Desk connectivity** (OAuth/API key flow)
5. **Concurrent job queueing** (10 job limit enforcement)
6. **30-day retention cleanup** (soft delete and cache expiry)

**Manual Testing Required:**
- Password reset admin procedure (per AR-013)
- Processing monitoring without notifications (per AR-014)
- Invitation flow end-to-end
- Dataset quality validation

**Acceptance Criteria Validation:**
- All user story acceptance criteria must pass
- All IN SCOPE features from Section 6 implemented
- No OUT OF SCOPE features in codebase
- All critical assumptions resolved or documented

---

### Handoff Summary

| Metric | Value |
|--------|-------|
| Total user stories | 51 stories (42 MVP, 9 Post-MVP) |
| MVP stories | 42 stories |
| Post-MVP stories | 9 stories |
| User personas | 3 personas (Primary, Secondary, Tertiary) |
| MVP features | 8 feature areas |
| Total API endpoints | 63 endpoints |
| Total UI pages | 25 pages |
| Total database tables | 12 tables (estimated, validate with Agent 3) |
| Estimated complexity | S: 12, M: 22, L: 6, XL: 2 |
| Unresolved assumptions | 20 assumptions (4 critical blockers) |
| Feature areas with counts | 8 areas (Auth, Org, Projects, Sources, Processing, Datasets, Schemas, Dashboard) |
| IN SCOPE items | 42 MVP features |
| OUT OF SCOPE items | 40+ explicitly excluded features |

**Claude Code Optimization (v19 Requirements):**
- [✓] Section 5: Feature Count Summary complete with verification commands
- [✓] Section 6: MVP Scope Boundaries with clear IN/OUT scope checklists
- [✓] All feature areas have explicit endpoint/page counts
- [✓] Verification commands provided for Claude Code self-checking during implementation
- [✓] Total counts: 63 endpoints, 25 pages, 15 service files

**Critical Blockers for Downstream Agents:**
1. **AR-015** → Agent 2 MUST validate Replit capabilities before architecture design
2. **AR-004** → Agent 4 MUST verify Teamwork Desk auth method before API contract
3. **AR-006** → Agent 6 MUST confirm ClamAV availability before implementation
4. **AR-018** → Agent 6 MUST verify Teamwork Desk rate limits before connector implementation

**Recommended Human Review Points:**
- Assumption Register (especially AR-001, AR-002, AR-003, AR-015, AR-004, AR-006, AR-018)
- MVP scope validation with stakeholder (Section 6 IN/OUT scope)
- Success metrics alignment with business goals (Section 3)
- Feature count accuracy (Section 5 counts match user stories)
- Password reset workaround acceptance (AR-013)
- Email notification exclusion acceptance (AR-014)

---

**Agent 1 (Product Definition) v19 Output Complete**

**Next Agent:** Agent 2 (System Architecture) will read this PRD to make technology and infrastructure decisions.

**Output File:** `/mnt/user-data/outputs/01-PRD.md`

**Date:** 2026-01-29

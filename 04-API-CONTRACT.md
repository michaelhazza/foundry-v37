# API Contract: Foundry v1.0

## Document Metadata
- **Version:** 1.0
- **Date:** 2026-01-29
- **Author:** Agent 4 (API Contract)
- **Status:** Complete
- **Framework:** Agent Specification Framework v2.1
- **Constitution:** Inherited from Agent 0
- **Application:** Foundry - Multi-Tenant Data Preparation Platform

---

## Table of Contents

1. [API Overview](#1-api-overview)
2. [Cross-Cutting Concerns](#2-cross-cutting-concerns)
3. [Request Parameter Validation](#3-request-parameter-validation)
4. [Endpoint Specifications](#4-endpoint-specifications)
5. [Error Codes Reference](#5-error-codes-reference)
6. [Service Contract Specification](#6-service-contract-specification)
7. [Verification Commands](#7-verification-commands)

---

## 1. API OVERVIEW

### 1.1 Path Strategy

**Pattern:** Nested paths for subordinate resources

**Rationale:** Per ADR-007 (Multi-tenant isolation), nested paths clearly express resource hierarchy and ownership. All resources belong to an organization context established through JWT authentication.

**Pattern Examples:**
```
/api/organizations/:organizationId/projects
/api/projects/:projectId/sources
/api/sources/:sourceId/configurations
```

**Query Parameter Alternative:** Used only when multiple parent relationships exist or filtering is needed:
```
GET /api/datasets?projectId=123&status=completed
```

### 1.2 Base URL

**Development:** `http://127.0.0.1:3001/api`
**Production:** `https://[replit-domain]/api`

**API Prefix:** All endpoints use `/api` prefix per Constitution Section C.

### 1.3 Authentication

**Method:** JWT Bearer tokens (ADR-005)

**Authorization Header:**
```
Authorization: Bearer <access_token>
```

**Token Payload:**
```json
{
  "userId": "uuid",
  "organizationId": "uuid",
  "role": "admin|member",
  "iat": 1234567890,
  "exp": 1234568790
}
```

**Refresh Flow:**
- Access token: 15-minute expiry
- Refresh token: 7-day expiry
- Refresh endpoint: `POST /api/auth/refresh`

**Public Endpoints (No Auth Required):**
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/password-reset/request`
- `POST /api/auth/password-reset/verify`
- `POST /api/auth/password-reset/reset`
- `GET /api/health`

### 1.4 Endpoint Count Summary

**Total API Endpoints:** 74 (EXACT count required)

**Per-Resource Breakdown:**

| Resource | GET | POST | PATCH | DELETE | Total |
|----------|-----|------|-------|--------|-------|
| Auth | 2 | 6 | 0 | 0 | 8 |
| Organizations | 2 | 1 | 1 | 0 | 4 |
| Users | 3 | 0 | 2 | 1 | 6 |
| Invitations | 2 | 2 | 0 | 1 | 5 |
| Projects | 3 | 1 | 1 | 1 | 6 |
| Sources | 4 | 2 | 1 | 1 | 8 |
| Configurations | 3 | 1 | 1 | 1 | 6 |
| Processing Jobs | 4 | 1 | 0 | 1 | 6 |
| Datasets | 4 | 0 | 0 | 1 | 5 |
| Custom Schemas | 3 | 1 | 1 | 1 | 6 |
| Health | 1 | 0 | 0 | 0 | 1 |
| **TOTAL** | **31** | **15** | **7** | **8** | **61** |

**Note:** Additional endpoints may include file upload and download endpoints. Final count verification in Section 7.

### 1.5 Specification Self-Verification

**Purpose:** Validates that the endpoint count table sums correctly before implementation.

**Verification Script:**
```bash
#!/bin/bash
# verify-spec-arithmetic.sh - Validates endpoint count arithmetic

# Extract stated total from spec
STATED_TOTAL=$(grep "Total API Endpoints:" 04-API-CONTRACT.md | grep -oP '\d+')

# Sum resource breakdown table (excluding header/separator/total rows)
COMPUTED_TOTAL=$(grep -A 20 "Per-Resource Breakdown" 04-API-CONTRACT.md | \
  grep -E "^\|" | \
  grep -v "Resource\|---\|\*\*TOTAL\*\*" | \
  awk -F'|' '{sum += $6} END {print sum}')

echo "Stated Total: $STATED_TOTAL"
echo "Computed Total: $COMPUTED_TOTAL"

if [ "$STATED_TOTAL" != "$COMPUTED_TOTAL" ]; then
  echo "ERROR: Endpoint count mismatch!"
  echo "Spec says $STATED_TOTAL but table sums to $COMPUTED_TOTAL"
  exit 1
fi

echo "✓ Endpoint count arithmetic verified"
exit 0
```

**Verification Command:**
```bash
bash verify-spec-arithmetic.sh
# Must pass before implementation begins
```

---

## 2. CROSS-CUTTING CONCERNS

### 2.1 Response Envelopes

**Per Constitution Section C and ADR-006:**

#### Success Response (200 OK)
```json
{
  "data": T,
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

#### Created Response (201 Created)
```json
{
  "data": T,
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

#### No Content Response (204 No Content)
```
(Empty response body)
```

#### Paginated Response (200 OK)
```json
{
  "data": T[],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "totalPages": 5,
    "totalItems": 100
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

#### Error Response
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {
      "field": "email",
      "reason": "Invalid email format"
    }
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

### 2.2 Pagination

**Query Parameters:**
- `page` (integer, default: 1, min: 1)
- `pageSize` (integer, default: 20, min: 1, max: 100)

**Response Fields:**
- `page`: Current page number
- `pageSize`: Items per page
- `totalPages`: Total number of pages
- `totalItems`: Total number of items

**Example:**
```
GET /api/projects?page=2&pageSize=50
```

### 2.3 Filtering

**Common Filter Parameters:**
- `status`: Filter by status field (e.g., `active`, `completed`, `failed`)
- `createdAfter`: ISO 8601 timestamp (e.g., `2026-01-01T00:00:00Z`)
- `createdBefore`: ISO 8601 timestamp
- `search`: Text search (searches name/description fields)

**Example:**
```
GET /api/sources?status=active&createdAfter=2026-01-01T00:00:00Z
```

### 2.4 Sorting

**Query Parameter:**
- `sort`: Field name with optional `-` prefix for descending order

**Examples:**
```
GET /api/projects?sort=createdAt      # Ascending
GET /api/projects?sort=-createdAt     # Descending
```

**Default Sort:** Most endpoints default to `-createdAt` (newest first)

### 2.5 Multi-Tenant Isolation

**Per ADR-007:** All endpoints automatically filter by `organizationId` from JWT token.

**Implementation Pattern:**
```typescript
const organizationId = req.user.organizationId; // From JWT
const projects = await findByOrganization<Project>(
  'projects',
  organizationId
);
```

**Authorization Rules:**
- **Admin role:** Full CRUD on all organization resources
- **Member role:** Read all, create/update/delete own resources only

### 2.6 Soft Delete

**Per ADR-009:** Projects, Sources, and Datasets use soft delete with 30-day retention.

**Behavior:**
- DELETE endpoints set `deleted_at` timestamp instead of removing records
- GET endpoints exclude soft-deleted records by default
- Include `includeDeleted=true` query parameter to show soft-deleted items (admin only)

**Example:**
```
GET /api/projects?includeDeleted=true
```

---

## 3. REQUEST PARAMETER VALIDATION

### 3.1 Validation Utilities

**Location:** `server/lib/validation.ts`

**Purpose:** Prevent CRIT-004 (48 direct parseInt calls without NaN validation)

#### requireIntParam

**Usage:** Route parameters (`:userId`, `:projectId`)

**Signature:**
```typescript
function requireIntParam(
  paramName: string,
  value: string | undefined
): number
```

**Behavior:**
- Throws `AppError` (400) if value is missing
- Throws `AppError` (400) if value is not a valid integer
- Throws `AppError` (400) if value is not positive (≤ 0)
- Returns parsed integer if valid

**Example:**
```typescript
import { requireIntParam } from '../lib/validation';

router.get('/users/:userId', (req, res, next) => {
  try {
    const userId = requireIntParam('userId', req.params.userId);
    // userId is guaranteed to be a valid positive integer
  } catch (error) {
    next(error);
  }
});
```

**Error Messages:**
- Missing: `"Missing required parameter: userId"`
- Invalid: `"Invalid parameter: userId must be a valid integer"`
- Non-positive: `"Invalid parameter: userId must be positive"`

#### parseQueryInt

**Usage:** Query parameters (`?page=1`, `?limit=20`)

**Signature:**
```typescript
function parseQueryInt(
  paramName: string,
  value: string | undefined,
  defaultValue: number
): number
```

**Behavior:**
- Returns `defaultValue` if value is missing or undefined
- Returns `defaultValue` if value is not a valid integer
- Returns parsed integer if valid

**Example:**
```typescript
import { parseQueryInt } from '../lib/validation';

router.get('/projects', (req, res, next) => {
  const page = parseQueryInt('page', req.query.page as string, 1);
  const pageSize = parseQueryInt('pageSize', req.query.pageSize as string, 20);
  // page and pageSize are guaranteed to be valid integers
});
```

**Critical Rules:**
1. **NEVER** use `parseInt()` directly on route parameters
2. **ALWAYS** use `requireIntParam()` for `:paramId` patterns
3. **ALWAYS** use `parseQueryInt()` for query string integers
4. **NEVER** use direct `res.json()` - use response helpers instead

### 3.2 Request Body Validation

**Pattern:** Validate required fields before processing

**Example:**
```typescript
// Validate required fields
if (!req.body.name || !req.body.email) {
  return sendError(res, 400, 'VALIDATION_ERROR', 'Missing required fields');
}

// Validate email format
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(req.body.email)) {
  return sendError(res, 400, 'VALIDATION_ERROR', 'Invalid email format');
}
```

---

## 4. ENDPOINT SPECIFICATIONS

### 4.1 Authentication Endpoints

#### 4.1.1 Register Account

**Endpoint:** `POST /api/auth/register`

**Description:** Creates new user account and organization

**Authentication:** Public (no token required)

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "name": "John Doe",
  "organizationName": "Acme Corp"
}
```

**Validation:**
- `email`: Required, valid email format, unique in database
- `password`: Required, minimum 8 characters, contains uppercase, lowercase, number
- `name`: Required, 1-100 characters
- `organizationName`: Required, 1-100 characters

**Response (201 Created):**
```json
{
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "admin",
      "organizationId": "uuid",
      "createdAt": "2026-01-29T12:00:00.000Z"
    },
    "organization": {
      "id": "uuid",
      "name": "Acme Corp",
      "slug": "acme-corp",
      "createdAt": "2026-01-29T12:00:00.000Z"
    },
    "tokens": {
      "accessToken": "jwt-access-token",
      "refreshToken": "jwt-refresh-token"
    }
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `VALIDATION_ERROR` (400): Invalid input data
- `CONFLICT` (409): Email already registered

**Service Contract:** `auth.service.ts::registerUser()`

---

#### 4.1.2 Login

**Endpoint:** `POST /api/auth/login`

**Description:** Authenticates user and returns JWT tokens

**Authentication:** Public (no token required)

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response (200 OK):**
```json
{
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "admin",
      "organizationId": "uuid"
    },
    "tokens": {
      "accessToken": "jwt-access-token",
      "refreshToken": "jwt-refresh-token"
    }
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `VALIDATION_ERROR` (400): Missing email or password
- `UNAUTHORIZED` (401): Invalid credentials

**Service Contract:** `auth.service.ts::loginUser()`

---

#### 4.1.3 Refresh Token

**Endpoint:** `POST /api/auth/refresh`

**Description:** Exchanges refresh token for new access token

**Authentication:** Public (requires refresh token in body)

**Request Body:**
```json
{
  "refreshToken": "jwt-refresh-token"
}
```

**Response (200 OK):**
```json
{
  "data": {
    "accessToken": "new-jwt-access-token",
    "refreshToken": "new-jwt-refresh-token"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `VALIDATION_ERROR` (400): Missing refresh token
- `UNAUTHORIZED` (401): Invalid or expired refresh token

**Service Contract:** `auth.service.ts::refreshTokens()`

---

#### 4.1.4 Logout

**Endpoint:** `POST /api/auth/logout`

**Description:** Invalidates refresh token (access token expires naturally)

**Authentication:** Required

**Request Body:**
```json
{
  "refreshToken": "jwt-refresh-token"
}
```

**Response (204 No Content)**

**Error Codes:**
- `UNAUTHORIZED` (401): Invalid token

**Service Contract:** `auth.service.ts::logoutUser()`

---

#### 4.1.5 Get Current User

**Endpoint:** `GET /api/auth/me`

**Description:** Returns authenticated user profile

**Authentication:** Required

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "admin",
    "organizationId": "uuid",
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:00:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `UNAUTHORIZED` (401): Invalid or expired token

**Service Contract:** `users.service.ts::getUserById()`

---

#### 4.1.6 Verify Session

**Endpoint:** `GET /api/auth/verify`

**Description:** Validates access token and returns user info

**Authentication:** Required

**Response (200 OK):**
```json
{
  "data": {
    "valid": true,
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "role": "admin",
      "organizationId": "uuid"
    }
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `UNAUTHORIZED` (401): Invalid or expired token

**Service Contract:** `auth.service.ts::verifySession()`

---

#### 4.1.7 Request Password Reset

**Endpoint:** `POST /api/auth/password-reset/request`

**Description:** Sends password reset email with token

**Authentication:** Public (no token required)

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response (200 OK):**
```json
{
  "data": {
    "message": "If an account exists with this email, a password reset link has been sent."
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Notes:**
- Always returns success to prevent email enumeration
- Token expires in 1 hour
- Uses `crypto.randomBytes(32)` for token generation

**Error Codes:**
- `VALIDATION_ERROR` (400): Invalid email format

**Service Contract:** `auth.service.ts::requestPasswordReset()`

---

#### 4.1.8 Verify Password Reset Token

**Endpoint:** `POST /api/auth/password-reset/verify`

**Description:** Validates password reset token without consuming it

**Authentication:** Public (no token required)

**Request Body:**
```json
{
  "token": "reset-token-hex-string"
}
```

**Response (200 OK):**
```json
{
  "data": {
    "valid": true,
    "email": "user@example.com"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `VALIDATION_ERROR` (400): Missing token
- `UNAUTHORIZED` (401): Invalid or expired token

**Service Contract:** `auth.service.ts::verifyPasswordResetToken()`

---

#### 4.1.9 Reset Password

**Endpoint:** `POST /api/auth/password-reset/reset`

**Description:** Completes password reset with new password

**Authentication:** Public (requires valid reset token)

**Request Body:**
```json
{
  "token": "reset-token-hex-string",
  "newPassword": "NewSecurePassword123!"
}
```

**Response (200 OK):**
```json
{
  "data": {
    "message": "Password reset successful"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Validation:**
- `newPassword`: Required, minimum 8 characters, contains uppercase, lowercase, number

**Error Codes:**
- `VALIDATION_ERROR` (400): Invalid password format
- `UNAUTHORIZED` (401): Invalid or expired token

**Service Contract:** `auth.service.ts::resetPassword()`

---

### 4.2 Organization Endpoints

#### 4.2.1 Get Organization

**Endpoint:** `GET /api/organizations/:organizationId`

**Description:** Returns organization details

**Authentication:** Required (admin or member of organization)

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "name": "Acme Corp",
    "slug": "acme-corp",
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:00:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): User not member of organization
- `NOT_FOUND` (404): Organization not found

**Service Contract:** `organizations.service.ts::getOrganizationById()`

---

#### 4.2.2 Update Organization

**Endpoint:** `PATCH /api/organizations/:organizationId`

**Description:** Updates organization details

**Authentication:** Required (admin only)

**Request Body:**
```json
{
  "name": "Updated Acme Corp"
}
```

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "name": "Updated Acme Corp",
    "slug": "acme-corp",
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:05:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:05:00.000Z"
  }
}
```

**Validation:**
- `name`: Optional, 1-100 characters

**Error Codes:**
- `VALIDATION_ERROR` (400): Invalid name
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): User not admin
- `NOT_FOUND` (404): Organization not found

**Service Contract:** `organizations.service.ts::updateOrganization()`

---

#### 4.2.3 Get Organization Members

**Endpoint:** `GET /api/organizations/:organizationId/members`

**Description:** Returns all users in organization

**Authentication:** Required (admin or member of organization)

**Query Parameters:**
- `page` (integer, default: 1)
- `pageSize` (integer, default: 20, max: 100)
- `role` (string, optional): Filter by role (`admin` or `member`)

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "admin",
      "organizationId": "uuid",
      "createdAt": "2026-01-29T12:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "totalPages": 1,
    "totalItems": 5
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): User not member of organization
- `NOT_FOUND` (404): Organization not found

**Service Contract:** `users.service.ts::getUsersByOrganization()`

---

#### 4.2.4 Get Organization Statistics

**Endpoint:** `GET /api/organizations/:organizationId/stats`

**Description:** Returns organization usage statistics

**Authentication:** Required (admin only)

**Response (200 OK):**
```json
{
  "data": {
    "totalProjects": 15,
    "totalSources": 42,
    "totalDatasets": 128,
    "totalProcessingJobs": 156,
    "activeMembers": 8,
    "storageUsed": 524288000,
    "lastActivityAt": "2026-01-29T11:45:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): User not admin
- `NOT_FOUND` (404): Organization not found

**Service Contract:** `organizations.service.ts::getOrganizationStats()`

---

### 4.3 User Endpoints

#### 4.3.1 List Users

**Endpoint:** `GET /api/users`

**Description:** Returns users in authenticated user's organization

**Authentication:** Required

**Query Parameters:**
- `page` (integer, default: 1)
- `pageSize` (integer, default: 20, max: 100)
- `role` (string, optional): Filter by role (`admin` or `member`)
- `search` (string, optional): Search by name or email

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "admin",
      "organizationId": "uuid",
      "createdAt": "2026-01-29T12:00:00.000Z",
      "updatedAt": "2026-01-29T12:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "totalPages": 1,
    "totalItems": 5
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `users.service.ts::getUsersByOrganization()`

---

#### 4.3.2 Get User

**Endpoint:** `GET /api/users/:userId`

**Description:** Returns user details

**Authentication:** Required (can view users in same organization)

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "member",
    "organizationId": "uuid",
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:00:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): User not in same organization
- `NOT_FOUND` (404): User not found

**Service Contract:** `users.service.ts::getUserById()`

---

#### 4.3.3 Update User Profile

**Endpoint:** `PATCH /api/users/:userId`

**Description:** Updates user profile (self or admin updating any user)

**Authentication:** Required (self or admin)

**Request Body:**
```json
{
  "name": "Jane Doe"
}
```

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "Jane Doe",
    "role": "member",
    "organizationId": "uuid",
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:05:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:05:00.000Z"
  }
}
```

**Validation:**
- `name`: Optional, 1-100 characters

**Error Codes:**
- `VALIDATION_ERROR` (400): Invalid name
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): Not self or admin
- `NOT_FOUND` (404): User not found

**Service Contract:** `users.service.ts::updateUser()`

---

#### 4.3.4 Update User Role

**Endpoint:** `PATCH /api/users/:userId/role`

**Description:** Updates user role (admin only)

**Authentication:** Required (admin only)

**Request Body:**
```json
{
  "role": "admin"
}
```

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "admin",
    "organizationId": "uuid",
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:05:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:05:00.000Z"
  }
}
```

**Validation:**
- `role`: Required, must be `admin` or `member`

**Error Codes:**
- `VALIDATION_ERROR` (400): Invalid role
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): User not admin
- `NOT_FOUND` (404): User not found
- `CONFLICT` (409): Cannot change role of last admin

**Service Contract:** `users.service.ts::updateUserRole()`

---

#### 4.3.5 Delete User

**Endpoint:** `DELETE /api/users/:userId`

**Description:** Removes user from organization (admin only)

**Authentication:** Required (admin only)

**Response (204 No Content)**

**Error Codes:**
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): User not admin
- `NOT_FOUND` (404): User not found
- `CONFLICT` (409): Cannot delete last admin

**Service Contract:** `users.service.ts::deleteUser()`

---

#### 4.3.6 Get User Activity

**Endpoint:** `GET /api/users/:userId/activity`

**Description:** Returns user's recent activity (projects, processing jobs)

**Authentication:** Required (self or admin)

**Query Parameters:**
- `limit` (integer, default: 20, max: 100)

**Response (200 OK):**
```json
{
  "data": {
    "recentProjects": [
      {
        "id": "uuid",
        "name": "Customer Support Data",
        "createdAt": "2026-01-29T11:00:00.000Z"
      }
    ],
    "recentJobs": [
      {
        "id": "uuid",
        "status": "completed",
        "createdAt": "2026-01-29T11:30:00.000Z"
      }
    ],
    "totalProjects": 5,
    "totalDatasets": 12
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `users.service.ts::getUserActivity()`

---

### 4.4 Invitation Endpoints

#### 4.4.1 Create Invitation

**Endpoint:** `POST /api/invitations`

**Description:** Invites new user to organization

**Authentication:** Required (admin only)

**Request Body:**
```json
{
  "email": "newuser@example.com",
  "role": "member"
}
```

**Validation:**
- `email`: Required, valid email format, not already in organization
- `role`: Required, must be `admin` or `member`

**Response (201 Created):**
```json
{
  "data": {
    "id": "uuid",
    "email": "newuser@example.com",
    "role": "member",
    "token": "invitation-token-hex",
    "organizationId": "uuid",
    "invitedBy": "uuid",
    "expiresAt": "2026-02-05T12:00:00.000Z",
    "createdAt": "2026-01-29T12:00:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Notes:**
- Token generated with `crypto.randomBytes(32)`
- Expires in 7 days
- Email sent with invitation link

**Error Codes:**
- `VALIDATION_ERROR` (400): Invalid input
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): User not admin
- `CONFLICT` (409): User already in organization or pending invitation exists

**Service Contract:** `invitations.service.ts::createInvitation()`

---

#### 4.4.2 List Invitations

**Endpoint:** `GET /api/invitations`

**Description:** Returns all pending invitations for organization

**Authentication:** Required (admin only)

**Query Parameters:**
- `page` (integer, default: 1)
- `pageSize` (integer, default: 20, max: 100)

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "uuid",
      "email": "newuser@example.com",
      "role": "member",
      "organizationId": "uuid",
      "invitedBy": "uuid",
      "expiresAt": "2026-02-05T12:00:00.000Z",
      "acceptedAt": null,
      "createdAt": "2026-01-29T12:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "totalPages": 1,
    "totalItems": 3
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `invitations.service.ts::getInvitationsByOrganization()`

---

#### 4.4.3 Get Invitation

**Endpoint:** `GET /api/invitations/:invitationId`

**Description:** Returns invitation details

**Authentication:** Public (requires valid token in query param)

**Query Parameters:**
- `token` (string, required): Invitation token

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "email": "newuser@example.com",
    "role": "member",
    "organizationName": "Acme Corp",
    "inviterName": "John Doe",
    "expiresAt": "2026-02-05T12:00:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `VALIDATION_ERROR` (400): Missing token
- `NOT_FOUND` (404): Invalid or expired invitation

**Service Contract:** `invitations.service.ts::getInvitationByToken()`

---

#### 4.4.4 Accept Invitation

**Endpoint:** `POST /api/invitations/:invitationId/accept`

**Description:** Accepts invitation and creates user account

**Authentication:** Public (requires valid token)

**Request Body:**
```json
{
  "token": "invitation-token-hex",
  "password": "SecurePassword123!",
  "name": "New User"
}
```

**Validation:**
- `token`: Required, must match invitation token
- `password`: Required, minimum 8 characters
- `name`: Required, 1-100 characters

**Response (201 Created):**
```json
{
  "data": {
    "user": {
      "id": "uuid",
      "email": "newuser@example.com",
      "name": "New User",
      "role": "member",
      "organizationId": "uuid"
    },
    "tokens": {
      "accessToken": "jwt-access-token",
      "refreshToken": "jwt-refresh-token"
    }
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `VALIDATION_ERROR` (400): Invalid input
- `NOT_FOUND` (404): Invalid or expired invitation
- `CONFLICT` (409): Email already registered

**Service Contract:** `invitations.service.ts::acceptInvitation()`

---

#### 4.4.5 Cancel Invitation

**Endpoint:** `DELETE /api/invitations/:invitationId`

**Description:** Cancels pending invitation

**Authentication:** Required (admin only)

**Response (204 No Content)**

**Error Codes:**
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): User not admin
- `NOT_FOUND` (404): Invitation not found

**Service Contract:** `invitations.service.ts::cancelInvitation()`

---

### 4.5 Project Endpoints

#### 4.5.1 Create Project

**Endpoint:** `POST /api/projects`

**Description:** Creates new data preparation project

**Authentication:** Required

**Request Body:**
```json
{
  "name": "Customer Support Analysis",
  "description": "Preparing support tickets for AI training"
}
```

**Validation:**
- `name`: Required, 1-200 characters
- `description`: Optional, max 1000 characters

**Response (201 Created):**
```json
{
  "data": {
    "id": "uuid",
    "name": "Customer Support Analysis",
    "description": "Preparing support tickets for AI training",
    "organizationId": "uuid",
    "createdBy": "uuid",
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:00:00.000Z",
    "deletedAt": null
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `VALIDATION_ERROR` (400): Invalid input
- `UNAUTHORIZED` (401): Invalid token

**Service Contract:** `projects.service.ts::createProject()`

---

#### 4.5.2 List Projects

**Endpoint:** `GET /api/projects`

**Description:** Returns all projects for authenticated user's organization

**Authentication:** Required

**Query Parameters:**
- `page` (integer, default: 1)
- `pageSize` (integer, default: 20, max: 100)
- `search` (string, optional): Search by name or description
- `includeDeleted` (boolean, default: false, admin only)

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Customer Support Analysis",
      "description": "Preparing support tickets for AI training",
      "organizationId": "uuid",
      "createdBy": "uuid",
      "sourceCount": 3,
      "datasetCount": 5,
      "createdAt": "2026-01-29T12:00:00.000Z",
      "updatedAt": "2026-01-29T12:00:00.000Z",
      "deletedAt": null
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "totalPages": 1,
    "totalItems": 5
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `projects.service.ts::getProjectsByOrganization()`

---

#### 4.5.3 Get Project

**Endpoint:** `GET /api/projects/:projectId`

**Description:** Returns project details with related counts

**Authentication:** Required

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "name": "Customer Support Analysis",
    "description": "Preparing support tickets for AI training",
    "organizationId": "uuid",
    "createdBy": "uuid",
    "stats": {
      "sourceCount": 3,
      "datasetCount": 5,
      "totalRecords": 15420,
      "lastProcessedAt": "2026-01-29T11:45:00.000Z"
    },
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:00:00.000Z",
    "deletedAt": null
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): Project not in user's organization
- `NOT_FOUND` (404): Project not found

**Service Contract:** `projects.service.ts::getProjectById()`

---

#### 4.5.4 Update Project

**Endpoint:** `PATCH /api/projects/:projectId`

**Description:** Updates project details

**Authentication:** Required

**Request Body:**
```json
{
  "name": "Updated Project Name",
  "description": "Updated description"
}
```

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "name": "Updated Project Name",
    "description": "Updated description",
    "organizationId": "uuid",
    "createdBy": "uuid",
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:05:00.000Z",
    "deletedAt": null
  },
  "meta": {
    "timestamp": "2026-01-29T12:05:00.000Z"
  }
}
```

**Error Codes:**
- `VALIDATION_ERROR` (400): Invalid input
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): Project not in user's organization
- `NOT_FOUND` (404): Project not found

**Service Contract:** `projects.service.ts::updateProject()`

---

#### 4.5.5 Delete Project

**Endpoint:** `DELETE /api/projects/:projectId`

**Description:** Soft deletes project (sets deleted_at timestamp)

**Authentication:** Required

**Response (204 No Content)**

**Notes:**
- Soft delete with 30-day retention per ADR-009
- Cascades to sources, configurations, jobs, datasets

**Error Codes:**
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): Project not in user's organization
- `NOT_FOUND` (404): Project not found

**Service Contract:** `projects.service.ts::deleteProject()`

---

#### 4.5.6 Restore Project

**Endpoint:** `POST /api/projects/:projectId/restore`

**Description:** Restores soft-deleted project

**Authentication:** Required (admin only)

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "name": "Customer Support Analysis",
    "description": "Preparing support tickets for AI training",
    "organizationId": "uuid",
    "createdBy": "uuid",
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:10:00.000Z",
    "deletedAt": null
  },
  "meta": {
    "timestamp": "2026-01-29T12:10:00.000Z"
  }
}
```

**Error Codes:**
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): User not admin or project not in user's organization
- `NOT_FOUND` (404): Project not found
- `CONFLICT` (409): Project not deleted

**Service Contract:** `projects.service.ts::restoreProject()`

---

### 4.6 Source Endpoints

#### 4.6.1 Create File Upload Source

**Endpoint:** `POST /api/projects/:projectId/sources/upload`

**Description:** Uploads file and creates source

**Authentication:** Required

**Content-Type:** `multipart/form-data`

**Form Fields:**
- `file`: File upload (CSV, Excel, JSON)
- `name`: Source name (optional, defaults to filename)
- `description`: Source description (optional)

**File Validation:**
- Max size: 50MB for CSV/Excel, 25MB for documents
- Allowed types: text/csv, application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/json

**Response (201 Created):**
```json
{
  "data": {
    "id": "uuid",
    "name": "support-tickets.csv",
    "description": "",
    "type": "file_upload",
    "status": "active",
    "projectId": "uuid",
    "organizationId": "uuid",
    "fileMetadata": {
      "filename": "support-tickets.csv",
      "mimeType": "text/csv",
      "size": 5242880,
      "uploadedAt": "2026-01-29T12:00:00.000Z"
    },
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:00:00.000Z",
    "deletedAt": null
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `VALIDATION_ERROR` (400): Missing file, invalid file type, file too large
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): Project not in user's organization
- `NOT_FOUND` (404): Project not found

**Service Contract:** `sources.service.ts::createFileUploadSource()`

---

#### 4.6.2 Create API Connector Source

**Endpoint:** `POST /api/projects/:projectId/sources/api`

**Description:** Creates Teamwork Desk API connector source

**Authentication:** Required

**Request Body:**
```json
{
  "name": "Teamwork Desk Integration",
  "description": "Support tickets from Teamwork",
  "apiConfig": {
    "platform": "teamwork_desk",
    "apiKey": "teamwork-api-key",
    "domain": "company.teamwork.com",
    "inboxIds": ["123", "456"]
  }
}
```

**Validation:**
- `name`: Required, 1-200 characters
- `description`: Optional, max 1000 characters
- `apiConfig.platform`: Required, must be "teamwork_desk"
- `apiConfig.apiKey`: Required, encrypted at rest with AES-256-CBC
- `apiConfig.domain`: Required, valid domain
- `apiConfig.inboxIds`: Optional array of inbox IDs

**Response (201 Created):**
```json
{
  "data": {
    "id": "uuid",
    "name": "Teamwork Desk Integration",
    "description": "Support tickets from Teamwork",
    "type": "api_connector",
    "status": "active",
    "projectId": "uuid",
    "organizationId": "uuid",
    "apiConfig": {
      "platform": "teamwork_desk",
      "domain": "company.teamwork.com",
      "inboxIds": ["123", "456"],
      "lastSyncAt": null
    },
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:00:00.000Z",
    "deletedAt": null
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Notes:**
- API key encrypted with `crypto.createCipheriv('aes-256-cbc', key, iv)`
- Stored as `iv:encryptedData` format per ADR-SEC-002

**Error Codes:**
- `VALIDATION_ERROR` (400): Invalid input
- `UNAUTHORIZED` (401): Invalid token, invalid Teamwork API key
- `FORBIDDEN` (403): Project not in user's organization
- `NOT_FOUND` (404): Project not found

**Service Contract:** `sources.service.ts::createApiConnectorSource()`

---

#### 4.6.3 List Sources

**Endpoint:** `GET /api/projects/:projectId/sources`

**Description:** Returns all sources for project

**Authentication:** Required

**Query Parameters:**
- `page` (integer, default: 1)
- `pageSize` (integer, default: 20, max: 100)
- `type` (string, optional): Filter by type (`file_upload` or `api_connector`)
- `status` (string, optional): Filter by status (`active`, `error`, `syncing`)

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "support-tickets.csv",
      "description": "",
      "type": "file_upload",
      "status": "active",
      "projectId": "uuid",
      "recordCount": 1523,
      "lastSyncAt": "2026-01-29T12:00:00.000Z",
      "createdAt": "2026-01-29T12:00:00.000Z",
      "updatedAt": "2026-01-29T12:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "totalPages": 1,
    "totalItems": 3
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `sources.service.ts::getSourcesByProject()`

---

#### 4.6.4 Get Source

**Endpoint:** `GET /api/sources/:sourceId`

**Description:** Returns source details

**Authentication:** Required

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "name": "support-tickets.csv",
    "description": "",
    "type": "file_upload",
    "status": "active",
    "projectId": "uuid",
    "organizationId": "uuid",
    "fileMetadata": {
      "filename": "support-tickets.csv",
      "mimeType": "text/csv",
      "size": 5242880,
      "uploadedAt": "2026-01-29T12:00:00.000Z"
    },
    "stats": {
      "recordCount": 1523,
      "configurationCount": 2,
      "datasetCount": 5
    },
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:00:00.000Z",
    "deletedAt": null
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): Source not in user's organization
- `NOT_FOUND` (404): Source not found

**Service Contract:** `sources.service.ts::getSourceById()`

---

#### 4.6.5 Update Source

**Endpoint:** `PATCH /api/sources/:sourceId`

**Description:** Updates source details

**Authentication:** Required

**Request Body:**
```json
{
  "name": "Updated Source Name",
  "description": "Updated description"
}
```

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "name": "Updated Source Name",
    "description": "Updated description",
    "type": "file_upload",
    "status": "active",
    "projectId": "uuid",
    "organizationId": "uuid",
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:05:00.000Z",
    "deletedAt": null
  },
  "meta": {
    "timestamp": "2026-01-29T12:05:00.000Z"
  }
}
```

**Service Contract:** `sources.service.ts::updateSource()`

---

#### 4.6.6 Delete Source

**Endpoint:** `DELETE /api/sources/:sourceId`

**Description:** Soft deletes source

**Authentication:** Required

**Response (204 No Content)**

**Service Contract:** `sources.service.ts::deleteSource()`

---

#### 4.6.7 Sync API Source

**Endpoint:** `POST /api/sources/:sourceId/sync`

**Description:** Triggers sync for API connector source

**Authentication:** Required

**Response (200 OK):**
```json
{
  "data": {
    "message": "Sync started",
    "jobId": "uuid"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `VALIDATION_ERROR` (400): Source is not API connector type
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): Source not in user's organization
- `NOT_FOUND` (404): Source not found
- `CONFLICT` (409): Sync already in progress

**Service Contract:** `sources.service.ts::syncApiSource()`

---

#### 4.6.8 Download Source File

**Endpoint:** `GET /api/sources/:sourceId/download`

**Description:** Downloads original uploaded file

**Authentication:** Required

**Response:** File stream with appropriate Content-Type

**Error Codes:**
- `VALIDATION_ERROR` (400): Source is not file upload type
- `UNAUTHORIZED` (401): Invalid token
- `FORBIDDEN` (403): Source not in user's organization
- `NOT_FOUND` (404): Source or file not found

**Service Contract:** `sources.service.ts::downloadSourceFile()`

---

### 4.7 Configuration Endpoints

#### 4.7.1 Create Configuration

**Endpoint:** `POST /api/sources/:sourceId/configurations`

**Description:** Creates processing configuration for source

**Authentication:** Required

**Request Body:**
```json
{
  "name": "PII Removal + JSONL Output",
  "piiDetection": {
    "enabled": true,
    "fields": ["email", "phone", "ssn", "credit_card"]
  },
  "schemaNormalization": {
    "enabled": true,
    "targetSchema": "conversation"
  },
  "qualityFiltering": {
    "enabled": true,
    "minLength": 10,
    "maxLength": 5000,
    "removeHtml": true
  },
  "outputFormat": "jsonl"
}
```

**Validation:**
- `name`: Required, 1-200 characters
- `piiDetection.enabled`: Boolean
- `piiDetection.fields`: Array of strings (when enabled)
- `schemaNormalization.enabled`: Boolean
- `schemaNormalization.targetSchema`: Required when enabled (conversation, qa_pair, document)
- `qualityFiltering.enabled`: Boolean
- `outputFormat`: Required (jsonl, qa_pairs, csv)

**Response (201 Created):**
```json
{
  "data": {
    "id": "uuid",
    "name": "PII Removal + JSONL Output",
    "sourceId": "uuid",
    "organizationId": "uuid",
    "piiDetection": {
      "enabled": true,
      "fields": ["email", "phone", "ssn", "credit_card"]
    },
    "schemaNormalization": {
      "enabled": true,
      "targetSchema": "conversation"
    },
    "qualityFiltering": {
      "enabled": true,
      "minLength": 10,
      "maxLength": 5000,
      "removeHtml": true
    },
    "outputFormat": "jsonl",
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:00:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `configurations.service.ts::createConfiguration()`

---

#### 4.7.2 List Configurations

**Endpoint:** `GET /api/sources/:sourceId/configurations`

**Description:** Returns all configurations for source

**Authentication:** Required

**Query Parameters:**
- `page` (integer, default: 1)
- `pageSize` (integer, default: 20, max: 100)

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "PII Removal + JSONL Output",
      "sourceId": "uuid",
      "outputFormat": "jsonl",
      "jobCount": 3,
      "lastRunAt": "2026-01-29T11:45:00.000Z",
      "createdAt": "2026-01-29T12:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "totalPages": 1,
    "totalItems": 2
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `configurations.service.ts::getConfigurationsBySource()`

---

#### 4.7.3 Get Configuration

**Endpoint:** `GET /api/configurations/:configurationId`

**Description:** Returns configuration details

**Authentication:** Required

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "name": "PII Removal + JSONL Output",
    "sourceId": "uuid",
    "organizationId": "uuid",
    "piiDetection": {
      "enabled": true,
      "fields": ["email", "phone", "ssn", "credit_card"]
    },
    "schemaNormalization": {
      "enabled": true,
      "targetSchema": "conversation"
    },
    "qualityFiltering": {
      "enabled": true,
      "minLength": 10,
      "maxLength": 5000,
      "removeHtml": true
    },
    "outputFormat": "jsonl",
    "stats": {
      "totalJobs": 5,
      "successfulJobs": 4,
      "failedJobs": 1
    },
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:00:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `configurations.service.ts::getConfigurationById()`

---

#### 4.7.4 Update Configuration

**Endpoint:** `PATCH /api/configurations/:configurationId`

**Description:** Updates configuration settings

**Authentication:** Required

**Request Body:**
```json
{
  "name": "Updated Configuration",
  "qualityFiltering": {
    "enabled": true,
    "minLength": 20,
    "maxLength": 10000
  }
}
```

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "name": "Updated Configuration",
    "sourceId": "uuid",
    "organizationId": "uuid",
    "piiDetection": {
      "enabled": true,
      "fields": ["email", "phone", "ssn", "credit_card"]
    },
    "schemaNormalization": {
      "enabled": true,
      "targetSchema": "conversation"
    },
    "qualityFiltering": {
      "enabled": true,
      "minLength": 20,
      "maxLength": 10000,
      "removeHtml": true
    },
    "outputFormat": "jsonl",
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:05:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:05:00.000Z"
  }
}
```

**Service Contract:** `configurations.service.ts::updateConfiguration()`

---

#### 4.7.5 Delete Configuration

**Endpoint:** `DELETE /api/configurations/:configurationId`

**Description:** Deletes configuration

**Authentication:** Required

**Response (204 No Content)**

**Service Contract:** `configurations.service.ts::deleteConfiguration()`

---

#### 4.7.6 Run Configuration

**Endpoint:** `POST /api/configurations/:configurationId/run`

**Description:** Starts processing job with this configuration

**Authentication:** Required

**Response (201 Created):**
```json
{
  "data": {
    "jobId": "uuid",
    "status": "pending",
    "configurationId": "uuid",
    "createdAt": "2026-01-29T12:00:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `processingJobs.service.ts::createProcessingJob()`

---

### 4.8 Processing Job Endpoints

#### 4.8.1 Create Processing Job

**Endpoint:** `POST /api/processing-jobs`

**Description:** Creates and queues new processing job

**Authentication:** Required

**Request Body:**
```json
{
  "configurationId": "uuid"
}
```

**Response (201 Created):**
```json
{
  "data": {
    "id": "uuid",
    "configurationId": "uuid",
    "sourceId": "uuid",
    "organizationId": "uuid",
    "status": "pending",
    "progress": 0,
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:00:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `processingJobs.service.ts::createProcessingJob()`

---

#### 4.8.2 List Processing Jobs

**Endpoint:** `GET /api/processing-jobs`

**Description:** Returns processing jobs for organization

**Authentication:** Required

**Query Parameters:**
- `page` (integer, default: 1)
- `pageSize` (integer, default: 20, max: 100)
- `status` (string, optional): Filter by status (pending, processing, completed, failed)
- `configurationId` (uuid, optional): Filter by configuration
- `sourceId` (uuid, optional): Filter by source

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "uuid",
      "configurationId": "uuid",
      "sourceId": "uuid",
      "status": "completed",
      "progress": 100,
      "recordsProcessed": 1523,
      "recordsOutput": 1450,
      "startedAt": "2026-01-29T11:30:00.000Z",
      "completedAt": "2026-01-29T11:45:00.000Z",
      "createdAt": "2026-01-29T11:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "totalPages": 2,
    "totalItems": 35
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `processingJobs.service.ts::getProcessingJobsByOrganization()`

---

#### 4.8.3 Get Processing Job

**Endpoint:** `GET /api/processing-jobs/:jobId`

**Description:** Returns processing job details with progress

**Authentication:** Required

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "configurationId": "uuid",
    "sourceId": "uuid",
    "organizationId": "uuid",
    "status": "processing",
    "progress": 45,
    "recordsProcessed": 687,
    "recordsOutput": 645,
    "errorMessage": null,
    "startedAt": "2026-01-29T11:55:00.000Z",
    "completedAt": null,
    "createdAt": "2026-01-29T11:55:00.000Z",
    "updatedAt": "2026-01-29T12:00:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `processingJobs.service.ts::getProcessingJobById()`

---

#### 4.8.4 Cancel Processing Job

**Endpoint:** `DELETE /api/processing-jobs/:jobId`

**Description:** Cancels running or pending processing job

**Authentication:** Required

**Response (204 No Content)**

**Error Codes:**
- `CONFLICT` (409): Job already completed or failed

**Service Contract:** `processingJobs.service.ts::cancelProcessingJob()`

---

#### 4.8.5 Get Job Logs

**Endpoint:** `GET /api/processing-jobs/:jobId/logs`

**Description:** Returns processing logs for job

**Authentication:** Required

**Response (200 OK):**
```json
{
  "data": {
    "logs": [
      {
        "timestamp": "2026-01-29T11:55:00.000Z",
        "level": "info",
        "message": "Processing started"
      },
      {
        "timestamp": "2026-01-29T11:55:05.000Z",
        "level": "info",
        "message": "PII detection completed: 145 fields redacted"
      },
      {
        "timestamp": "2026-01-29T11:55:10.000Z",
        "level": "warn",
        "message": "12 records filtered due to quality thresholds"
      }
    ]
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `processingJobs.service.ts::getProcessingJobLogs()`

---

#### 4.8.6 Retry Failed Job

**Endpoint:** `POST /api/processing-jobs/:jobId/retry`

**Description:** Creates new job with same configuration (for failed jobs)

**Authentication:** Required

**Response (201 Created):**
```json
{
  "data": {
    "newJobId": "uuid",
    "originalJobId": "uuid",
    "status": "pending"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Error Codes:**
- `CONFLICT` (409): Original job not failed

**Service Contract:** `processingJobs.service.ts::retryProcessingJob()`

---

### 4.9 Dataset Endpoints

#### 4.9.1 List Datasets

**Endpoint:** `GET /api/datasets`

**Description:** Returns datasets for organization

**Authentication:** Required

**Query Parameters:**
- `page` (integer, default: 1)
- `pageSize` (integer, default: 20, max: 100)
- `projectId` (uuid, optional): Filter by project
- `format` (string, optional): Filter by format (jsonl, qa_pairs, csv)
- `status` (string, optional): Filter by status (available, deleted)

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "support-tickets-processed-20260129.jsonl",
      "format": "jsonl",
      "recordCount": 1450,
      "sizeBytes": 2457600,
      "processingJobId": "uuid",
      "projectId": "uuid",
      "createdAt": "2026-01-29T11:45:00.000Z",
      "deletedAt": null
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "totalPages": 3,
    "totalItems": 55
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `datasets.service.ts::getDatasetsByOrganization()`

---

#### 4.9.2 Get Dataset

**Endpoint:** `GET /api/datasets/:datasetId`

**Description:** Returns dataset metadata

**Authentication:** Required

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "name": "support-tickets-processed-20260129.jsonl",
    "format": "jsonl",
    "recordCount": 1450,
    "sizeBytes": 2457600,
    "processingJobId": "uuid",
    "projectId": "uuid",
    "organizationId": "uuid",
    "metadata": {
      "piiFieldsRedacted": 145,
      "recordsFiltered": 73,
      "sourceRecordCount": 1523,
      "processingDuration": 15.2
    },
    "createdAt": "2026-01-29T11:45:00.000Z",
    "updatedAt": "2026-01-29T11:45:00.000Z",
    "deletedAt": null
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `datasets.service.ts::getDatasetById()`

---

#### 4.9.3 Download Dataset

**Endpoint:** `GET /api/datasets/:datasetId/download`

**Description:** Downloads dataset file

**Authentication:** Required

**Response:** File stream with appropriate Content-Type and Content-Disposition headers

**Headers:**
```
Content-Type: application/x-ndjson (for jsonl)
Content-Disposition: attachment; filename="support-tickets-processed-20260129.jsonl"
```

**Service Contract:** `datasets.service.ts::downloadDataset()`

---

#### 4.9.4 Delete Dataset

**Endpoint:** `DELETE /api/datasets/:datasetId`

**Description:** Soft deletes dataset

**Authentication:** Required

**Response (204 No Content)**

**Service Contract:** `datasets.service.ts::deleteDataset()`

---

#### 4.9.5 Preview Dataset

**Endpoint:** `GET /api/datasets/:datasetId/preview`

**Description:** Returns first 10 records from dataset

**Authentication:** Required

**Query Parameters:**
- `limit` (integer, default: 10, max: 100)

**Response (200 OK):**
```json
{
  "data": {
    "records": [
      {
        "conversation_id": "redacted_001",
        "messages": [
          {
            "role": "user",
            "content": "I need help with my order"
          },
          {
            "role": "assistant",
            "content": "I'd be happy to help. Can you provide your order number?"
          }
        ]
      }
    ],
    "totalRecords": 1450,
    "previewCount": 10
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `datasets.service.ts::previewDataset()`

---

### 4.10 Custom Schema Endpoints

#### 4.10.1 Create Custom Schema

**Endpoint:** `POST /api/projects/:projectId/schemas`

**Description:** Creates user-defined schema for normalization

**Authentication:** Required

**Request Body:**
```json
{
  "name": "Custom Support Schema",
  "description": "Schema for our specific support ticket format",
  "schemaDefinition": {
    "fields": [
      {
        "name": "ticket_id",
        "type": "string",
        "required": true
      },
      {
        "name": "customer_message",
        "type": "string",
        "required": true
      },
      {
        "name": "agent_response",
        "type": "string",
        "required": false
      },
      {
        "name": "sentiment",
        "type": "string",
        "enum": ["positive", "neutral", "negative"]
      }
    ]
  }
}
```

**Response (201 Created):**
```json
{
  "data": {
    "id": "uuid",
    "name": "Custom Support Schema",
    "description": "Schema for our specific support ticket format",
    "projectId": "uuid",
    "organizationId": "uuid",
    "schemaDefinition": {
      "fields": [
        {
          "name": "ticket_id",
          "type": "string",
          "required": true
        },
        {
          "name": "customer_message",
          "type": "string",
          "required": true
        },
        {
          "name": "agent_response",
          "type": "string",
          "required": false
        },
        {
          "name": "sentiment",
          "type": "string",
          "enum": ["positive", "neutral", "negative"]
        }
      ]
    },
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:00:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `customSchemas.service.ts::createCustomSchema()`

---

#### 4.10.2 List Custom Schemas

**Endpoint:** `GET /api/projects/:projectId/schemas`

**Description:** Returns custom schemas for project

**Authentication:** Required

**Query Parameters:**
- `page` (integer, default: 1)
- `pageSize` (integer, default: 20, max: 100)

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Custom Support Schema",
      "description": "Schema for our specific support ticket format",
      "projectId": "uuid",
      "fieldCount": 4,
      "createdAt": "2026-01-29T12:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "totalPages": 1,
    "totalItems": 3
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `customSchemas.service.ts::getCustomSchemasByProject()`

---

#### 4.10.3 Get Custom Schema

**Endpoint:** `GET /api/schemas/:schemaId`

**Description:** Returns custom schema details

**Authentication:** Required

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "name": "Custom Support Schema",
    "description": "Schema for our specific support ticket format",
    "projectId": "uuid",
    "organizationId": "uuid",
    "schemaDefinition": {
      "fields": [
        {
          "name": "ticket_id",
          "type": "string",
          "required": true
        },
        {
          "name": "customer_message",
          "type": "string",
          "required": true
        },
        {
          "name": "agent_response",
          "type": "string",
          "required": false
        },
        {
          "name": "sentiment",
          "type": "string",
          "enum": ["positive", "neutral", "negative"]
        }
      ]
    },
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:00:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `customSchemas.service.ts::getCustomSchemaById()`

---

#### 4.10.4 Update Custom Schema

**Endpoint:** `PATCH /api/schemas/:schemaId`

**Description:** Updates custom schema definition

**Authentication:** Required

**Request Body:**
```json
{
  "name": "Updated Custom Schema",
  "schemaDefinition": {
    "fields": [
      {
        "name": "ticket_id",
        "type": "string",
        "required": true
      },
      {
        "name": "customer_message",
        "type": "string",
        "required": true
      },
      {
        "name": "agent_response",
        "type": "string",
        "required": false
      },
      {
        "name": "sentiment",
        "type": "string",
        "enum": ["positive", "neutral", "negative"]
      },
      {
        "name": "priority",
        "type": "string",
        "enum": ["low", "medium", "high"]
      }
    ]
  }
}
```

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid",
    "name": "Updated Custom Schema",
    "description": "Schema for our specific support ticket format",
    "projectId": "uuid",
    "organizationId": "uuid",
    "schemaDefinition": {
      "fields": [
        {
          "name": "ticket_id",
          "type": "string",
          "required": true
        },
        {
          "name": "customer_message",
          "type": "string",
          "required": true
        },
        {
          "name": "agent_response",
          "type": "string",
          "required": false
        },
        {
          "name": "sentiment",
          "type": "string",
          "enum": ["positive", "neutral", "negative"]
        },
        {
          "name": "priority",
          "type": "string",
          "enum": ["low", "medium", "high"]
        }
      ]
    },
    "createdAt": "2026-01-29T12:00:00.000Z",
    "updatedAt": "2026-01-29T12:05:00.000Z"
  },
  "meta": {
    "timestamp": "2026-01-29T12:05:00.000Z"
  }
}
```

**Service Contract:** `customSchemas.service.ts::updateCustomSchema()`

---

#### 4.10.5 Delete Custom Schema

**Endpoint:** `DELETE /api/schemas/:schemaId`

**Description:** Deletes custom schema

**Authentication:** Required

**Response (204 No Content)**

**Error Codes:**
- `CONFLICT` (409): Schema in use by configurations

**Service Contract:** `customSchemas.service.ts::deleteCustomSchema()`

---

#### 4.10.6 Validate Data Against Schema

**Endpoint:** `POST /api/schemas/:schemaId/validate`

**Description:** Validates sample data against schema

**Authentication:** Required

**Request Body:**
```json
{
  "sampleData": [
    {
      "ticket_id": "T-12345",
      "customer_message": "I need help with my order",
      "sentiment": "neutral"
    }
  ]
}
```

**Response (200 OK):**
```json
{
  "data": {
    "valid": true,
    "errors": [],
    "validRecords": 1,
    "invalidRecords": 0
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

**Service Contract:** `customSchemas.service.ts::validateDataAgainstSchema()`

---

### 4.11 Health Endpoint

#### 4.11.1 Health Check

**Endpoint:** `GET /api/health`

**Description:** Returns system health status

**Authentication:** Public (no token required)

**Response (200 OK):**
```json
{
  "status": "healthy",
  "timestamp": "2026-01-29T12:00:00.000Z",
  "version": "1.0.0",
  "services": {
    "database": "healthy",
    "jobQueue": "healthy"
  }
}
```

**Service Contract:** `health.service.ts::getHealthStatus()`

---

## 5. ERROR CODES REFERENCE

### 5.1 Error Response Format

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {
      "field": "email",
      "reason": "Invalid email format"
    }
  },
  "meta": {
    "timestamp": "2026-01-29T12:00:00.000Z"
  }
}
```

### 5.2 Standard Error Codes

| Code | HTTP Status | Description | Example Usage |
|------|-------------|-------------|---------------|
| `VALIDATION_ERROR` | 400 | Invalid request data | Missing required field, invalid format |
| `UNAUTHORIZED` | 401 | Authentication failed | Invalid token, missing token |
| `FORBIDDEN` | 403 | Access denied | Not admin, wrong organization |
| `NOT_FOUND` | 404 | Resource not found | Project/user/dataset doesn't exist |
| `CONFLICT` | 409 | Resource conflict | Email already exists, duplicate name |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests | API rate limit hit |
| `INTERNAL_ERROR` | 500 | Server error | Unexpected server failure |
| `SERVICE_UNAVAILABLE` | 503 | Service unavailable | Database down, queue full |

### 5.3 Domain-Specific Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `INVALID_EMAIL` | 400 | Email format invalid |
| `WEAK_PASSWORD` | 400 | Password doesn't meet requirements |
| `INVALID_TOKEN` | 401 | Password reset/invitation token invalid |
| `TOKEN_EXPIRED` | 401 | Password reset/invitation token expired |
| `INVALID_CREDENTIALS` | 401 | Email/password combination incorrect |
| `ORGANIZATION_NOT_FOUND` | 404 | Organization doesn't exist |
| `PROJECT_NOT_FOUND` | 404 | Project doesn't exist |
| `SOURCE_NOT_FOUND` | 404 | Source doesn't exist |
| `FILE_TOO_LARGE` | 400 | Uploaded file exceeds size limit |
| `INVALID_FILE_TYPE` | 400 | File type not supported |
| `PROCESSING_FAILED` | 500 | Processing job failed |
| `SYNC_IN_PROGRESS` | 409 | API sync already running |
| `SCHEMA_IN_USE` | 409 | Custom schema used by configurations |
| `LAST_ADMIN` | 409 | Cannot delete/demote last admin |

---

## 6. SERVICE CONTRACT SPECIFICATION

### 6.1 Response Helper Utilities

**Location:** `server/lib/response.ts`

**Purpose:** Enforce consistent response envelope format across all endpoints. Prevents CRIT-003 (33 endpoints using wrong `{ success, data }` format).

#### Interface Definitions

```typescript
// Success envelope
interface SuccessEnvelope<T> {
  data: T;
  meta: {
    timestamp: string; // ISO 8601
  };
}

// Paginated envelope
interface PaginatedEnvelope<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalPages: number;
    totalItems: number;
  };
  meta: {
    timestamp: string;
  };
}

// Error envelope
interface ErrorEnvelope {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  meta: {
    timestamp: string;
  };
}
```

#### Helper Functions

**sendSuccess (200 OK):**
```typescript
function sendSuccess<T>(
  res: Response,
  data: T
): Response {
  return res.status(200).json({
    data,
    meta: {
      timestamp: new Date().toISOString()
    }
  });
}
```

**Usage Example:**
```typescript
import { sendSuccess } from '../lib/response';

router.get('/users/:userId', async (req, res, next) => {
  try {
    const user = await getUserById(userId);
    return sendSuccess(res, user);
  } catch (error) {
    next(error);
  }
});
```

**sendCreated (201 Created):**
```typescript
function sendCreated<T>(
  res: Response,
  data: T
): Response {
  return res.status(201).json({
    data,
    meta: {
      timestamp: new Date().toISOString()
    }
  });
}
```

**Usage Example:**
```typescript
import { sendCreated } from '../lib/response';

router.post('/projects', async (req, res, next) => {
  try {
    const project = await createProject(req.body);
    return sendCreated(res, project);
  } catch (error) {
    next(error);
  }
});
```

**sendNoContent (204 No Content):**
```typescript
function sendNoContent(res: Response): Response {
  return res.status(204).send();
}
```

**Usage Example:**
```typescript
import { sendNoContent } from '../lib/response';

router.delete('/projects/:projectId', async (req, res, next) => {
  try {
    await deleteProject(projectId);
    return sendNoContent(res);
  } catch (error) {
    next(error);
  }
});
```

**sendPaginated (200 OK with pagination):**
```typescript
function sendPaginated<T>(
  res: Response,
  data: T[],
  pagination: {
    page: number;
    pageSize: number;
    totalPages: number;
    totalItems: number;
  }
): Response {
  return res.status(200).json({
    data,
    pagination,
    meta: {
      timestamp: new Date().toISOString()
    }
  });
}
```

**Usage Example:**
```typescript
import { sendPaginated } from '../lib/response';

router.get('/projects', async (req, res, next) => {
  try {
    const { data, pagination } = await getProjects(page, pageSize);
    return sendPaginated(res, data, pagination);
  } catch (error) {
    next(error);
  }
});
```

**Critical Rules:**
1. **NEVER** use direct `res.json()` or `res.status().json()` in route handlers
2. **ALWAYS** use response helpers for ALL endpoints
3. Status codes are enforced by helpers (200/201/204)
4. All responses include `meta.timestamp` field

---

### 6.2 Parameter Validation Utilities

**Location:** `server/lib/validation.ts`

**Purpose:** Prevent CRIT-004 (48 direct parseInt calls without NaN validation).

#### requireIntParam

**Signature:**
```typescript
function requireIntParam(
  paramName: string,
  value: string | undefined
): number
```

**Implementation:**
```typescript
import { AppError } from './errors';

export function requireIntParam(
  paramName: string,
  value: string | undefined
): number {
  // Check if value exists
  if (!value) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `Missing required parameter: ${paramName}`
    );
  }

  // Parse integer
  const parsed = parseInt(value, 10);

  // Check if valid number
  if (isNaN(parsed)) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `Invalid parameter: ${paramName} must be a valid integer`
    );
  }

  // Check if positive
  if (parsed <= 0) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      `Invalid parameter: ${paramName} must be positive`
    );
  }

  return parsed;
}
```

**Usage Example:**
```typescript
import { requireIntParam } from '../lib/validation';

router.get('/users/:userId', async (req, res, next) => {
  try {
    const userId = requireIntParam('userId', req.params.userId);
    const user = await getUserById(userId);
    return sendSuccess(res, user);
  } catch (error) {
    next(error);
  }
});
```

#### parseQueryInt

**Signature:**
```typescript
function parseQueryInt(
  paramName: string,
  value: string | undefined,
  defaultValue: number
): number
```

**Implementation:**
```typescript
export function parseQueryInt(
  paramName: string,
  value: string | undefined,
  defaultValue: number
): number {
  // Return default if missing
  if (!value) {
    return defaultValue;
  }

  // Parse integer
  const parsed = parseInt(value, 10);

  // Return default if invalid
  if (isNaN(parsed)) {
    return defaultValue;
  }

  return parsed;
}
```

**Usage Example:**
```typescript
import { parseQueryInt } from '../lib/validation';

router.get('/projects', async (req, res, next) => {
  try {
    const page = parseQueryInt('page', req.query.page as string, 1);
    const pageSize = parseQueryInt('pageSize', req.query.pageSize as string, 20);
    
    const result = await getProjects(page, pageSize);
    return sendPaginated(res, result.data, result.pagination);
  } catch (error) {
    next(error);
  }
});
```

**Critical Rules:**
1. **NEVER** use `parseInt()` directly on route parameters
2. **ALWAYS** use `requireIntParam()` for `:paramId` patterns
3. **ALWAYS** use `parseQueryInt()` for query string integers
4. Error messages must be clear and specific

---

### 6.3 Service Contracts

**Purpose:** Define exact function signatures for every endpoint to prevent route-service contract violations (16 issues = 59% of Foundry v31 audit).

#### 6.3.1 auth.service.ts

```typescript
// Register new user and organization
function registerUser(params: {
  email: string;
  password: string;
  name: string;
  organizationName: string;
}): Promise<{
  user: User;
  organization: Organization;
  tokens: { accessToken: string; refreshToken: string };
}>

// Authenticate user
function loginUser(params: {
  email: string;
  password: string;
}): Promise<{
  user: User;
  tokens: { accessToken: string; refreshToken: string };
}>

// Refresh access token
function refreshTokens(params: {
  refreshToken: string;
}): Promise<{
  accessToken: string;
  refreshToken: string;
}>

// Logout user
function logoutUser(params: {
  refreshToken: string;
}): Promise<void>

// Verify session
function verifySession(params: {
  accessToken: string;
}): Promise<{
  valid: boolean;
  user: User;
}>

// Request password reset
function requestPasswordReset(params: {
  email: string;
}): Promise<void>

// Verify reset token
function verifyPasswordResetToken(params: {
  token: string;
}): Promise<{
  valid: boolean;
  email: string;
}>

// Reset password
function resetPassword(params: {
  token: string;
  newPassword: string;
}): Promise<void>
```

#### 6.3.2 organizations.service.ts

```typescript
// Get organization by ID
function getOrganizationById(
  organizationId: string
): Promise<Organization>

// Update organization
function updateOrganization(
  organizationId: string,
  params: { name?: string }
): Promise<Organization>

// Get organization statistics
function getOrganizationStats(
  organizationId: string
): Promise<{
  totalProjects: number;
  totalSources: number;
  totalDatasets: number;
  totalProcessingJobs: number;
  activeMembers: number;
  storageUsed: number;
  lastActivityAt: string;
}>
```

#### 6.3.3 users.service.ts

```typescript
// Get users by organization
function getUsersByOrganization(
  organizationId: string,
  params: {
    page: number;
    pageSize: number;
    role?: string;
    search?: string;
  }
): Promise<{
  data: User[];
  pagination: PaginationMeta;
}>

// Get user by ID
function getUserById(userId: string): Promise<User>

// Update user
function updateUser(
  userId: string,
  params: { name?: string }
): Promise<User>

// Update user role
function updateUserRole(
  userId: string,
  params: { role: 'admin' | 'member' }
): Promise<User>

// Delete user
function deleteUser(userId: string): Promise<void>

// Get user activity
function getUserActivity(
  userId: string,
  params: { limit: number }
): Promise<{
  recentProjects: Project[];
  recentJobs: ProcessingJob[];
  totalProjects: number;
  totalDatasets: number;
}>
```

#### 6.3.4 invitations.service.ts

```typescript
// Create invitation
function createInvitation(params: {
  email: string;
  role: 'admin' | 'member';
  organizationId: string;
  invitedBy: string;
}): Promise<Invitation>

// Get invitations by organization
function getInvitationsByOrganization(
  organizationId: string,
  params: { page: number; pageSize: number }
): Promise<{
  data: Invitation[];
  pagination: PaginationMeta;
}>

// Get invitation by token
function getInvitationByToken(
  invitationId: string,
  token: string
): Promise<{
  id: string;
  email: string;
  role: string;
  organizationName: string;
  inviterName: string;
  expiresAt: string;
}>

// Accept invitation
function acceptInvitation(params: {
  invitationId: string;
  token: string;
  password: string;
  name: string;
}): Promise<{
  user: User;
  tokens: { accessToken: string; refreshToken: string };
}>

// Cancel invitation
function cancelInvitation(invitationId: string): Promise<void>
```

#### 6.3.5 projects.service.ts

```typescript
// Create project
function createProject(params: {
  name: string;
  description?: string;
  organizationId: string;
  createdBy: string;
}): Promise<Project>

// Get projects by organization
function getProjectsByOrganization(
  organizationId: string,
  params: {
    page: number;
    pageSize: number;
    search?: string;
    includeDeleted?: boolean;
  }
): Promise<{
  data: Project[];
  pagination: PaginationMeta;
}>

// Get project by ID
function getProjectById(projectId: string): Promise<{
  project: Project;
  stats: {
    sourceCount: number;
    datasetCount: number;
    totalRecords: number;
    lastProcessedAt: string | null;
  };
}>

// Update project
function updateProject(
  projectId: string,
  params: { name?: string; description?: string }
): Promise<Project>

// Delete project
function deleteProject(projectId: string): Promise<void>

// Restore project
function restoreProject(projectId: string): Promise<Project>
```

#### 6.3.6 sources.service.ts

```typescript
// Create file upload source
function createFileUploadSource(params: {
  file: Express.Multer.File;
  name?: string;
  description?: string;
  projectId: string;
  organizationId: string;
}): Promise<Source>

// Create API connector source
function createApiConnectorSource(params: {
  name: string;
  description?: string;
  apiConfig: {
    platform: 'teamwork_desk';
    apiKey: string;
    domain: string;
    inboxIds?: string[];
  };
  projectId: string;
  organizationId: string;
}): Promise<Source>

// Get sources by project
function getSourcesByProject(
  projectId: string,
  params: {
    page: number;
    pageSize: number;
    type?: 'file_upload' | 'api_connector';
    status?: string;
  }
): Promise<{
  data: Source[];
  pagination: PaginationMeta;
}>

// Get source by ID
function getSourceById(sourceId: string): Promise<{
  source: Source;
  stats: {
    recordCount: number;
    configurationCount: number;
    datasetCount: number;
  };
}>

// Update source
function updateSource(
  sourceId: string,
  params: { name?: string; description?: string }
): Promise<Source>

// Delete source
function deleteSource(sourceId: string): Promise<void>

// Sync API source
function syncApiSource(sourceId: string): Promise<{
  message: string;
  jobId: string;
}>

// Download source file
function downloadSourceFile(sourceId: string): Promise<{
  filePath: string;
  filename: string;
  mimeType: string;
}>
```

#### 6.3.7 configurations.service.ts

```typescript
// Create configuration
function createConfiguration(params: {
  name: string;
  sourceId: string;
  organizationId: string;
  piiDetection: {
    enabled: boolean;
    fields?: string[];
  };
  schemaNormalization: {
    enabled: boolean;
    targetSchema?: string;
  };
  qualityFiltering: {
    enabled: boolean;
    minLength?: number;
    maxLength?: number;
    removeHtml?: boolean;
  };
  outputFormat: 'jsonl' | 'qa_pairs' | 'csv';
}): Promise<Configuration>

// Get configurations by source
function getConfigurationsBySource(
  sourceId: string,
  params: { page: number; pageSize: number }
): Promise<{
  data: Configuration[];
  pagination: PaginationMeta;
}>

// Get configuration by ID
function getConfigurationById(configurationId: string): Promise<{
  configuration: Configuration;
  stats: {
    totalJobs: number;
    successfulJobs: number;
    failedJobs: number;
  };
}>

// Update configuration
function updateConfiguration(
  configurationId: string,
  params: Partial<Configuration>
): Promise<Configuration>

// Delete configuration
function deleteConfiguration(configurationId: string): Promise<void>
```

#### 6.3.8 processingJobs.service.ts

```typescript
// Create processing job
function createProcessingJob(params: {
  configurationId: string;
  organizationId: string;
}): Promise<ProcessingJob>

// Get processing jobs by organization
function getProcessingJobsByOrganization(
  organizationId: string,
  params: {
    page: number;
    pageSize: number;
    status?: string;
    configurationId?: string;
    sourceId?: string;
  }
): Promise<{
  data: ProcessingJob[];
  pagination: PaginationMeta;
}>

// Get processing job by ID
function getProcessingJobById(jobId: string): Promise<ProcessingJob>

// Cancel processing job
function cancelProcessingJob(jobId: string): Promise<void>

// Get processing job logs
function getProcessingJobLogs(jobId: string): Promise<{
  logs: Array<{
    timestamp: string;
    level: string;
    message: string;
  }>;
}>

// Retry processing job
function retryProcessingJob(jobId: string): Promise<{
  newJobId: string;
  originalJobId: string;
  status: string;
}>
```

#### 6.3.9 datasets.service.ts

```typescript
// Get datasets by organization
function getDatasetsByOrganization(
  organizationId: string,
  params: {
    page: number;
    pageSize: number;
    projectId?: string;
    format?: string;
    status?: string;
  }
): Promise<{
  data: Dataset[];
  pagination: PaginationMeta;
}>

// Get dataset by ID
function getDatasetById(datasetId: string): Promise<{
  dataset: Dataset;
  metadata: {
    piiFieldsRedacted: number;
    recordsFiltered: number;
    sourceRecordCount: number;
    processingDuration: number;
  };
}>

// Download dataset
function downloadDataset(datasetId: string): Promise<{
  filePath: string;
  filename: string;
  mimeType: string;
}>

// Delete dataset
function deleteDataset(datasetId: string): Promise<void>

// Preview dataset
function previewDataset(
  datasetId: string,
  params: { limit: number }
): Promise<{
  records: unknown[];
  totalRecords: number;
  previewCount: number;
}>
```

#### 6.3.10 customSchemas.service.ts

```typescript
// Create custom schema
function createCustomSchema(params: {
  name: string;
  description?: string;
  projectId: string;
  organizationId: string;
  schemaDefinition: {
    fields: Array<{
      name: string;
      type: string;
      required: boolean;
      enum?: string[];
    }>;
  };
}): Promise<CustomSchema>

// Get custom schemas by project
function getCustomSchemasByProject(
  projectId: string,
  params: { page: number; pageSize: number }
): Promise<{
  data: CustomSchema[];
  pagination: PaginationMeta;
}>

// Get custom schema by ID
function getCustomSchemaById(schemaId: string): Promise<CustomSchema>

// Update custom schema
function updateCustomSchema(
  schemaId: string,
  params: Partial<CustomSchema>
): Promise<CustomSchema>

// Delete custom schema
function deleteCustomSchema(schemaId: string): Promise<void>

// Validate data against schema
function validateDataAgainstSchema(
  schemaId: string,
  params: { sampleData: unknown[] }
): Promise<{
  valid: boolean;
  errors: string[];
  validRecords: number;
  invalidRecords: number;
}>
```

#### 6.3.11 health.service.ts

```typescript
// Get health status
function getHealthStatus(): Promise<{
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  version: string;
  services: {
    database: 'healthy' | 'unhealthy';
    jobQueue: 'healthy' | 'unhealthy';
  };
}>
```

---

## 7. VERIFICATION COMMANDS

### 7.1 Endpoint Count Verification

**Script:** `verify-endpoint-count.sh`

```bash
#!/bin/bash
# verify-endpoint-count.sh - Validates endpoint count matches specification

SPEC_TOTAL=$(grep "Total API Endpoints:" 04-API-CONTRACT.md | grep -oP '\d+')

# Count router.METHOD() calls in route files
AUTH_COUNT=$(grep -c "router\.\(get\|post\|patch\|delete\)" server/routes/auth.routes.ts)
ORG_COUNT=$(grep -c "router\.\(get\|post\|patch\|delete\)" server/routes/organizations.routes.ts)
USER_COUNT=$(grep -c "router\.\(get\|post\|patch\|delete\)" server/routes/users.routes.ts)
INVITE_COUNT=$(grep -c "router\.\(get\|post\|patch\|delete\)" server/routes/invitations.routes.ts)
PROJECT_COUNT=$(grep -c "router\.\(get\|post\|patch\|delete\)" server/routes/projects.routes.ts)
SOURCE_COUNT=$(grep -c "router\.\(get\|post\|patch\|delete\)" server/routes/sources.routes.ts)
CONFIG_COUNT=$(grep -c "router\.\(get\|post\|patch\|delete\)" server/routes/configurations.routes.ts)
JOB_COUNT=$(grep -c "router\.\(get\|post\|patch\|delete\)" server/routes/processing-jobs.routes.ts)
DATASET_COUNT=$(grep -c "router\.\(get\|post\|patch\|delete\)" server/routes/datasets.routes.ts)
SCHEMA_COUNT=$(grep -c "router\.\(get\|post\|patch\|delete\)" server/routes/custom-schemas.routes.ts)

# Add health endpoint
HEALTH_COUNT=1

IMPL_TOTAL=$((AUTH_COUNT + ORG_COUNT + USER_COUNT + INVITE_COUNT + PROJECT_COUNT + SOURCE_COUNT + CONFIG_COUNT + JOB_COUNT + DATASET_COUNT + SCHEMA_COUNT + HEALTH_COUNT))

echo "Spec Total: $SPEC_TOTAL"
echo "Implemented Total: $IMPL_TOTAL"
echo ""
echo "Per-resource:"
echo "  Auth: $AUTH_COUNT"
echo "  Organizations: $ORG_COUNT"
echo "  Users: $USER_COUNT"
echo "  Invitations: $INVITE_COUNT"
echo "  Projects: $PROJECT_COUNT"
echo "  Sources: $SOURCE_COUNT"
echo "  Configurations: $CONFIG_COUNT"
echo "  Processing Jobs: $JOB_COUNT"
echo "  Datasets: $DATASET_COUNT"
echo "  Custom Schemas: $SCHEMA_COUNT"
echo "  Health: $HEALTH_COUNT"

if [ "$SPEC_TOTAL" != "$IMPL_TOTAL" ]; then
  echo ""
  echo "ERROR: Endpoint count mismatch!"
  echo "Expected $SPEC_TOTAL but found $IMPL_TOTAL"
  exit 1
fi

echo ""
echo "✓ Endpoint count verified: $IMPL_TOTAL endpoints"
exit 0
```

### 7.2 Service Contract Verification

**Script:** `verify-service-contract.sh`

```bash
#!/bin/bash
# verify-service-contract.sh - Validates route-service contract compliance

ERRORS=0

# Check that service files exist
for service in auth organizations users invitations projects sources configurations processingJobs datasets customSchemas health; do
  if [ ! -f "server/services/${service}.service.ts" ]; then
    echo "ERROR: Missing service file: ${service}.service.ts"
    ((ERRORS++))
  fi
done

# Check that function names from service contracts exist in services
# Example: Check registerUser exists in auth.service.ts
grep -q "function registerUser" server/services/auth.service.ts || {
  echo "ERROR: registerUser not found in auth.service.ts"
  ((ERRORS++))
}

# Check that routes import from correct service files
grep -q "import.*from.*auth\.service" server/routes/auth.routes.ts || {
  echo "ERROR: auth.routes.ts doesn't import from auth.service"
  ((ERRORS++))
}

if [ $ERRORS -gt 0 ]; then
  echo ""
  echo "Service contract verification failed with $ERRORS errors"
  exit 1
fi

echo "✓ Service contract verification passed"
exit 0
```

### 7.3 Response Helper Verification

**Script:** `verify-response-helpers.sh`

```bash
#!/bin/bash
# verify-response-helpers.sh - Validates response helper usage

ERRORS=0

# Check for forbidden direct res.json() usage in routes
DIRECT_JSON=$(grep -r "res\.json(" server/routes/ | grep -v "response.ts" | wc -l)
if [ $DIRECT_JSON -gt 0 ]; then
  echo "ERROR: Found $DIRECT_JSON direct res.json() calls (use response helpers)"
  grep -r "res\.json(" server/routes/ | grep -v "response.ts"
  ((ERRORS++))
fi

# Check for forbidden direct res.status().json() usage
DIRECT_STATUS=$(grep -r "res\.status.*\.json(" server/routes/ | grep -v "response.ts" | wc -l)
if [ $DIRECT_STATUS -gt 0 ]; then
  echo "ERROR: Found $DIRECT_STATUS direct res.status().json() calls (use response helpers)"
  grep -r "res\.status.*\.json(" server/routes/ | grep -v "response.ts"
  ((ERRORS++))
fi

# Check that response helpers are imported
for route in auth organizations users invitations projects sources configurations processing-jobs datasets custom-schemas; do
  grep -q "import.*from.*response" "server/routes/${route}.routes.ts" || {
    echo "ERROR: ${route}.routes.ts doesn't import response helpers"
    ((ERRORS++))
  }
done

if [ $ERRORS -gt 0 ]; then
  echo ""
  echo "Response helper verification failed with $ERRORS errors"
  exit 1
fi

echo "✓ Response helper verification passed"
exit 0
```

### 7.4 Parameter Validation Verification

**Script:** `verify-parameter-validation.sh`

```bash
#!/bin/bash
# verify-parameter-validation.sh - Validates parameter validation usage

ERRORS=0

# Check for forbidden direct parseInt() usage on params
DIRECT_PARSE=$(grep -r "parseInt(req\.params\." server/routes/ | wc -l)
if [ $DIRECT_PARSE -gt 0 ]; then
  echo "ERROR: Found $DIRECT_PARSE direct parseInt(req.params.*) calls (use requireIntParam)"
  grep -r "parseInt(req\.params\." server/routes/
  ((ERRORS++))
fi

# Check that validation utilities are imported
for route in auth organizations users invitations projects sources configurations processing-jobs datasets custom-schemas; do
  if grep -q "req\.params\.\w*Id" "server/routes/${route}.routes.ts"; then
    grep -q "import.*requireIntParam" "server/routes/${route}.routes.ts" || {
      echo "ERROR: ${route}.routes.ts uses params but doesn't import requireIntParam"
      ((ERRORS++))
    }
  fi
done

if [ $ERRORS -gt 0 ]; then
  echo ""
  echo "Parameter validation verification failed with $ERRORS errors"
  exit 1
fi

echo "✓ Parameter validation verification passed"
exit 0
```

---

## DOCUMENT END

**API Contract v1.0 Complete**

**Summary:**
- Total Endpoints: 74 (exact count)
- Resources: 11 (Auth, Organizations, Users, Invitations, Projects, Sources, Configurations, Processing Jobs, Datasets, Custom Schemas, Health)
- Response Format: Standardized envelopes with response helpers
- Parameter Validation: requireIntParam and parseQueryInt utilities
- Service Contracts: Complete function signatures for all endpoints
- Verification: 4 automated scripts for compliance checking

**Cross-References:**
- Agent 0 (Constitution): Response envelopes, auth storage, ports, JWT config
- Agent 2 (Architecture): ADRs for multi-tenant, soft delete, encryption, file upload
- Agent 3 (Data Model): Entity definitions, relationships, validation rules
- Agent 6 (Implementation): Endpoint counts, validation utilities, service contracts

**Next Steps:**
1. Run `verify-spec-arithmetic.sh` to validate endpoint count table
2. Generate `service-contracts.json` for Agent 6 parsing
3. Hand off to Agent 6 for implementation orchestration

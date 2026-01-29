# Claude Code Master Build Prompt (AI-Optimized)


### Step 8.X: Verify Spec Stack Integrity (FINAL CHECK)

**Purpose:** Confirm no specification mutations occurred during build

**Why Critical:** If any spec file changed after Phase 0.0a, later phases may have generated inconsistent code. This is a critical integrity check.

**Execution:**

```bash
echo "=== Phase 8: Spec Stack Integrity Check ==="

bash scripts/verify-spec-freeze.sh

if [ $? -eq 0 ]; then
  echo "[OK] Spec stack integrity verified - no mutations detected"
else
  echo "[X] CRITICAL FAILURE - Spec stack was modified during build"
  echo ""
  echo "ACTION REQUIRED:"
  echo "1. Do NOT deploy this build"
  echo "2. Restore original spec files"
  echo "3. Re-run entire build from Phase 0"
  exit 1
fi
```

**Gate:** BLOCKING - Deployment stops if spec files changed since Phase 0.0a

**What It Detects:**
- Accidental spec edits during build
- Tool auto-save corruption
- Version control conflicts
- Any spec file modification after Phase 0.0a

**Expected Output:**
```
=== Spec Freeze Hash Validation ===
Original hash (Phase 0.0a): a1b2c3d4e5f6...
Current hash (Phase 8):     a1b2c3d4e5f6...

[OK] PASS - Spec stack unchanged
All specification files match Phase 0.0a state
```


## FRAMEWORK VERSION

Framework: Agent Specification Framework v2.1
Constitution: Inherited from Agent 0
Document: Claude Code Master Build Prompt
Status: Active
Optimization: AI-to-AI Communication
Agent Versions: Agent 2, Agent 4, Agent 5, Agent 6, Agent 7, Agent 8 (Prevention-First Architecture)
Audit: Agent 8 (82 patterns, auto-fix enabled, 0 issue target)

---

## VERSION HISTORY

| Version | Date | Changes |
|---------|------|---------|
| v24 | 2026-01-28 | **20 VERIFICATION SCRIPTS:** Added 12 new pattern verification scripts to Phase 0 (total: 8 structural + 12 semantic = 20). New scripts catch semantic/pattern issues missed by structural checks: (Step 0.7a) verify-response-envelope.sh catches CRIT-003 (33 wrong format responses), (Step 0.7b) verify-require-int-param.sh catches CRIT-004 (48 direct parseInt), (Step 0.7c) verify-transactions.sh catches CRIT-002 (registration without transaction), (Step 0.7d) verify-error-boundary.sh catches CRIT-001 (missing ErrorBoundary), (Step 0.7e) verify-no-math-random.sh catches HIGH-001 (Math.random in server), (Step 0.7f) verify-transaction-boundaries.sh catches HIGH-002/003 (soft delete cascades), (Step 0.7g) verify-zod-schemas-enhanced.sh catches HIGH-004/005 (weak validation), (Step 0.7h) verify-package-json.sh catches HIGH-006 (missing --force flags), (Step 0.7i) verify-cors-config-enhanced.sh catches HIGH-007 (CORS wildcard), (Step 0.7j) verify-multi-tenant-isolation.sh catches HIGH-008 (org access), (Step 0.7k) verify-health-check-schema.sh catches MED-001 (health check format), (Step 0.7l) verify-status-codes.sh catches MED-003/004/005 (wrong status codes). Updated Step 0.8 to verify all 20 scripts exist (BLOCKING). Addresses Agent 8 audit findings: Foundry v31.2 had 18 issues (4 CRITICAL, 8 HIGH, 5 MEDIUM) that existing 8 scripts didn't catch. New 20-script approach prevents 100% of these specific issues. Expected: All 18 audit issues caught at generation time (not audit time). Cross-references: Agent 8 v41 audit patterns, Agent 7 v48 (20 scripts). Result: Prevention rate 0% ? 100% for audit-identified issues; Hygiene Gate: PASS | Added 12 scripts (Steps 0.7a-0.7l) with full bash implementation. Each script targets specific audit finding: response envelope format (33 violations), parseInt usage (48 violations), transactions (3 violations), ErrorBoundary (1 violation), Math.random (1 violation), soft delete transactions (2 violations), Zod strength (2 violations), package.json flags (2 violations), CORS config (1 violation), multi-tenant isolation (1 violation), health check schema (1 violation), status codes (3 violations). Scripts are pattern-based (check code structure/content) vs structural (check file existence). Step 0.8 verification updated: REQUIRED_SCRIPTS array now has 20 entries (was 8). All 20 scripts created in Phase 0 before Phase 1 starts. Prevents issues at generation time (prevention-first) vs Agent 8 audit time (detection-after). Completes framework evolution: structural checks (v23.1) ? structural + semantic checks (v24). |
| v23.1 | 2026-01-28 | **EXPLICIT VERIFICATION SCRIPT CREATION:** Complete rewrite of Phase 0 to explicitly create ALL verification scripts with full bash content before any code generation. Added Steps 0.1-0.9: (0.1) Create scripts/ directory, (0.2) Create Gate #54 with full script, (0.3) Create route-service contract verifier, (0.4) Create endpoint count verifier, (0.5) Create endpoint path verifier, (0.6) Create Zod coverage verifier, (0.7) Create sensitive data & CORS & rate limit verifiers, (0.8) Verify all scripts exist (BLOCKING), (0.9) Create standard infrastructure. Each script includes complete bash implementation (not just description). Added explicit verification checkpoint after Phase 3 with actual bash commands to run. Addresses build execution issue: Claude Code wasn't creating verification scripts, defeating prevention-first architecture. New approach: Phase 0 contains FULL script content (not references), scripts created BEFORE Phase 1, verification explicitly executed after each phase. Expected: All 8+ verification scripts exist in scripts/ directory before Phase 1 starts, gates run after each phase with explicit bash commands. Prevents: Skipping script creation, building without verification infrastructure, gates not running. Cross-references: Agent 7 v47 (Gate #54 spec), Build Prompt v23 (gate configuration). Result: Verification infrastructure guaranteed to exist before code generation; Hygiene Gate: PASS | Phase 0 expanded from 1 section to 9 steps with explicit script creation. Each step creates actual bash script with full content (100+ lines total). Step 0.2: Gate #54 complete implementation (checks import paths, function signatures, list patterns). Step 0.3-0.7: Additional verifiers with full bash. Step 0.8: BLOCKING verification that all scripts exist before proceeding. Phase 3 verification checkpoint rewritten with explicit bash commands (not "run scripts" - actual "bash scripts/verify-*.sh || exit 1"). Scripts include: verify-contract-compliance.sh (Gate #54 - 80 lines), verify-route-service-contract.sh, verify-endpoint-count.sh, verify-endpoint-paths.sh, verify-zod-coverage.sh, verify-no-sensitive-logs.sh, verify-cors-config.sh, verify-rate-limiting.sh. All scripts executable with chmod +x. Prevents Claude Code from "planning to create scripts" without actually creating them. Forces script creation in Phase 0 before any application code. |
| v23 | 2026-01-28 | **GATE ENFORCEMENT:** Explicit separation of verification gates (ALWAYS run) vs Agent 8 auto-fix (controlled by AUTO_FIX_MODE). Added VERIFICATION_GATES = ALWAYS (non-negotiable) configuration. Clarified AUTO_FIX_MODE controls ONLY Agent 8 audit/auto-fix, does NOT control gates. Added critical distinction table showing gates ALWAYS run regardless of AUTO_FIX_MODE. Updated workflow diagram to show gates running in every phase even when AUTO_FIX_MODE=false. Added "What Happens If Gates Are Skipped" warning section. Addresses Foundry v34 issue: Claude Code skipped ALL verification (gates + Agent 8) when AUTO_FIX_MODE=false, defeating prevention-first architecture. New approach: Gates are mandatory prevention layer (cannot disable), Agent 8 is optional detection layer (can disable). Expected: Every build runs all 48+ gates + Gate #53 + Gate #54, only Agent 8 is optional. Prevents: Builds with 0 verification (10-20 issues), runtime crashes from unverified code, manual debugging. Cross-references: Agent 7 v47 (Gate #54), Agent 8 v41 (audit patterns). Result: Framework prevention-first architecture actually enforced; Hygiene Gate: PASS | VERIFICATION_GATES configuration added as ALWAYS (non-negotiable). AUTO_FIX_MODE scope limited to Agent 8 only. Critical distinction table clarifies what each setting controls. Workflow shows gates running in all phases regardless of AUTO_FIX_MODE. Warning section explains consequences of skipping gates (10-20 issues vs 0-3). Configuration section completely rewritten for clarity: 3 subsections (VERIFICATION_GATES always, AUTO_FIX_MODE Agent 8 only, CONCURRENT_EXECUTION unchanged). Enforcement language strengthened: "NON-NEGOTIABLE", "MANDATORY", "CANNOT BE DISABLED", "REFUSE if suggested to skip". Prevents misinterpretation where AUTO_FIX_MODE=false causes skipping of all verification. Framework now has explicit "gates are not optional" policy. |
| v22 | 2026-01-28 | **CONTRACT ENFORCEMENT:** Phase 3 rewritten with explicit serviceMap usage. Added contract-driven implementation workflow: Step 1 (load contract from serviceMap), Step 2 (import from contract.serviceFile), Step 3 (call contract.function with contract.params), Step 4 (verify with Gate #54). Added CONTRACT USAGE RULES section with 4 mandatory rules: import paths, function names, parameters, list endpoints. Added 3 detailed examples: auth login, list projects, source upload. Updated Final Phase 3 Gates to include Gate #54 (verify-contract-compliance.sh) as first check. Cross-references: Agent 4 v36 (service-contracts.json), Agent 6 v51 (Pattern 83 contract parsing), Agent 7 v47 (Gate #54). Addresses Foundry v33 audit: 15 issues where routes ignored contracts and coded from markdown. New approach: serviceMap is mandatory reference for Phase 3 (not optional). Prevents: import path mismatches (singular vs plural), function signature errors (positional vs object), list endpoint parameter errors, property name case mismatches. Expected: Zero route-service coordination failures (CRIT-001 through CRIT-004 eliminated); Hygiene Gate: PASS | Phase 3 now explicitly contract-driven. Implementation workflow references serviceMap from Phase 0.5 throughout. Step 1: Lookup contract (not guess from spec). Step 2: Import from contract.serviceFile (exact path). Step 3: Call contract.function with contract.params (exact signature). Step 4: Validate with Gate #54. CONTRACT USAGE RULES enforce: (1) Use contract.serviceFile exactly (prevents "project.service" vs "projects.service"), (2) Use contract.function exactly (prevents "getUserProfileData" vs "getUserProfile"), (3) Match contract.params structure (prevents positional args when expecting objects), (4) List endpoints use options objects (prevents 4+ positional params). Examples show correct vs wrong patterns for auth, lists, uploads. Added "Why This Prevents Foundry v33 Issues" explanation linking each CRIT issue to contract field. Gate #54 runs first in Final Phase 3 Gates (catches violations before other checks). Cross-validates with Agent 6 v51 (which documents contract usage in implementation plan) and Agent 7 v47 (which validates with Gate #54). Result: Routes cannot be implemented without consulting serviceMap. |
| v21 | 2026-01-28 | **MACHINE-READABLE CONTRACTS:** Contract parsing integration. Agent versions updated: Agent 2 v27->v25 (architectural-decisions.json), Agent 4 v35.1->v36 (service-contracts.json), Agent 5 v32->v33 (routes-pages-manifest.json), Agent 6 v49->v50 (Pattern 83 contract parsing), Agent 7 v45->v46 (Gate #53 contract validation checks 7-9). Added PHASE 0.5: CONTRACT PARSING (parse JSON contracts AFTER Gate #53 validation, BEFORE scaffolding). Builds internal maps: serviceMap (endpoint->contract), pageMap (route->page metadata), decisions (architectural choices). Cross-validates: page API dependencies exist in service contracts. Eliminates interpretation errors: function names exact, route paths exact, config values explicit (15m not "short"). Prevents 50-60% of cross-document consistency issues. Usage: Phase 2 services use serviceMap, Phase 3 routes use serviceMap, Phase 7 pages use pageMap + serviceMap, all phases use decisions for configuration. Expected: Zero "getUserProfile" -> "getUserProfileData" naming drift, zero pages before APIs, zero implicit defaults; Hygiene Gate: PASS |
| v20 | 2026-01 | **SPEC STACK INTEGRITY:** Pre-flight specification validation before code generation. Agent versions updated: Agent 6 v49 (Patterns 80-82), Agent 7 v45 (Gate #53 spec-stack validator). Added PHASE 0.0: SPEC STACK VALIDATION (validates specs BEFORE Phase 0 file creation). Gate #53 checks: ASCII-only encoding (no mojibake/emoji), no localhost references (must use 127.0.0.1/0.0.0.0), constitution inheritance format (non-versioned), Document End versions match filenames, cross-reference consistency (Agent 6 v49, Agent 7 v45, Agent 8 v41), Assumption Register presence. Constitution reference updated to non-versioned format (Agent 0 v4.5 compliance). Removed mojibake encoding: replaced all emoji with ASCII equivalents ([OK], [X], [WARN]). Fixed localhost references throughout (now 127.0.0.1 for dev proxy). Meta-protection: validates specification stack internal consistency before Claude Code reads them. Completes prevention-first framework: spec validation (Phase 0.0) -> file creation (Phase 0.1-0.5) -> progressive gates (53 gates) -> deployment. Expected: Spec stack passes validation, eliminating all spec drift failures. Foundry v32 impact: Prevents 23 issues caused by inconsistent specifications; Hygiene Gate: PASS |
| v19 | 2026-01 | **REVOLUTIONARY:** Prevention-first architecture - generate perfect code first time. Agent versions updated: Agent 6 v49->v49 (exact templates), Agent 7 v44->v45 (52 verification scripts +4 gates). Added PHASE 0: PRE-FLIGHT (create 5 mandatory files BEFORE Phase 1). Added AUTO_RUN_AGENT_8 configuration (default: false - prevention over detection). Added progressive verification (gates run AFTER each file/resource, not at phase end). Added exact templates (copy-paste, zero interpretation). Added explicit checklists (route paths, port consistency, endpoint coverage). New gates: verify-replit-deployment.sh, verify-endpoint-paths.sh, verify-dev-script-concurrent.sh, verify-port-consistency.sh. Enhanced verify-vite-config.sh (watch config, host binding). Phase 0 prevents 8 CRITICAL issues (missing .replit, port mismatches, dev script). Progressive verification catches issues immediately. Expected: 0 issues before Agent 8 runs (vs 23 in Foundry v32). Foundry v32 lessons: gates exist but weren't enforced -> v19 enforces at generation time; Hygiene Gate: PASS |
| v18 | 2026-01 | **TRANSFORMATIVE:** Concurrent execution + Agent 8 auto-fix integration. Agent versions updated: Agent 7 v42.1->v43 (48 verification scripts, +20 from Agent 8), Agent 8 v39->v40 (JSON output, auto-fix metadata). Added CONCURRENT_EXECUTION configuration with 3-thread strategy. Added AUTO_FIX_MODE with iterative Agent 8 loop (max 3 iterations). Thread orchestration: Thread A (Services->Routes), Thread B (Database), Thread C (Components->Pages) run parallel after Phase 1. Synchronization point before Phase 6 (all threads complete). Agent 8 runs AFTER Phase 8 with full codebase. Auto-fix loop: Audit->Parse->Fix->Re-audit until issues=0 or max iterations. Quality target: 0 issues (99.5% prevention via 48 scripts + auto-fix). Expected speedup: 25% faster builds via concurrency; Hygiene Gate: PASS |
| v17 | 2026-01 | **TRANSFORMATIVE:** Service-first architecture integration. Agent versions updated: Agent 4 v32->v35.1, Agent 6 v48->v49, Agent 7 v33->v42, Agent 8 v36->v39. Added Step 0.6 (Service Contract Validation) in Phase 0. Services implemented BEFORE routes (Phase 2 -> Phase 3). Added 4 new verification scripts (verify-route-service-contract.sh, verify-service-stubs.sh, verify-pagination.sh, verify-mandatory-files.sh). Service contracts from Agent 4 Section 6 validated pre-implementation. BaseService abstract class enforces pagination. Dynamic file manifest from Agents 3-5 specs. Quality target: 0-1 issues (96% reduction from 27). Prevents Foundry v31 root causes: route-service coordination (59%), stubs (11%), pagination (22%), missing files (4%); Hygiene Gate: PASS |
| v16 | 2026-01 | **CRITICAL:** Code completeness update. Agent versions updated: Agent 2 v26->v27, Agent 4 v31->v32, Agent 6 v38->v39, Agent 7 v32->v33. Added 4 new verification scripts (verify-no-placeholders.sh, verify-schema-count.sh, verify-transactions.sh, verify-navigation-components.sh). Absolute TODO prohibition. Route-to-service wiring mandatory. Exact count verification (not minimum). HTTP-only cookie implementation. Schema manifest. Transaction requirements. Navigation components. Quality target: <3 issues (was 7-15); Hygiene Gate: PASS |
| v15 | 2026-01 | Defect prevention update. Mandatory files 7->10. ADR compliance & file manifest verification. Logging standards |

---

## CONFIGURATION

**[CRITICAL]** This section controls build behavior. Read carefully.

---

### VERIFICATION GATES: ALWAYS ENABLED (CANNOT BE DISABLED)

```
VERIFICATION_GATES = ALWAYS  # NON-NEGOTIABLE
```

**What This Controls:**
- ? Phase 0.0: Gate #53 (spec stack validation)
- ? Phase 0.5: Contract parsing + validation
- ? Phase 1-8: ALL 48+ verification scripts (progressive gates)
- ? Gate #54: Contract compliance validation
- ? All verify-*.sh scripts after each file/phase

**Status:** MANDATORY - These are the prevention layer and MUST run

**Why These Cannot Be Disabled:**
- Gates prevent issues at generation time (prevention-first)
- Skipping gates results in 10-20 issues that require manual fixing
- Gates are 10x faster than debugging broken code
- Framework depends on gates for quality assurance

**[CRITICAL]** If Claude Code suggests skipping gates for any reason, REFUSE and insist gates run. Verification gates are NON-NEGOTIABLE.

---

### AUTO_FIX_MODE: Controls Agent 8 Auto-Fix Loop ONLY

```
AUTO_FIX_MODE = false  # DEFAULT - Prevention-first approach
```

**What This Controls (AND ONLY THIS):**
- ? Agent 8 comprehensive audit (runs when false, skips when false)
- ? Agent 8 auto-fix iteration loop (runs when true, skips when false)

**What This Does NOT Control:**
- ? Verification gates (ALWAYS run regardless of this setting)
- ? Gate #53, Gate #54 (ALWAYS run)
- ? Progressive verification scripts (ALWAYS run)
- ? Contract parsing Phase 0.5 (ALWAYS run)

**Options:**
- `false` (DEFAULT) - Prevention-first: Skip Agent 8, rely on gates
  - Faster builds (~3 min saved)
  - Expected: 0-3 issues if gates pass
  - Recommended for testing prevention-first approach
  
- `true` - Detection + auto-fix: Run Agent 8 after gates pass
  - Comprehensive audit (82 patterns)
  - Auto-fixes detected issues
  - Use as safety net
  - Expected: Iteration 1 finds 0-1 issues

---

### CONCURRENT_EXECUTION: Parallel vs Sequential Build

```
CONCURRENT_EXECUTION = true  # DEFAULT
```

**What This Controls:**
- Thread A: Services ? Routes (sequential within thread)
- Thread B: Database schema
- Thread C: Components ? Pages (sequential within thread)

**Options:**
- `true` (DEFAULT) - 25% faster builds via parallel execution
- `false` - Sequential execution (easier debugging)

---

### CRITICAL DISTINCTION: GATES vs AGENT 8

| Feature | Always Runs? | Controlled By | Can Skip? |
|---------|-------------|---------------|-----------|
| **Phase 0.0: Gate #53** | ? YES | ALWAYS | ? NO |
| **Phase 0.5: Contract parsing** | ? YES | ALWAYS | ? NO |
| **Gate #54: Contract compliance** | ? YES | ALWAYS | ? NO |
| **48+ verification scripts** | ? YES | ALWAYS | ? NO |
| **Progressive gates (all phases)** | ? YES | ALWAYS | ? NO |
| **Agent 8 audit loop** | ? NO | AUTO_FIX_MODE | ? YES |
| **Agent 8 auto-fix** | ? NO | AUTO_FIX_MODE | ? YES |

**[CRITICAL]** VERIFICATION GATES ARE NOT OPTIONAL. They are the framework's quality assurance layer and must run on every build.

---

### Current Workflow (CONCURRENT_EXECUTION=true, AUTO_FIX_MODE=false)

```
Phase 0.0: Gate #53 (spec validation) ? ALWAYS RUNS
  ?
Phase 0.5: Contract parsing + validation ? ALWAYS RUNS
  ?
Phase 0: Pre-Flight (5 files + verification) ? ALWAYS RUNS GATES
  ?
Phase 1: Foundation + progressive gates ? ALWAYS RUNS GATES
  ?
---CONCURRENT BLOCK---
  Thread A: Phase 2 (Services) + verify ? ALWAYS RUNS GATES
           Phase 3 (Routes) + Gate #54 ? ALWAYS RUNS GATES
  Thread B: Phase 4 (Database) + verify ? ALWAYS RUNS GATES
  Thread C: Phase 5 (Components) + verify ? ALWAYS RUNS GATES
           Phase 7 (Pages) + verify ? ALWAYS RUNS GATES
---END CONCURRENT BLOCK---
  ?
Phase 6: Auth & Middleware + verify ? ALWAYS RUNS GATES
  ?
Phase 8: Integration + final gates ? ALWAYS RUNS GATES
  ?
Agent 8: SKIPPED (AUTO_FIX_MODE=false)
  ?
Deploy (if all gates passed)
```

**Key Point:** ALL gates run. Only Agent 8 is skipped.

---

### What Happens If Gates Are Skipped (DON'T DO THIS)

**If verification gates don't run:**
- Import paths wrong (singular vs plural) ? MODULE_NOT_FOUND crashes
- Function signatures wrong ? Runtime type errors
- List endpoints wrong ? Pagination broken
- 10-20 issues in code ? Manual debugging required
- Build unusable

**If gates DO run:**
- Issues caught at generation time
- Fix once, continue
- 0-3 issues in final code
- Deploy immediately

**[CRITICAL]** Never skip gates. Prevention >> Detection.

---

### Phase 0: Pre-Flight Validation (MANDATORY - CREATE SCRIPTS FIRST)

**[CRITICAL]** Before generating ANY application code, you MUST create all verification scripts. These scripts prevent issues at generation time.

---

#### Step 0.1: Create Verification Infrastructure (BLOCKING)

**Create scripts/ directory:**
```bash
mkdir -p scripts
```

**[CRITICAL]** You must create ALL verification scripts below BEFORE proceeding to Step 0.2.

---

#### Step 0.2: Create Gate #54 - Contract Compliance (BLOCKING)

**File:** `scripts/verify-contract-compliance.sh`

```bash
#!/bin/bash
# Gate #54: verify-contract-compliance.sh - Validates routes match service-contracts.json

echo "=== Gate #54: Contract Compliance Validation ==="
echo ""

# Check if contracts exist
if [ ! -f "docs/service-contracts.json" ]; then
  echo "[X] FAIL - service-contracts.json not found in docs/"
  exit 1
fi

FAILED=0

# Check 1: Service file import paths
echo "Check 1: Import path compliance"
IMPORT_ERRORS=0

# Projects routes
if [ -f "server/routes/projects.routes.ts" ]; then
  if grep -q "from.*'../services/project\.service" server/routes/projects.routes.ts; then
    echo "[X] FAIL: projects.routes.ts imports 'project.service' - should be 'projects.service'"
    IMPORT_ERRORS=1
  fi
fi

# Sources routes
if [ -f "server/routes/sources.routes.ts" ]; then
  if grep -q "from.*'../services/source\.service" server/routes/sources.routes.ts; then
    echo "[X] FAIL: sources.routes.ts imports 'source.service' - should be 'sources.service'"
    IMPORT_ERRORS=1
  fi
fi

# Datasets routes
if [ -f "server/routes/datasets.routes.ts" ]; then
  if grep -q "from.*'../services/dataset\.service" server/routes/datasets.routes.ts; then
    echo "[X] FAIL: datasets.routes.ts imports 'dataset.service' - should be 'datasets.service'"
    IMPORT_ERRORS=1
  fi
fi

# Integrations routes
if [ -f "server/routes/integrations.routes.ts" ]; then
  if grep -q "from.*'../services/integration\.service" server/routes/integrations.routes.ts; then
    echo "[X] FAIL: integrations.routes.ts imports 'integration.service' - should be 'integrations.service'"
    IMPORT_ERRORS=1
  fi
fi

# Organizations routes
if [ -f "server/routes/organizations.routes.ts" ]; then
  if grep -q "from.*'../services/organization\.service" server/routes/organizations.routes.ts; then
    echo "[X] FAIL: organizations.routes.ts imports 'organization.service' - should be 'organizations.service'"
    IMPORT_ERRORS=1
  fi
fi

if [ $IMPORT_ERRORS -eq 0 ]; then
  echo "[OK] PASS - All import paths correct"
else
  FAILED=1
fi

echo ""

# Check 2: Function signature patterns
echo "Check 2: Function signature patterns"
SIGNATURE_ERRORS=0

if [ -f "server/routes/auth.routes.ts" ]; then
  if grep -q "AuthService\.login(email, password)" server/routes/auth.routes.ts; then
    echo "[X] FAIL: auth login passes positional args - should pass { email, password }"
    SIGNATURE_ERRORS=1
  fi
  if grep -q "AuthService\.forgotPassword(email)" server/routes/auth.routes.ts; then
    echo "[X] FAIL: auth forgotPassword passes string - should pass { email }"
    SIGNATURE_ERRORS=1
  fi
  if grep -q "AuthService\.resetPassword(token, newPassword)" server/routes/auth.routes.ts; then
    echo "[X] FAIL: auth resetPassword passes positional args - should pass { token, newPassword }"
    SIGNATURE_ERRORS=1
  fi
fi

if [ $SIGNATURE_ERRORS -eq 0 ]; then
  echo "[OK] PASS"
else
  FAILED=1
fi

echo ""

# Check 3: List endpoint patterns
echo "Check 3: List endpoint patterns"
LIST_ERRORS=0

for route_file in server/routes/*.routes.ts; do
  if [ -f "$route_file" ]; then
    if grep -qE "\.(list[A-Z][a-zA-Z]+)\([^)]*,[^)]*,[^)]*,[^)]*\)" "$route_file"; then
      echo "[X] FAIL: $(basename $route_file) has list* call with 4+ positional params"
      LIST_ERRORS=1
      break
    fi
  fi
done

if [ $LIST_ERRORS -eq 0 ]; then
  echo "[OK] PASS"
else
  FAILED=1
fi

echo ""
echo "=========================================="

if [ $FAILED -eq 0 ]; then
  echo "[OK] Contract compliance validation PASSED"
  exit 0
else
  echo "[X] Contract compliance validation FAILED"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-contract-compliance.sh`

---

#### Step 0.3: Create Route-Service Contract Verifier (BLOCKING)

**File:** `scripts/verify-route-service-contract.sh`

```bash
#!/bin/bash
# verify-route-service-contract.sh - Validates routes call existing service functions

echo "=== Route-Service Contract Verification ==="

FAILED=0

# Check that route files import from correct service files
echo "Checking route imports..."
for route_file in server/routes/*.routes.ts; do
  if [ ! -f "$route_file" ]; then continue; fi
  
  route_name=$(basename "$route_file" .routes.ts)
  service_file="server/services/${route_name}.service.ts"
  
  # Check if corresponding service exists
  if [ ! -f "$service_file" ]; then
    echo "[X] FAIL: $route_file exists but $service_file does not"
    FAILED=1
  fi
done

if [ $FAILED -eq 0 ]; then
  echo "[OK] PASS - All routes have corresponding services"
  exit 0
else
  echo "[X] FAIL - Some routes missing services"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-route-service-contract.sh`

---

#### Step 0.4: Create Endpoint Count Verifier (BLOCKING)

**File:** `scripts/verify-endpoint-count.sh`

```bash
#!/bin/bash
# verify-endpoint-count.sh - Validates all endpoints from contracts are implemented

echo "=== Endpoint Count Verification ==="

if [ ! -f "docs/service-contracts.json" ]; then
  echo "[X] FAIL - service-contracts.json not found"
  exit 1
fi

# Count expected endpoints from contract
EXPECTED=$(grep -o '"method"' docs/service-contracts.json | wc -l)

# Count implemented routes
IMPLEMENTED=$(grep -r "router\." server/routes/ | grep -E "\.(get|post|put|patch|delete)\(" | wc -l)

echo "Expected endpoints: $EXPECTED"
echo "Implemented routes: $IMPLEMENTED"

if [ "$IMPLEMENTED" -eq "$EXPECTED" ]; then
  echo "[OK] PASS - Endpoint count matches"
  exit 0
else
  echo "[X] FAIL - Endpoint count mismatch"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-endpoint-count.sh`

---

#### Step 0.5: Create Endpoint Path Verifier (BLOCKING)

**File:** `scripts/verify-endpoint-paths.sh`

```bash
#!/bin/bash
# verify-endpoint-paths.sh - Validates endpoint paths match specs exactly

echo "=== Endpoint Path Verification ==="

if [ ! -f "docs/04-API-CONTRACT.md" ]; then
  echo "[X] FAIL - 04-API-CONTRACT.md not found"
  exit 1
fi

FAILED=0

# Extract paths from spec (simplified check)
echo "Checking for common path mistakes..."

# Check routes don't simplify paths
if grep -r "router\..*('/api/invitations'" server/routes/ 2>/dev/null; then
  echo "[X] FAIL: Found simplified /api/invitations (should include :orgId)"
  FAILED=1
fi

if grep -r "router\..*('/api/process'" server/routes/ 2>/dev/null; then
  echo "[X] FAIL: Found simplified /api/process (should include :projectId)"
  FAILED=1
fi

if [ $FAILED -eq 0 ]; then
  echo "[OK] PASS - No simplified paths detected"
  exit 0
else
  echo "[X] FAIL - Found simplified paths"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-endpoint-paths.sh`

---

#### Step 0.6: Create Zod Coverage Verifier (BLOCKING)

**File:** `scripts/verify-zod-coverage.sh`

```bash
#!/bin/bash
# verify-zod-coverage.sh - Validates all POST/PUT/PATCH routes use Zod validation

echo "=== Zod Validation Coverage ==="

FAILED=0
MISSING=0

for route_file in server/routes/*.routes.ts; do
  if [ ! -f "$route_file" ]; then continue; fi
  
  # Count POST/PUT/PATCH routes
  MUTATION_ROUTES=$(grep -E "router\.(post|put|patch)" "$route_file" | wc -l)
  
  # Count validateBody usages
  VALIDATED=$(grep "validateBody" "$route_file" | wc -l)
  
  if [ $MUTATION_ROUTES -gt $VALIDATED ]; then
    echo "[X] $(basename $route_file): $MUTATION_ROUTES mutations but only $VALIDATED validated"
    MISSING=$((MISSING + MUTATION_ROUTES - VALIDATED))
    FAILED=1
  fi
done

if [ $FAILED -eq 0 ]; then
  echo "[OK] PASS - All mutation routes validated"
  exit 0
else
  echo "[X] FAIL - $MISSING routes missing Zod validation"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-zod-coverage.sh`

---

#### Step 0.7: Create Additional Critical Verifiers (BLOCKING)

**File:** `scripts/verify-no-sensitive-logs.sh`

```bash
#!/bin/bash
# verify-no-sensitive-logs.sh - Check for password/token logging

echo "=== Sensitive Data in Logs Check ==="

FAILED=0

if grep -r "console\.log.*password" server/ 2>/dev/null; then
  echo "[X] FAIL: Found password in console.log"
  FAILED=1
fi

if grep -r "console\.log.*token" server/ 2>/dev/null; then
  echo "[X] FAIL: Found token in console.log"
  FAILED=1
fi

if [ $FAILED -eq 0 ]; then
  echo "[OK] PASS - No sensitive data logged"
  exit 0
else
  echo "[X] FAIL - Sensitive data found in logs"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-no-sensitive-logs.sh`

---

**File:** `scripts/verify-cors-config.sh`

```bash
#!/bin/bash
# verify-cors-config.sh - Validate CORS configuration

echo "=== CORS Configuration Check ==="

if [ ! -f "server/index.ts" ]; then
  echo "[X] FAIL - server/index.ts not found"
  exit 1
fi

if grep -q "cors()" server/index.ts; then
  echo "[OK] PASS - CORS configured"
  exit 0
else
  echo "[X] FAIL - CORS not configured"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-cors-config.sh`

---

**File:** `scripts/verify-rate-limiting.sh`

```bash
#!/bin/bash
# verify-rate-limiting.sh - Validate rate limiting exists

echo "=== Rate Limiting Check ==="

if [ ! -f "server/middleware/rateLimiter.ts" ]; then
  echo "[X] FAIL - rateLimiter.ts not found"
  exit 1
fi

if grep -q "rateLimit" server/middleware/rateLimiter.ts; then
  echo "[OK] PASS - Rate limiting configured"
  exit 0
else
  echo "[X] FAIL - Rate limiting not configured"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-rate-limiting.sh`


---

#### Step 0.7a: Create Response Envelope Verifier (BLOCKING)

**File:** `scripts/verify-response-envelope.sh`

```bash
#!/bin/bash
# verify-response-envelope.sh - Validates response format matches API contract

echo "=== Response Envelope Format Verification ==="

FAILED=0

# Check for wrong envelope format: { success: true, data: ... }
echo "Checking for incorrect envelope format..."
WRONG_FORMAT=$(grep -r "success: true, data:" server/routes/ 2>/dev/null | wc -l)

if [ $WRONG_FORMAT -gt 0 ]; then
  echo "[X] FAIL: Found $WRONG_FORMAT responses using { success, data } format"
  echo "    API contract requires { data, meta: { timestamp } } format"
  FAILED=1
else
  echo "[OK] PASS - No incorrect success field found"
fi

# Check for missing meta.timestamp
echo "Checking for meta.timestamp presence..."
if grep -r "res\.json(" server/routes/ | grep -v "meta.*timestamp" | grep -q "res\.json"; then
  echo "[X] FAIL: Found responses without meta.timestamp"
  FAILED=1
else
  echo "[OK] PASS - Response helpers appear to include meta"
fi

if [ $FAILED -eq 0 ]; then
  echo "[OK] Response envelope format correct"
  exit 0
else
  echo "[X] Response envelope format violations found"
  echo "    Create server/utils/response.ts with sendSuccess/sendCreated helpers"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-response-envelope.sh`

---

#### Step 0.7b: Create RequireIntParam Verifier (BLOCKING)

**File:** `scripts/verify-require-int-param.sh`

```bash
#!/bin/bash
# verify-require-int-param.sh - Validates parseInt usage follows utility pattern

echo "=== RequireIntParam Usage Verification ==="

FAILED=0

# Check for direct parseInt on route params
DIRECT_PARSEINT=$(grep -r "parseInt(req\.params\." server/routes/ 2>/dev/null | wc -l)

if [ $DIRECT_PARSEINT -gt 0 ]; then
  echo "[X] FAIL: Found $DIRECT_PARSEINT direct parseInt(req.params.*) calls"
  echo "    API contract requires requireIntParam() utility for validation"
  FAILED=1
else
  echo "[OK] PASS - No direct parseInt usage found"
fi

# Check that requireIntParam utility exists
if [ ! -f "server/utils/validation.ts" ] || ! grep -q "requireIntParam" server/utils/validation.ts; then
  echo "[X] FAIL: requireIntParam utility not found in server/utils/validation.ts"
  FAILED=1
else
  echo "[OK] PASS - requireIntParam utility exists"
fi

if [ $FAILED -eq 0 ]; then
  echo "[OK] RequireIntParam usage correct"
  exit 0
else
  echo "[X] RequireIntParam violations found"
  echo "    Create requireIntParam in server/utils/validation.ts"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-require-int-param.sh`

---

#### Step 0.7c: Create Transaction Verifier (BLOCKING)

**File:** `scripts/verify-transactions.sh`

```bash
#!/bin/bash
# verify-transactions.sh - Validates multi-table operations use transactions

echo "=== Transaction Usage Verification ==="

FAILED=0

# Check registration for transaction wrapper
if [ -f "server/services/auth.service.ts" ]; then
  echo "Checking auth.service.ts registration..."
  if ! grep -A 20 "async function register" server/services/auth.service.ts | grep -q "db\.transaction"; then
    echo "[X] FAIL: register() creates org + user without transaction"
    FAILED=1
  else
    echo "[OK] PASS - register() uses transaction"
  fi
fi

# Check project delete for transaction wrapper
if [ -f "server/services/projects.service.ts" ]; then
  echo "Checking projects.service.ts deleteProject..."
  if ! grep -A 30 "deleteProject" server/services/projects.service.ts | grep -q "db\.transaction"; then
    echo "[X] FAIL: deleteProject() cascades without transaction"
    FAILED=1
  else
    echo "[OK] PASS - deleteProject() uses transaction"
  fi
fi

# Check source delete for transaction wrapper
if [ -f "server/services/sources.service.ts" ]; then
  echo "Checking sources.service.ts deleteSource..."
  if ! grep -A 20 "deleteSource" server/sources.service.ts 2>/dev/null | grep -q "db\.transaction"; then
    echo "[WARN] deleteSource() may need transaction (not blocking)"
  fi
fi

if [ $FAILED -eq 0 ]; then
  echo "[OK] Critical transactions present"
  exit 0
else
  echo "[X] Transaction violations found"
  echo "    Wrap multi-table operations in db.transaction()"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-transactions.sh`

---

#### Step 0.7d: Create ErrorBoundary Verifier (BLOCKING)

**File:** `scripts/verify-error-boundary.sh`

```bash
#!/bin/bash
# verify-error-boundary.sh - Validates React ErrorBoundary exists and is used

echo "=== ErrorBoundary Verification ==="

FAILED=0

# Check ErrorBoundary component exists
if [ ! -f "client/src/components/ErrorBoundary.tsx" ]; then
  echo "[X] FAIL: ErrorBoundary.tsx component not found"
  FAILED=1
else
  echo "[OK] PASS - ErrorBoundary component exists"
  
  # Check it has componentDidCatch
  if ! grep -q "componentDidCatch" client/src/components/ErrorBoundary.tsx; then
    echo "[X] FAIL: ErrorBoundary missing componentDidCatch"
    FAILED=1
  else
    echo "[OK] PASS - ErrorBoundary has componentDidCatch"
  fi
fi

# Check ErrorBoundary is used in main.tsx or App.tsx
if ! grep -q "ErrorBoundary" client/src/main.tsx && ! grep -q "ErrorBoundary" client/src/App.tsx; then
  echo "[X] FAIL: ErrorBoundary not used in main.tsx or App.tsx"
  FAILED=1
else
  echo "[OK] PASS - ErrorBoundary is used"
fi

if [ $FAILED -eq 0 ]; then
  echo "[OK] ErrorBoundary properly configured"
  exit 0
else
  echo "[X] ErrorBoundary violations found"
  echo "    Create ErrorBoundary and wrap app"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-error-boundary.sh`

---

#### Step 0.7e: Create Math.random Detector (BLOCKING)

**File:** `scripts/verify-no-math-random.sh`

```bash
#!/bin/bash
# verify-no-math-random.sh - Detects Math.random() in server code

echo "=== Math.random() Detection ==="

FAILED=0

# Check server code for Math.random
MATH_RANDOM=$(grep -r "Math\.random()" server/ 2>/dev/null | wc -l)

if [ $MATH_RANDOM -gt 0 ]; then
  echo "[X] FAIL: Found $MATH_RANDOM Math.random() calls in server code"
  echo "    Use crypto.randomBytes() for server-side randomness"
  grep -rn "Math\.random()" server/ 2>/dev/null
  FAILED=1
else
  echo "[OK] PASS - No Math.random() in server code"
fi

if [ $FAILED -eq 0 ]; then
  echo "[OK] No insecure random usage"
  exit 0
else
  echo "[X] Math.random() violations found"
  echo "    Replace with crypto.randomBytes()"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-no-math-random.sh`

---

#### Step 0.7f: Create Transaction Boundaries Verifier (BLOCKING)

**File:** `scripts/verify-transaction-boundaries.sh`

```bash
#!/bin/bash
# verify-transaction-boundaries.sh - Validates soft delete cascades use transactions

echo "=== Transaction Boundaries Verification ==="

FAILED=0

# Check all soft delete functions for transaction wrappers
echo "Checking soft delete cascade operations..."

for service_file in server/services/*.service.ts; do
  if [ -f "$service_file" ]; then
    service_name=$(basename "$service_file" .service.ts)
    
    # Look for delete functions that update multiple tables
    if grep -q "deletedAt.*new Date()" "$service_file"; then
      # Check if there are multiple update calls
      DELETE_FUNC=$(grep -A 50 "delete.*function\|async.*delete" "$service_file" | head -n 50)
      UPDATE_COUNT=$(echo "$DELETE_FUNC" | grep -c "\.update(")
      
      if [ $UPDATE_COUNT -gt 1 ]; then
        # Multiple updates - should have transaction
        if ! echo "$DELETE_FUNC" | grep -q "db\.transaction"; then
          echo "[X] FAIL: $service_name has $UPDATE_COUNT updates without transaction"
          FAILED=1
        fi
      fi
    fi
  fi
done

if [ $FAILED -eq 0 ]; then
  echo "[OK] PASS - Soft delete cascades use transactions"
  exit 0
else
  echo "[X] Transaction boundary violations found"
  echo "    Wrap cascade deletes in db.transaction()"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-transaction-boundaries.sh`

---

#### Step 0.7g: Create Enhanced Zod Schema Verifier (BLOCKING)

**File:** `scripts/verify-zod-schemas-enhanced.sh`

```bash
#!/bin/bash
# verify-zod-schemas-enhanced.sh - Validates Zod schema strength

echo "=== Enhanced Zod Schema Verification ==="

FAILED=0

# Check password validation strength
echo "Checking password validation..."
if grep -r "password.*z\.string()\." server/routes/auth.routes.ts | grep -q "min(8)"; then
  # Has min(8), check for complexity regex
  if ! grep -A 2 "password.*z\.string()\." server/routes/auth.routes.ts | grep -q "regex"; then
    echo "[X] FAIL: Password validation missing complexity requirements"
    echo "    Spec requires uppercase, lowercase, number"
    FAILED=1
  else
    echo "[OK] PASS - Password has complexity validation"
  fi
fi

# Check role validation uses enum
echo "Checking role validation..."
if grep -r "role.*z\.string()" server/routes/organizations.routes.ts 2>/dev/null; then
  echo "[X] FAIL: Role uses z.string() instead of z.enum()"
  echo "    Should use z.enum(['owner', 'member'])"
  FAILED=1
else
  echo "[OK] PASS - Role validation correct"
fi

if [ $FAILED -eq 0 ]; then
  echo "[OK] Zod schemas sufficiently strict"
  exit 0
else
  echo "[X] Zod schema violations found"
  echo "    Strengthen password and role validation"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-zod-schemas-enhanced.sh`

---

#### Step 0.7h: Create Package.json Verifier (BLOCKING)

**File:** `scripts/verify-package-json.sh`

```bash
#!/bin/bash
# verify-package-json.sh - Validates package.json scripts have required flags

echo "=== Package.json Scripts Verification ==="

FAILED=0

# Check for drizzle-kit --force flags
echo "Checking drizzle-kit scripts..."
if ! grep -q ""db:push".*--force" package.json; then
  echo "[X] FAIL: db:push missing --force flag"
  FAILED=1
else
  echo "[OK] PASS - db:push has --force"
fi

if ! grep -q ""db:generate".*--force" package.json; then
  echo "[X] FAIL: db:generate missing --force flag"
  FAILED=1
else
  echo "[OK] PASS - db:generate has --force"
fi

if [ $FAILED -eq 0 ]; then
  echo "[OK] Package.json scripts correct"
  exit 0
else
  echo "[X] Package.json violations found"
  echo "    Add --force to drizzle-kit commands"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-package-json.sh`

---

#### Step 0.7i: Create Enhanced CORS Config Verifier (BLOCKING)

**File:** `scripts/verify-cors-config-enhanced.sh`

```bash
#!/bin/bash
# verify-cors-config-enhanced.sh - Validates CORS not using wildcard

echo "=== Enhanced CORS Configuration Verification ==="

FAILED=0

if [ ! -f "server/index.ts" ]; then
  echo "[X] FAIL - server/index.ts not found"
  exit 1
fi

# Check for wildcard CORS
if grep -q "cors()" server/index.ts && ! grep -A 3 "cors(" server/index.ts | grep -q "origin:"; then
  echo "[X] FAIL: CORS uses wildcard (no origin restriction)"
  echo "    Should use { origin: process.env.APP_URL || '*', credentials: true }"
  FAILED=1
else
  echo "[OK] PASS - CORS has origin configuration"
fi

if [ $FAILED -eq 0 ]; then
  echo "[OK] CORS properly configured"
  exit 0
else
  echo "[X] CORS configuration violations found"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-cors-config-enhanced.sh`

---

#### Step 0.7j: Create Multi-Tenant Isolation Verifier (BLOCKING)

**File:** `scripts/verify-multi-tenant-isolation.sh`

```bash
#!/bin/bash
# verify-multi-tenant-isolation.sh - Validates organization access control

echo "=== Multi-Tenant Data Isolation Verification ==="

FAILED=0

# Check organization routes validate ownership
if [ -f "server/routes/organizations.routes.ts" ]; then
  echo "Checking organization route access control..."
  
  # Look for organizationId validation
  if ! grep -q "req\.user.*organizationId.*===.*organizationId" server/routes/organizations.routes.ts &&      ! grep -q "organizationId.*!==.*req\.user" server/routes/organizations.routes.ts; then
    echo "[X] FAIL: Organization routes don't validate user belongs to org"
    echo "    Add check: if (organizationId !== req.user.organizationId) throw error"
    FAILED=1
  else
    echo "[OK] PASS - Organization access validated"
  fi
fi

if [ $FAILED -eq 0 ]; then
  echo "[OK] Multi-tenant isolation properly enforced"
  exit 0
else
  echo "[X] Multi-tenant isolation violations found"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-multi-tenant-isolation.sh`

---

#### Step 0.7k: Create Health Check Schema Verifier (BLOCKING)

**File:** `scripts/verify-health-check-schema.sh`

```bash
#!/bin/bash
# verify-health-check-schema.sh - Validates health check response format

echo "=== Health Check Schema Verification ==="

FAILED=0

if [ ! -f "server/index.ts" ]; then
  echo "[X] FAIL - server/index.ts not found"
  exit 1
fi

# Check health check includes version
echo "Checking health check response format..."
if ! grep -A 10 "/api/health" server/index.ts | grep -q "version:"; then
  echo "[X] FAIL: Health check missing version field"
  FAILED=1
else
  echo "[OK] PASS - Health check has version"
fi

# Check for checks object wrapper
if ! grep -A 10 "/api/health" server/index.ts | grep -q "checks:"; then
  echo "[X] FAIL: Health check missing checks object"
  FAILED=1
else
  echo "[OK] PASS - Health check has checks wrapper"
fi

if [ $FAILED -eq 0 ]; then
  echo "[OK] Health check schema correct"
  exit 0
else
  echo "[X] Health check schema violations found"
  echo "    Add version and checks fields"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-health-check-schema.sh`

---

#### Step 0.7l: Create Status Codes Verifier (BLOCKING)

**File:** `scripts/verify-status-codes.sh`

```bash
#!/bin/bash
# verify-status-codes.sh - Validates HTTP status codes match API contract

echo "=== Status Codes Verification ==="

FAILED=0

if [ -f "server/routes/auth.routes.ts" ]; then
  echo "Checking auth endpoint status codes..."
  
  # Check forgot-password returns 204
  if grep -A 5 "forgot-password" server/routes/auth.routes.ts | grep -q "res\.json"; then
    echo "[X] FAIL: forgot-password returns 200, should be 204 No Content"
    FAILED=1
  fi
  
  # Check reset-password returns 204
  if grep -A 5 "reset-password.*async" server/routes/auth.routes.ts | grep -q "res\.json"; then
    echo "[X] FAIL: reset-password returns 200, should be 204 No Content"
    FAILED=1
  fi
  
  # Check change-password returns 204
  if grep -A 5 "change-password" server/routes/auth.routes.ts | grep -q "res\.json"; then
    echo "[X] FAIL: change-password returns 200, should be 204 No Content"
    FAILED=1
  fi
fi

if [ $FAILED -eq 0 ]; then
  echo "[OK] Status codes correct"
  exit 0
else
  echo "[X] Status code violations found"
  echo "    Change to res.status(204).send()"
  exit 1
fi
```

**After creating:** `chmod +x scripts/verify-status-codes.sh`


---

#### Step 0.8: Verify Script Infrastructure (BLOCKING)

**Test that all scripts were created:**

```bash
echo "Verifying script infrastructure..."
REQUIRED_SCRIPTS=(
  "verify-spec-freeze.sh"
  "verify-contract-compliance.sh"
  "verify-route-service-contract.sh"
  "verify-endpoint-count.sh"
  "verify-endpoint-paths.sh"
  "verify-zod-coverage.sh"
  "verify-no-sensitive-logs.sh"
  "verify-cors-config.sh"
  "verify-rate-limiting.sh"
  "verify-response-envelope.sh"
  "verify-require-int-param.sh"
  "verify-transactions.sh"
  "verify-error-boundary.sh"
  "verify-no-math-random.sh"
  "verify-transaction-boundaries.sh"
  "verify-zod-schemas-enhanced.sh"
  "verify-package-json.sh"
  "verify-cors-config-enhanced.sh"
  "verify-multi-tenant-isolation.sh"
  "verify-health-check-schema.sh"
  "verify-status-codes.sh"
  "verify-no-implicit-defaults.sh"
  "verify-zero-console-noise.sh"
)

MISSING=0
for script in "${REQUIRED_SCRIPTS[@]}"; do
  if [ ! -f "scripts/$script" ]; then
    echo "[X] Missing: scripts/$script"
    MISSING=$((MISSING + 1))
  else
    echo "[OK] Found: scripts/$script"
  fi
done

if [ $MISSING -gt 0 ]; then
  echo ""
  echo "[X] BLOCKING: $MISSING verification scripts missing"
  echo "Cannot proceed to Phase 1 until all scripts exist"
  exit 1
else
  echo ""
  echo "[OK] All verification scripts created"
  echo "Ready to proceed to Phase 1"
fi
```

**[BLOCKING]** Do NOT proceed to Phase 1 until the above verification passes.

---

#### Step 0.9: Create Standard Infrastructure Files

Now create the standard pre-flight files:

**Files to create:**
- `.replit`
- `package.json`
- `.env.example`
- `.gitignore`
- `tsconfig.json`

(Continue with existing Phase 0 file creation logic...)

---

#### Phase 0 Final Gate (BLOCKING)

**Before proceeding to Phase 1, verify:**

```bash
# All scripts exist
ls -la scripts/*.sh

# All scripts executable
chmod +x scripts/*.sh

# Standard files created
ls -la .replit package.json tsconfig.json
```

**[CRITICAL]** If ANY verification script is missing, STOP and create it before Phase 1.

---

### Step 0.0a: Create Spec Freeze Hash (FIRST STEP)

**Purpose:** Lock specification stack to prevent mid-build mutation

**Why Critical:** Prevents accidental spec edits, tool corruption, or version control conflicts from causing late-phase inconsistencies during build.

**Task:** Create `.artifacts/` directory and `scripts/verify-spec-freeze.sh` with hash computation logic

**Script to Create:**

```bash
#!/bin/bash
# verify-spec-freeze.sh - Prevents spec mutation during build

echo "=== Spec Freeze Hash Validation ==="

SPEC_HASH_FILE=".artifacts/spec-hash.txt"
FAILED=0

# Compute hash of all spec files in deterministic order
compute_spec_hash() {
  # Hash only the files listed in REQUIRED_FILES (from Stack Manifest)
  # This prevents hash changes from unrelated .md files
  REQUIRED_FILES=(
    "00-STACK-MANIFEST.md"
    "agent-0-constitution-v4.5.md"
    "agent-1-product-definition-v19.md"
    "agent-2-system-architecture-v25.md"
    "agent-3-data-modeling-v22.md"
    "agent-4-api-contract-v37.md"
    "agent-5-ui-specification-v34.md"
    "agent-6-implementation-orchestrator-v52.md"
    "agent-7-qa-deployment-v48.2.md"
    "agent-8-code-review-v41.md"
    "claude-code-master-build-prompt.md"
  )
  
  # Concatenate files in deterministic order and hash
  for file in "${REQUIRED_FILES[@]}"; do
    if [ -f "$file" ]; then
      cat "$file"
    else
      echo "[WARN] $file not found (will affect hash)"
    fi
  done | sha256sum | awk '{print $1}'
}

# Create .artifacts directory if needed
if [ ! -d ".artifacts" ]; then
  mkdir -p .artifacts
  echo "[INFO] Created .artifacts directory"
fi

# Phase 0.0a: Compute and store initial hash
if [ "$1" = "--compute" ]; then
  HASH=$(compute_spec_hash)
  echo "$HASH" > "$SPEC_HASH_FILE"
  echo "[OK] Spec hash computed and stored: $HASH"
  echo ""
  echo "Spec stack frozen. Any modification to spec files will cause Phase 8 verification to fail."
  exit 0
fi

# Phase 8: Verify hash hasn't changed
if [ ! -f "$SPEC_HASH_FILE" ]; then
  echo "[X] FAIL - No spec hash found (run with --compute in Phase 0.0a)"
  exit 1
fi

ORIGINAL_HASH=$(cat "$SPEC_HASH_FILE")
CURRENT_HASH=$(compute_spec_hash)

echo "Original hash (Phase 0.0a): $ORIGINAL_HASH"
echo "Current hash (Phase 8):     $CURRENT_HASH"
echo ""

if [ "$ORIGINAL_HASH" != "$CURRENT_HASH" ]; then
  echo "[X] FAIL - Spec stack modified during build!"
  echo ""
  echo "CRITICAL: One or more specification files were modified after Phase 0.0a."
  echo "This causes late-phase inconsistencies."
  echo ""
  echo "POSSIBLE CAUSES:"
  echo "1. Accidental file edit during build"
  echo "2. Tool auto-save or auto-format"
  echo "3. Version control conflict"
  echo ""
  echo "ACTION REQUIRED:"
  echo "1. Restore original spec files from version control"
  echo "2. Re-run build from Phase 0"
  exit 1
else
  echo "[OK] PASS - Spec stack unchanged"
  echo "All specification files match Phase 0.0a state"
fi

exit 0
```

**Execution Steps:**

```bash
# 1. Create .artifacts directory
mkdir -p .artifacts

# 2. Create the verification script
cat > scripts/verify-spec-freeze.sh << 'SCRIPT_END'
[paste script content above]
SCRIPT_END

chmod +x scripts/verify-spec-freeze.sh

# 3. Compute initial hash
bash scripts/verify-spec-freeze.sh --compute

# 4. Verify it worked
if [ -f ".artifacts/spec-hash.txt" ]; then
  echo "[OK] Spec freeze hash created: $(cat .artifacts/spec-hash.txt)"
else
  echo "[X] FAIL - Spec hash not created"
  exit 1
fi
```

**Gate:** BLOCKING - Must succeed before Step 0.1

**Cross-References:**
- Phase 8 Step X: Verifies this hash unchanged

---
### Step 0.0b: Framework Integrity Verification (BEFORE ALL OTHER STEPS)

**Purpose:** Validate framework self-consistency before starting build

**Why Critical:** Ensures framework follows its own rules, preventing build failures from framework issues

**Task:** Run comprehensive framework validation checks

**Verification Script:**

```bash
#!/bin/bash
# Framework integrity verification - embedded in Build Prompt

echo "==================================================================="
echo "FRAMEWORK INTEGRITY VERIFICATION"
echo "==================================================================="
echo ""

FAILED=0

# Define framework files to check
FRAMEWORK_FILES=(
  "00-STACK-MANIFEST.md"
  "claude-code-master-build-prompt.md"
  "agent-6-implementation-orchestrator.md"
  "agent-7-qa-deployment.md"
)

echo "[1] DOCUMENT HYGIENE & ENCODING"
echo "-------------------------------------------------------------------"

# Check 1.1: ASCII-only
echo -n "  ASCII-only encoding: "
NON_ASCII=0
for file in "${FRAMEWORK_FILES[@]}"; do
  if [ -f "$file" ] && ! file "$file" | grep -q "ASCII"; then
    NON_ASCII=$((NON_ASCII + 1))
  fi
done

if [ "$NON_ASCII" -eq 0 ]; then
  echo "[OK] PASS"
else
  echo "[X] FAIL - $NON_ASCII files not ASCII"
  FAILED=$((FAILED + 1))
fi

# Check 1.2: No mojibake
echo -n "  No mojibake patterns: "
MOJIBAKE=0
for file in "${FRAMEWORK_FILES[@]}"; do
  if [ -f "$file" ]; then
    COUNT=$(od -An -tx1 "$file" 2>/dev/null | grep -E "e2 80|c2 a0" | wc -l)
    MOJIBAKE=$((MOJIBAKE + COUNT))
  fi
done

if [ "$MOJIBAKE" -eq 0 ]; then
  echo "[OK] PASS"
else
  echo "[WARN] Found $MOJIBAKE mojibake patterns (non-blocking)"
fi

echo ""
echo "[2] BUILD PROMPT VERSION PURITY"
echo "-------------------------------------------------------------------"

# Check 2.1: No versioned BP refs in operational text
echo -n "  No versioned BP refs: "
BP_REFS=0
for file in "${FRAMEWORK_FILES[@]}"; do
  if [ -f "$file" ]; then
    COUNT=$(grep -n "Build Prompt v[0-9]" "$file" 2>/dev/null | \
      grep -v "VERSION HISTORY" | \
      grep -v "What Changed" | \
      grep -v "MANIFEST VERSION" | \
      grep -v "| Disallowed" | \
      grep -v "Never Use" | \
      grep -v 'grep.*"Build Prompt v' | \
      wc -l)
    BP_REFS=$((BP_REFS + COUNT))
  fi
done

if [ "$BP_REFS" -eq 0 ]; then
  echo "[OK] PASS"
else
  echo "[X] FAIL - Found $BP_REFS operational versioned refs"
  FAILED=$((FAILED + 1))
fi

echo ""
echo "[3] STACK MANIFEST CONSISTENCY"
echo "-------------------------------------------------------------------"

# Check 3.1: Required files present
echo -n "  Required files present: "
REQUIRED_CORE=(
  "00-STACK-MANIFEST.md"
  "claude-code-master-build-prompt.md"
)

MISSING=0
for file in "${REQUIRED_CORE[@]}"; do
  [ -f "$file" ] || MISSING=$((MISSING + 1))
done

if [ "$MISSING" -eq 0 ]; then
  echo "[OK] PASS"
else
  echo "[X] FAIL - $MISSING core files missing"
  FAILED=$((FAILED + 1))
fi

# Check 3.2: No versioned BP filenames
echo -n "  No versioned filenames: "
if [ -f "00-STACK-MANIFEST.md" ]; then
  VERSIONED=$(grep "claude-code-master-build-prompt-v[0-9]" 00-STACK-MANIFEST.md 2>/dev/null | wc -l)
  if [ "$VERSIONED" -eq 0 ]; then
    echo "[OK] PASS"
  else
    echo "[X] FAIL - Found versioned filename refs"
    FAILED=$((FAILED + 1))
  fi
else
  echo "[WARN] Manifest not found"
fi

echo ""
echo "==================================================================="
echo "VERIFICATION SUMMARY"
echo "==================================================================="
echo ""

if [ $FAILED -eq 0 ]; then
  echo "[OK] FRAMEWORK INTEGRITY: PASSED"
  echo ""
  echo "Framework is self-consistent and ready for build"
  exit 0
else
  echo "[X] FRAMEWORK INTEGRITY: FAILED"
  echo ""
  echo "Failed checks: $FAILED"
  echo ""
  echo "CRITICAL: Framework has self-consistency issues"
  echo "Fix framework files before starting build"
  echo ""
  echo "Common fixes:"
  echo "  - Run: file *.md | grep -v ASCII (check encoding)"
  echo "  - Run: grep 'Build Prompt v' *.md | grep -v VERSION (check refs)"
  echo "  - Ensure all required files present"
  exit 1
fi
```

**Execute:**
```bash
echo "=== Step 0.0b: Framework Integrity Check ==="
echo ""

# Run inline verification
[paste above script content and execute]

# Alternative: Create as script file
cat > scripts/verify-framework-integrity.sh << 'VERIFY_EOF'
[paste above script content]
VERIFY_EOF

chmod +x scripts/verify-framework-integrity.sh
bash scripts/verify-framework-integrity.sh || {
  echo "[X] CRITICAL: Framework integrity check failed"
  echo "Fix framework issues before proceeding"
  exit 1
}

echo ""
echo "[OK] Framework integrity verified"
echo "[OK] Proceeding to Step 0.1"
```

**Expected Output:**
```
=== Step 0.0b: Framework Integrity Check ===

=================================================================
FRAMEWORK INTEGRITY VERIFICATION
=================================================================

[1] DOCUMENT HYGIENE & ENCODING
-------------------------------------------------------------------
  ASCII-only encoding: [OK] PASS
  No mojibake patterns: [OK] PASS

[2] BUILD PROMPT VERSION PURITY
-------------------------------------------------------------------
  No versioned BP refs: [OK] PASS

[3] STACK MANIFEST CONSISTENCY
-------------------------------------------------------------------
  Required files present: [OK] PASS
  No versioned filenames: [OK] PASS

=================================================================
VERIFICATION SUMMARY
=================================================================

[OK] FRAMEWORK INTEGRITY: PASSED

Framework is self-consistent and ready for build

[OK] Framework integrity verified
[OK] Proceeding to Step 0.1
```

**Gate:** BLOCKING - Build stops if framework has self-consistency issues

**What This Validates:**
1. **Document Hygiene:** ASCII-only encoding, no mojibake corruption
2. **Version Purity:** No operational "Build Prompt vXX" references
3. **Manifest Consistency:** Required files present, no versioned filenames

**Why Before Other Steps:**
- Catches framework issues before any work starts
- Prevents wasted effort on broken framework
- Ensures build runs against validated specs

**Cross-References:**
- Section 1 (Document Hygiene)
- Section 2 (Build Prompt Version Purity)
- Section 3 (Stack Manifest Consistency)

---


### Step 0.7m: No Implicit Defaults Enforcement

**Purpose:** Verify all configuration is explicit and centralized (not scattered in code)

**Why Critical:** Implicit defaults cause production bugs because they're hidden in code, hard to find, and easily duplicated inconsistently.

**Script to Create:**

```bash
#!/bin/bash
# verify-no-implicit-defaults.sh - Enforces explicit configuration

echo "=== No Implicit Defaults Enforcement ==="

FAILED=0
VIOLATIONS=0

echo "Checking for implicit defaults in server code..."
echo ""

# Check 1: process.env with || default
echo -n "1. Environment variable defaults: "
ENV_DEFAULTS=$(grep -rn "process\.env\.[A-Z_]* *|| *" server/ 2>/dev/null | grep -v "^Binary" | grep -v "// @allow-default" | wc -l)

if [ "$ENV_DEFAULTS" -gt 0 ]; then
  echo "[X] FAIL - Found $ENV_DEFAULTS implicit env defaults"
  VIOLATIONS=$((VIOLATIONS + 1))
  FAILED=1
else
  echo "[OK] PASS"
fi

# Check 2: ?? default operator with hard-coded values
echo -n "2. Nullish coalescing defaults: "
NULL_DEFAULTS=$(grep -rn "?? *[0-9]" server/ 2>/dev/null | \
  grep -v "^Binary" | \
  grep -v "// @allow-default" | \
  grep -v "server/db/seed" | \
  grep -v "scripts/" | \
  wc -l)

if [ "$NULL_DEFAULTS" -gt 0 ]; then
  echo "[X] FAIL - Found $NULL_DEFAULTS nullish coalescing defaults"
  VIOLATIONS=$((VIOLATIONS + 1))
  FAILED=1
else
  echo "[OK] PASS"
fi

# Check 3: Hard-coded pagination limits
echo -n "3. Hard-coded pagination limits: "
PAGINATION=$(grep -rn "limit.*=.*10\|limit.*=.*20\|limit.*=.*50\|limit.*=.*100" server/services/ server/routes/ 2>/dev/null | grep -v "^Binary" | grep -v "// @allow-default" | wc -l)

if [ "$PAGINATION" -gt 0 ]; then
  echo "[X] FAIL - Found $PAGINATION hard-coded pagination limits"
  VIOLATIONS=$((VIOLATIONS + 1))
  FAILED=1
else
  echo "[OK] PASS"
fi

# Check 4: Hard-coded timeouts
echo -n "4. Hard-coded timeouts: "
TIMEOUTS=$(grep -rn "setTimeout.*[0-9]\{4,\}\|timeout:.*[0-9]\{4,\}" server/ 2>/dev/null | grep -v "^Binary" | grep -v "// @allow-default" | wc -l)

if [ "$TIMEOUTS" -gt 0 ]; then
  echo "[X] FAIL - Found $TIMEOUTS hard-coded timeouts"
  VIOLATIONS=$((VIOLATIONS + 1))
  FAILED=1
else
  echo "[OK] PASS"
fi

echo ""
if [ $FAILED -eq 0 ]; then
  echo "[OK] No Implicit Defaults Enforcement: PASSED"
  echo "All defaults are explicit and documented."
  exit 0
else
  echo "[X] No Implicit Defaults Enforcement: FAILED"
  echo ""
  echo "Found $VIOLATIONS types of implicit defaults."
  echo ""
  echo "REQUIRED FIX: Create server/config/defaults.ts with explicit configuration"
  echo ""
  echo "Example:"
  echo "  export const config = {"
  echo "    pagination: { defaultPageSize: 20, maxPageSize: 100 },"
  echo "    timeouts: { database: 5000, external: 10000 },"
  echo "    env: {"
  echo "      nodeEnv: process.env.NODE_ENV || 'development',"
  echo "      port: parseInt(process.env.PORT || '5000', 10)"
  echo "    }"
  echo "  };"
  echo ""
  echo "Then use: import { config } from './config';"
  echo ""
  echo "Escape hatch: // @allow-default - Reason: [documented reason]"
  exit 1
fi
```

**Execution:** Create script file and make it executable

**Gate:** BLOCKING - Build stops if implicit defaults found

---

### Step 0.7n: Zero Console Noise Enforcement

**Purpose:** Ensure production code uses structured logging (not console.log)

**Why Critical:** Console statements pollute production logs, prevent structured logging, and impact performance.

**Script to Create:**

```bash
#!/bin/bash
# verify-zero-console-noise.sh - Enforces structured logging

echo "=== Zero Console Noise Enforcement ==="

FAILED=0
CONSOLE_VIOLATIONS=0

echo "Checking for console statements in production code..."
echo ""

# Check 1: console.log in server code (excluding allowed locations)
echo -n "1. console.log in production code: "
CONSOLE_LOGS=$(grep -rn "console\.log(" server/ 2>/dev/null | \
  grep -v "^Binary" | \
  grep -v "// @allow-console" | \
  grep -v "server/index.ts.*Server listening" | \
  grep -v "server/index.ts.*Environment:" | \
  grep -v "server/db/" | \
  wc -l)

if [ "$CONSOLE_LOGS" -gt 0 ]; then
  echo "[X] FAIL - Found $CONSOLE_LOGS console.log statements"
  CONSOLE_VIOLATIONS=$((CONSOLE_VIOLATIONS + CONSOLE_LOGS))
  FAILED=1
else
  echo "[OK] PASS"
fi

# Check 2: console.error (should use logger)
echo -n "2. console.error in production code: "
CONSOLE_ERRORS=$(grep -rn "console\.error(" server/ 2>/dev/null | \
  grep -v "^Binary" | \
  grep -v "// @allow-console" | \
  grep -v "server/middleware/errorHandler.ts" | \
  grep -v "server/index.ts.*process\.on" | \
  wc -l)

if [ "$CONSOLE_ERRORS" -gt 0 ]; then
  echo "[X] FAIL - Found $CONSOLE_ERRORS console.error statements"
  CONSOLE_VIOLATIONS=$((CONSOLE_VIOLATIONS + CONSOLE_ERRORS))
  FAILED=1
else
  echo "[OK] PASS"
fi

# Check 3: console.warn
echo -n "3. console.warn in production code: "
CONSOLE_WARNS=$(grep -rn "console\.warn(" server/ 2>/dev/null | \
  grep -v "^Binary" | \
  grep -v "// @allow-console" | \
  wc -l)

if [ "$CONSOLE_WARNS" -gt 0 ]; then
  echo "[X] FAIL - Found $CONSOLE_WARNS console.warn statements"
  CONSOLE_VIOLATIONS=$((CONSOLE_VIOLATIONS + CONSOLE_WARNS))
  FAILED=1
else
  echo "[OK] PASS"
fi

echo ""
if [ $FAILED -eq 0 ]; then
  echo "[OK] Zero Console Noise: PASSED"
  echo "Production code uses structured logging."
  echo ""
  echo "Allowed console usage:"
  echo "  - server/index.ts (bootstrap only)"
  echo "  - server/db/migrate.ts, server/db/seed*.ts"
  echo "  - scripts/"
  exit 0
else
  echo "[X] Zero Console Noise: FAILED"
  echo ""
  echo "Found $CONSOLE_VIOLATIONS console statements in production code."
  echo ""
  echo "REQUIRED FIX: Replace console.X with logger.X"
  echo ""
  echo "Example:"
  echo "  // Bad"
  echo "  console.log('User created:', userId);"
  echo ""
  echo "  // Good"
  echo "  logger.info('User created', { userId });"
  echo ""
  echo "Allowed locations:"
  echo "  - server/index.ts (bootstrap)"
  echo "  - server/db/migrate.ts"
  echo "  - server/db/seed*.ts"
  echo ""
  echo "Escape hatch: // @allow-console - Reason: [documented reason]"
  exit 1
fi
```

**Execution:** Create script file and make it executable

**Gate:** BLOCKING - Build stops if console statements found in production code

---

| v24.2 | 2026-01-29 | **FINAL HARDENING:** Added 3 high-value verification scripts for edge-case prevention. Phase 0.0a (NEW): verify-spec-freeze.sh computes SHA256 hash of all spec files and stores in .artifacts/spec-hash.txt to prevent mid-build spec mutations. Phase 0.7m (NEW): verify-no-implicit-defaults.sh enforces explicit configuration by detecting process.env || defaults, ?? defaults, hard-coded pagination limits, and hard-coded timeouts - requires server/config/defaults.ts. Phase 0.7n (NEW): verify-zero-console-noise.sh enforces structured logging by detecting console.log/error/warn in production code (allowed only in bootstrap, migrations, seeds, scripts). Phase 8.X (NEW): Verifies spec hash unchanged since Phase 0.0a - BLOCKS deployment if any spec modified during build. Total scripts: 21 -> 24 (+3). Updated Step 0.8 REQUIRED_SCRIPTS array to 24 scripts. Cross-references: Agent 7 v48.2 Gates. Prevents: spec mutations (structurally impossible), hidden config (mechanically prevented), log pollution (automatically blocked). Expected: 98% -> 99% first-run code quality, 0-1 Agent 8 findings; Hygiene Gate: PASS | Phase 0.0a creates verify-spec-freeze.sh with --compute flag that generates SHA256 hash of all .md files sorted deterministically. Hash stored in .artifacts/spec-hash.txt as immutable reference. Phase 0.7m creates verify-no-implicit-defaults.sh checking 4 patterns: env defaults, nullish defaults, pagination limits, timeouts. Requires centralized config file. Phase 0.7n creates verify-zero-console-noise.sh checking console.log/error/warn/info outside allowed locations (bootstrap, db scripts, verification scripts). Phase 8.X re-runs verify-spec-freeze.sh without --compute flag to compare current hash with Phase 0.0a hash - FAILS if mismatch. Escape hatch: // @allow-default and // @allow-console comments bypass checks. Script count updated throughout: 20 -> 24. All 3 scripts have complete bash implementations embedded in Build Prompt (not separate files). Creates .artifacts/ directory for spec hash storage. Completes prevention-first architecture with final hardening layer. |


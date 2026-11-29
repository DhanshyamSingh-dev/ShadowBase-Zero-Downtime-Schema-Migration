
# ShadowBase: Zero-Downtime Schema Migration Sandbox

## 1. Project Overview

ShadowBase is a Java-based database schema migration testing sandbox designed to test database schema changes in an isolated environment before applying them to production databases.

## 2. Project Objective

The objective is to build a safe and controlled environment for analyzing, validating, and testing database schema changes.

## 3. Technology Stack

- Java
- Spring Boot
- MySQL
- Docker
- Maven
- Git and GitHub
- Postman
- HTML, CSS and JavaScript

## 4. Implemented Features

### Week 1
- Spring Boot backend setup
- Health Check REST API
- MySQL database connectivity
- Database schema reader
- Schema Reader REST API
- Schema comparison service
- Migration plan generation
- Migration plan validation
- Docker-based MySQL testing environment
- Docker profile configuration
- Git ignore configuration for local database credentials

### Week 2
- Schema Compare API integration
- Migration Plan API integration
- JSON response verification
- Add-column detection and SQL generation
- Column removal detection with manual review protection
- Data type modification detection
- No-change schema validation
- API test scenario verification

### Week 3 (Day 15–19)
- Isolated migration test database setup
- Separate DataSource configuration for migration testing
- Approved migration SQL execution
- Migration execution result tracking
- Start time and end time capture
- Execution status and error reporting
- Post-migration schema verification
- Migration approval validation
- SQL operation validation
- Rollback service implementation
- Explicit approval required for rollback
- Rollback execution for supported ADD_COLUMN operations
- Post-rollback schema verification
- Protection against unsupported rollback operations

## 5. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check application health |
| GET | `/api/schema/tables` | Read database tables |
| POST | `/api/schema/compare` | Compare database schemas |
| POST | `/api/migrations/plan` | Generate and validate migration plans |
| POST | `/api/migrations/simulate` | Execute approved migration in isolated test database |
| POST | `/api/migrations/rollback` | Execute an approved supported rollback |

## 6. Current Project Status

Week 1, Week 2, and Week 3 Day 15–19 development tasks have been implemented and tested.

The application can compare database schemas, detect schema differences, generate migration SQL statements, and validate migration plans.

Approved migration statements can be executed against the isolated migration test database. The application captures execution details and verifies the resulting schema against the requested target schema.

The rollback service currently supports rollback of successful ADD_COLUMN migrations by generating DROP COLUMN statements. Explicit approval is required before rollback execution.

Unsupported and destructive operations require manual review. Automatic rollback is limited to supported operations and does not guarantee recovery of deleted data.

## 7. API Test Scenarios – Day 13

### Test Case 1: Remove Column Test
- Database: shadowbase_test
- Table: products
- Column: price
- Expected Result: Detect REMOVE_COLUMN and require manual review.
- Actual Result: REMOVE_COLUMN detected successfully. Manual review was required.
- HTTP Status: 200 OK
- Status: PASS

### Test Case 2: Add Column Test
- Database: shadowbase_test
- Table: products
- New Column: description
- Data Type: VARCHAR(255)
- Expected Result: Detect ADD_COLUMN and generate ALTER TABLE ADD COLUMN SQL.
- Actual Result: Migration SQL generated successfully.
- HTTP Status: 200 OK
- Status: PASS

### Test Case 3: Change Data Type Test
- Database: shadowbase_test
- Table: products
- Column: product_name
- Current Type: VARCHAR(100)
- Target Type: TEXT
- Expected Result: Detect data type modification and generate migration SQL.
- Actual Result: MODIFY_DATA_TYPE detected and ALTER TABLE MODIFY COLUMN SQL generated successfully.
- HTTP Status: 200 OK
- Status: PASS

### Test Case 4: No Change Test
- Database: shadowbase_test
- Expected Result: No schema differences or migration SQL should be generated.
- Actual Result: Empty migrationPlan, differences and validationErrors arrays returned successfully.
- HTTP Status: 200 OK
- Status: PASS

## 8. Planned Features

- Migration history tracking
- Migration history REST APIs
- Error detection and reporting improvements
- Frontend and backend integration
- Migration testing and validation improvements
- Further rollback strategy improvements

## 9. Development Goals

To develop a reliable database migration testing platform that demonstrates safe schema evolution and zero-downtime migration concepts.

## 10. Project Information

Java Development Internship Project – Infotact Solutions.

## 11. Week 1 Test Results

### Test Case 1: Multiple Tables Testing
- Database: shadowbase_test
- Tables: docker_test, products, test_users
- Expected Result: API should return all tables with their column details.
- Actual Result: All three tables and their column details were returned successfully.
- Status: PASS

### Test Case 2: Empty Database Testing
- Database: shadowbase_empty_test
- Expected Result: API should return an empty JSON array.
- Actual Result: API returned an empty JSON array with HTTP 200 OK.
- Status: PASS

### Test Case 3: Invalid Schema Request
- Endpoint: POST /api/schema/compare
- Request Body: {}
- Expected Result: HTTP 500 Internal Server Error.
- Actual Result: API returned HTTP 500 Internal Server Error.
- Status: PASS

### Test Case 4: Original Database Verification
- Database: shadowbase_test
- Expected Result: API should read all three original tables after restoring the database configuration.
- Actual Result: All three tables were returned successfully.
- Status: PASS

## 12. Week 3 Test Results – Day 15–19

### Test Case 1: Isolated Migration Database
- Database: shadowbase_migration_test
- Expected Result: Migration execution should use the isolated test database.
- Actual Result: Migration execution was successfully performed against the isolated database.
- Status: PASS

### Test Case 2: Migration Approval Validation
- Endpoint: POST /api/migrations/simulate
- Expected Result: Migration should be blocked without explicit approval.
- Actual Result: Migration execution was blocked when approval was false.
- Status: PASS

### Test Case 3: Approved Migration Execution
- Database: shadowbase_migration_test
- Table: products
- New Column: approval_test
- Expected Result: Approved migration should execute and verify the resulting schema.
- Actual Result: Migration executed successfully and schema verification passed.
- Status: PASS

### Test Case 4: Rollback Approval Validation
- Endpoint: POST /api/migrations/rollback
- Expected Result: Rollback should be blocked without explicit approval.
- Actual Result: Rollback was blocked when approval was false. No SQL statements were executed.
- Status: PASS

### Test Case 5: Approved Rollback Execution
- Database: shadowbase_migration_test
- Table: products
- Column: rollback_test
- Expected Result: Approved rollback should remove the added column and verify the resulting schema.
- Actual Result: DROP COLUMN statement executed successfully. Schema verification confirmed that the added column was removed.
- Status: PASS

## 13. Rollback Limitations

- Automatic rollback currently supports successful ADD_COLUMN migrations.
- Unsupported operations require manual review.
- DROP COLUMN can permanently remove column data.
- Rollback tracking is currently maintained in application memory and is not persistent across application restarts.
- Migration history and persistent rollback tracking are planned for a future development stage.
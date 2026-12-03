# ShadowBase: Zero-Downtime Schema Migration Sandbox

## 1. Project Overview

ShadowBase is a Java-based database schema migration testing sandbox designed to analyze, validate, and test database schema changes in an isolated environment before applying them to production databases.

The project demonstrates controlled schema evolution, migration validation, execution, verification, migration history tracking, and supported rollback operations.

## 2. Project Objective

The objective is to build a safe and controlled environment for analyzing, validating, and testing database schema changes before they are applied to a production environment.

## 3. Technology Stack

- Java
- Spring Boot
- MySQL
- Docker
- Maven
- Git and GitHub
- Postman
- HTML
- CSS
- JavaScript

## 4. Implemented Features

### Week 1 – Backend Foundation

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

### Week 2 – Schema Comparison and Planning

- Schema Compare API integration
- Migration Plan API integration
- JSON response verification
- Add-column detection and SQL generation
- Column removal detection with manual review protection
- Data type modification detection
- No-change schema validation
- API test scenario verification

### Week 3 – Day 15–19: Migration Execution and Rollback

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

### Week 3 – Day 20–21: Migration History and Frontend Integration

- Migration history entity and database table
- Migration ID generation using UUID
- Migration description and SQL summary storage
- Migration execution status tracking
- Migration start time and end time tracking
- Successful and failed migration history persistence
- API to retrieve all migration history records
- API to retrieve an individual migration record by ID
- HTTP 404 handling for nonexistent history records
- Migration History frontend integration
- Total, Successful, and Failed migration counters
- Migration history record display
- UUID copy functionality
- SQL summary display
- Timestamp and execution status display
- Migration Planner integration with the isolated migration database
- Final migration execution and schema verification

## 5. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check application health |
| GET | `/api/schema/tables` | Read source database tables |
| POST | `/api/schema/compare` | Compare database schemas |
| GET | `/api/migrations/schema/tables` | Read isolated migration database schema |
| POST | `/api/migrations/plan` | Generate and validate migration plans |
| POST | `/api/migrations/simulate` | Execute approved migration in isolated test database |
| POST | `/api/migrations/rollback` | Execute an approved supported rollback |

Migration history retrieval APIs are also implemented for listing migration records and retrieving an individual record by ID.

## 6. Current Project Status

Week 1, Week 2, and Week 3 Day 15–21 development tasks have been implemented and tested.

The application can:

- Read database schemas and column metadata.
- Compare current and target database schemas.
- Detect schema differences.
- Generate migration SQL statements.
- Validate migration plans before execution.
- Execute approved migration statements against an isolated Docker MySQL database.
- Verify the resulting database schema after migration execution.
- Record successful and failed migration execution details.
- Retrieve and display migration history.
- Perform supported rollback operations with explicit approval.

The migration execution service includes a database target check to prevent execution against an unintended database.

The project demonstrates zero-downtime migration concepts in a testing sandbox. It does not guarantee production-level zero downtime.

## 7. API Test Scenarios – Week 2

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
- Actual Result: Empty migrationPlan, differences, and validationErrors arrays returned successfully.
- HTTP Status: 200 OK
- Status: PASS

## 8. Week 1 Test Results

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

## 9. Week 3 Test Results – Day 15–19

### Test Case 1: Isolated Migration Database

- Database: shadowbase_migration_test
- Expected Result: Migration execution should use the isolated test database.
- Actual Result: Migration execution was performed against the isolated database.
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

## 10. Week 3 Test Results – Day 20–21

### Test Case 1: Migration History Persistence

- Database: shadowbase_migration_test
- Expected Result: Migration execution details should be saved in the migration_history table.
- Actual Result: Migration history records were successfully saved and retrieved.
- Status: PASS

### Test Case 2: Retrieve All Migration History

- Expected Result: API should return all migration history records.
- Actual Result: Migration history records were returned successfully.
- Status: PASS

### Test Case 3: Retrieve Migration History by ID

- Expected Result: API should return the requested migration record.
- Actual Result: Existing migration record was retrieved successfully.
- Status: PASS

### Test Case 4: Nonexistent Migration History ID

- Expected Result: API should return HTTP 404 for a nonexistent migration record.
- Actual Result: HTTP 404 Not Found was returned.
- Status: PASS

### Test Case 5: Failed Migration History

- Expected Result: Failed migration execution should be recorded in migration history.
- Actual Result: Failed execution records were saved successfully.
- Status: PASS

### Test Case 6: Successful Migration History

- Expected Result: Successful migration execution should be recorded in migration history.
- Actual Result: Successful execution record was saved and displayed in the frontend.
- Status: PASS

### Test Case 7: Migration Planner Database Verification

- Expected Result: Migration Planner should compare the target schema against the isolated migration database.
- Actual Result: Migration Planner was corrected to read the isolated migration database. Only the intended ADD_COLUMN difference was generated.
- Status: PASS

### Test Case 8: Final Approved Migration Execution

- Database: shadowbase_migration_test
- Table: products
- New Column: test_final_column
- Data Type: VARCHAR(100)
- Expected Result: Approved migration should execute successfully and verify the target schema.
- Actual Result: ALTER TABLE statement executed successfully. The API returned SUCCESS, schemaVerified=true, and no error message.
- Status: PASS

### Test Case 9: Final Database Schema Verification

- Database: shadowbase_migration_test
- Table: products
- Column: test_final_column
- Expected Result: Newly added column should appear in the database schema.
- Actual Result: test_final_column was returned with VARCHAR(100) and nullable=true.
- Status: PASS

### Test Case 10: Frontend Migration History Verification

- Expected Result: Frontend should display migration records, status counters, timestamps, UUID copy functionality, and SQL summaries.
- Actual Result: Migration History UI displayed the records and counters successfully.
- Status: PASS

## 11. Rollback Limitations

- Automatic rollback currently supports successful ADD_COLUMN migrations.
- Unsupported operations require manual review.
- DROP COLUMN can permanently remove column data.
- Rollback tracking is currently maintained in application memory and is not persistent across application restarts.
- Rollback does not guarantee recovery of deleted data.

## 12. Planned Improvements

- Persistent rollback tracking
- More advanced rollback strategies
- Improved error detection and reporting
- Additional migration validation and testing scenarios
- Enhanced frontend and backend integration
- Improved handling of complex schema changes

## 13. Development Goals

To develop a reliable database migration testing platform that demonstrates safe schema evolution, controlled migration execution, migration history tracking, and zero-downtime migration concepts.

## 14. Project Information

**Project:** ShadowBase – Zero-Downtime Schema Migration Sandbox

**Domain:** Java Development

**Organization:** Infotact Solutions

**Project Type:** Java Development Internship Project

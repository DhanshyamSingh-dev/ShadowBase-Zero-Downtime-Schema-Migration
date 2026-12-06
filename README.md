# ShadowBase: Zero-Downtime Schema Migration Sandbox

## 1. Project Overview

ShadowBase is a Java-based database schema migration testing sandbox designed to analyze, validate, and test database schema changes in an isolated environment before applying them to production databases.

The project demonstrates controlled schema evolution, migration validation, execution, verification, migration history tracking, supported rollback operations, and database connection testing.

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

### Week 4 – Day 27–29: Testing, Rollback Verification and Frontend Integration

- Backend migration validation test cases
- Migration simulation service testing
- Explicit approval protection testing
- Unsupported SQL validation testing
- Invalid migration request testing
- Migration history verification
- Successful migration execution testing
- Successful rollback execution and schema verification
- Negative rollback testing without explicit approval
- Backend API integration testing
- Schema comparison and migration planner testing
- Frontend Dashboard verification
- Database Connection and Database Explorer testing
- Database Connection Testing using credentials entered in the frontend form
- Backend API integration for testing MySQL host, port, database, username, and password
- Correct and incorrect database credentials testing
- Schema Reader and Schema Comparison testing
- Migration Planner testing for schema changes and no-change scenarios
- Migration History frontend verification
- GitHub source code updates and commits

## 5. API Endpoints

| Method | Endpoint                        | Purpose                                                |
| ------ | ------------------------------- | ------------------------------------------------------ |
| GET    | `/api/health`                   | Check application health                               |
| GET    | `/api/schema/tables`            | Read source database tables                            |
| POST   | `/api/schema/compare`           | Compare database schemas                               |
| GET    | `/api/migrations/database`      | Check backend-configured migration database connection |
| POST   | `/api/database/test-connection` | Test user-entered MySQL connection details             |
| GET    | `/api/migrations/schema/tables` | Read isolated migration database schema                |
| POST   | `/api/migrations/plan`          | Generate and validate migration plans                  |
| POST   | `/api/migrations/simulate`      | Execute approved migration in isolated test database   |
| POST   | `/api/migrations/rollback`      | Execute an approved supported rollback                 |
| GET    | `/api/migrations/history`       | Retrieve migration history records                     |

Migration history retrieval also supports retrieving an individual migration record by ID.

## 6. Database Connection Testing

The Database Connection page provides a separate connection test using the details entered by the user.

### Endpoint

- **Method:** POST
- **Endpoint:** `/api/database/test-connection`
- **Purpose:** Test whether the supplied MySQL connection details can establish a database connection.

### Example Request

```json
{
  "host": "localhost",
  "port": 3307,
  "database": "shadowbase_migration_test",
  "username": "root",
  "password": "Enter_Your_Database_Password"
}
```

### Example Successful Response

```json
{
  "connected": true,
  "message": "Database connection successful!",
  "databaseName": "shadowbase_migration_test"
}
```

### Example Failed Response

```json
{
  "connected": false,
  "message": "Connection failed. Please check your host, port, database name, username and password.",
  "databaseName": "shadowbase_migration_test"
}
```

### Important Notes

- This endpoint tests the credentials submitted through the frontend form.
- It does not modify or replace the database connection configured for the running Spring Boot application.
- The connection test implementation is restricted to `localhost` and `127.0.0.1`.
- Database passwords must not be committed to GitHub or included in project documentation.
- The existing `GET /api/migrations/database` endpoint continues to report the backend-configured migration database connection.

## 7. Current Project Status

Week 1, Week 2, Week 3, and the completed Week 4 development and testing activities have been implemented and tested.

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
- Block migration execution when explicit approval is not provided.
- Test migration planner behaviour for schema changes and no-change scenarios.
- Test a MySQL connection using host, port, database name, username, and password supplied through the frontend.
- Return a connection result without changing the backends' configured database connection.

The migration execution service includes a database target check to prevent execution against an unintended database.

The project demonstrates zero-downtime migration concepts in a testing sandbox. It does not guarantee production-level zero downtime.

## 8. API Test Scenarios – Week 2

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

## 9. Week 1 Test Results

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

## 10. Week 3 Test Results – Day 15–19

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

## 11. Week 3 Test Results – Day 20–21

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

## 12. Week 4 Test Results – Day 27–29

### Day 27 – Negative Testing and Error Handling

#### Test Case 1: Approval Protection

- Expected Result: Migration execution should be blocked without explicit approval.
- Actual Result: Migration execution was blocked without approval.
- Status: PASS

#### Test Case 2: Unsupported SQL Validation

- Expected Result: Unsupported SQL statements should be rejected by migration validation.
- Actual Result: Unsupported SQL validation test passed.
- Status: PASS

#### Test Case 3: Invalid Request Data

- Expected Result: Invalid migration request data should be handled safely.
- Actual Result: Invalid request testing passed.
- Status: PASS

#### Test Case 4: Migration History Verification

- Expected Result: Migration execution results should be correctly reflected in migration history.
- Actual Result: Migration history verification passed.
- Status: PASS

### Day 28 – Rollback Testing and Verification

#### Test Case 1: Successful Migration Before Rollback

- Database: shadowbase_migration_test
- Table: products
- New Column: day28_rollback_test
- Expected Result: Approved migration should add the test column successfully.
- Actual Result: Migration executed successfully and schemaVerified was true.
- Status: PASS

#### Test Case 2: Successful Rollback

- Endpoint: POST /api/migrations/rollback
- Database: shadowbase_migration_test
- Table: products
- Column: day28_rollback_test
- Expected Result: Approved rollback should remove the added column.
- Actual Result: ALTER TABLE DROP COLUMN executed successfully and schema verification confirmed that the column was removed.
- Status: PASS

#### Test Case 3: Migration History Verification

- Expected Result: Migration execution and rollback should appear in migration history.
- Actual Result: Both successful execution and rollback records were verified.
- Status: PASS

### Day 29 – Final Backend and Frontend Testing

#### Test Case 1: Application Health Check

- Endpoint: GET /api/health
- Expected Result: Application should return UP status.
- Actual Result: Application returned UP status successfully.
- Status: PASS

#### Test Case 2: Migration Database Schema Reader

- Endpoint: GET /api/migrations/schema/tables
- Expected Result: API should return tables and column metadata from the isolated migration database.
- Actual Result: Migration database schema and column metadata were returned successfully.
- Status: PASS

#### Test Case 3: Schema Comparison API

- Endpoint: POST /api/schema/compare
- Expected Result: Comparing identical schemas should return no differences.
- Actual Result: Empty differences, migration plan, and validation errors were returned.
- Status: PASS

#### Test Case 4: Migration Planner API

- Endpoint: POST /api/migrations/plan
- Expected Result: Identical target and current schemas should generate no migration steps.
- Actual Result: No migration steps or validation errors were returned.
- Status: PASS

#### Test Case 5: Migration History API

- Endpoint: GET /api/migrations/history
- Expected Result: Migration history should return execution and rollback records.
- Actual Result: Successful and failed history records were returned. The failed rollback record from the negative test was also present as expected.
- Status: PASS

#### Test Case 6: Migration Simulation Approval Protection

- Endpoint: POST /api/migrations/simulate
- Expected Result: Migration execution should be blocked when approved is false.
- Actual Result: API returned FAILED with an explicit approval-required message. No SQL was executed.
- Status: PASS

#### Test Case 7: Source Database Schema Reader

- Endpoint: GET /api/schema/tables
- Expected Result: API should return the source database tables.
- Actual Result: The three source database tables migration_history, products, and test_users were returned.
- Status: PASS

#### Test Case 8: Frontend Dashboard Verification

- Expected Result: Dashboard should load and display its interface.
- Actual Result: Dashboard was tested successfully.
- Status: PASS

#### Test Case 9: Frontend Database Connection and Explorer

- Expected Result: Frontend should display database connection and database schema information.
- Actual Result: Database Connection and Database Explorer pages were tested successfully.
- Status: PASS

#### Test Case 10: Frontend Schema Reader and Comparison

- Expected Result: Frontend should support schema reading and schema comparison.
- Actual Result: Schema Reader displayed source database tables and column metadata. Schema Comparison was tested successfully.
- Status: PASS

#### Test Case 11: Frontend Migration Planner

- Expected Result: Migration Planner should load the current migration database schema and generate migration plans.
- Actual Result: No-change testing returned no differences or migration steps. ADD_COLUMN testing generated the expected ALTER TABLE ADD COLUMN statement without validation errors. The planner was restored to the no-change state after testing.
- Status: PASS

#### Test Case 12: Frontend Migration History

- Expected Result: Migration History page should display migration records.
- Actual Result: Migration History frontend page was checked.
- Status: PASS

## 13. Rollback Limitations

- Automatic rollback currently supports successful ADD_COLUMN migrations.
- Unsupported operations require manual review.
- DROP COLUMN can permanently remove column data.
- Rollback tracking is currently maintained in application memory and is not persistent across application restarts.
- Rollback does not guarantee recovery of deleted data.

## 14. Technical Limitations

- The current implementation is designed as a migration testing sandbox, not a production deployment system.
- MySQL DDL statements may perform implicit commits, so full transaction rollback cannot be guaranteed for every multi-statement migration failure.
- Rollback support is limited to supported operations.
- Production-level zero-downtime behavior has not been established through live traffic, application compatibility, or production load testing.
- Missing-table verification requires further review.

## 15. Planned Improvements

- Persistent rollback tracking
- More advanced rollback strategies
- Improved error detection and reporting
- Additional migration validation and testing scenarios
- Improved handling of complex schema changes
- Stronger schema verification
- Enhanced frontend and backend integration

## 16. Development Goals

To develop a reliable database migration testing platform that demonstrates safe schema evolution, controlled migration execution, migration history tracking, and zero-downtime migration concepts.

## 17. Project Information

**Project Name:** ShadowBase – Zero-Downtime Schema Migration Sandbox

**Project Domain:** Java Development

**Project Type:** Java Backend Development Project

**Organization:** Infotact Solutions

**Internship Role:** Associate L1 – Java Development Intern

**Technology Stack:**
- **Backend:** Java, Spring Boot, Maven
- **Database:** MySQL 8.0
- **Database Environment:** Docker
- **Frontend:** HTML, CSS, JavaScript
- **API Testing:** Postman
- **Version Control:** Git and GitHub

**Project Objective:**

To develop a database schema migration testing platform that enables developers to compare database schemas, generate migration plans, validate and execute approved migrations, verify schema changes, maintain migration history, and perform supported rollback operations in an isolated testing environment.

**GitHub Repository:** DhanshyamSingh-dev/ShadowBase-Zero-Downtime-Schema-Migration

# ShadowBase – API Documentation

## 1. Introduction

This document describes the REST APIs implemented in the ShadowBase Zero-Downtime Schema Migration Sandbox.

The backend is developed using Java and Spring Boot. The frontend communicates with the backend through HTTP requests.

**Base URL:** `http://localhost:8080`

## 2. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check application health |
| GET | `/api/schema/tables` | Retrieve source database tables |
| POST | `/api/schema/compare` | Compare database schemas |
| GET | `/api/migrations/database` | Check backend-configured migration database connection |
| POST | `/api/database/test-connection` | Test user-entered MySQL connection details |
| GET | `/api/migrations/schema/tables` | Retrieve migration database schema |
| POST | `/api/migrations/plan` | Generate and validate migration plans |
| POST | `/api/migrations/simulate` | Execute an approved migration in the isolated test database |
| POST | `/api/migrations/rollback` | Execute an approved supported rollback |
| GET | `/api/migrations/history` | Retrieve migration history records |

The migration history functionality also supports retrieving an individual migration record by ID. Refer to the controller mapping for its exact URL.

## 3. API Details

### 3.1 Health Check

**Endpoint:** `/api/health`

**Method:** GET

**Purpose:** Checks whether the ShadowBase backend application is running.

**Example Response:**

```json
{
  "status": "UP",
  "application": "ShadowBase"
}
```

### 3.2 Read Source Database Schema

**Endpoint:** `/api/schema/tables`

**Method:** GET

**Purpose:** Retrieves tables and column metadata from the source database.

**Expected Information:**
- Table names
- Column names
- Data types
- Nullable information

### 3.3 Compare Database Schemas

**Endpoint:** `/api/schema/compare`

**Method:** POST

**Purpose:** Compares database schemas and identifies differences between the current and requested target schemas.

**Request Body Structure:**

```json
{
  "schemaName": "shadowbase_migration_test",
  "tables": []
}
```

The `tables` array should contain the target table and column definitions.

**Expected Result:**
- Schema differences
- Migration plan
- Validation errors

### 3.4 Check Migration Database Connection

**Endpoint:** `/api/migrations/database`

**Method:** GET

**Purpose:** Checks connectivity with the backend-configured isolated migration test database.

**Expected Result:** Database connection status.

**Important:** This endpoint reports the connection configured for the running Spring Boot application. It does not test credentials entered in the frontend form.

### 3.5 Test Database Connection

**Endpoint:** `/api/database/test-connection`

**Method:** POST

**Purpose:** Tests a MySQL database connection using the host, port, database name, username, and password supplied through the frontend form.

**Request Body:**

```json
{
  "host": "localhost",
  "port": 3307,
  "database": "shadowbase_migration_test",
  "username": "root",
  "password": "enter_your_db_password"
}
```

**Example Successful Response:**

```json
{
  "connected": true,
  "message": "Database connection successful!",
  "databaseName": "shadowbase_migration_test"
}
```

**Example Failed Response:**

```json
{
  "connected": false,
  "message": "Connection failed. Please check your host, port, database name, username and password.",
  "databaseName": "shadowbase_migration_test"
}
```

**Important Notes:**
- The endpoint tests the connection details submitted through the frontend form.
- It does not modify or replace the database connection configured for the running Spring Boot application.
- The current implementation restricts the connection test to `localhost` and `127.0.0.1`.
- Actual database passwords must never be committed to GitHub or included in project documentation.

### 3.6 Read Migration Database Schema

**Endpoint:** `/api/migrations/schema/tables`

**Method:** GET

**Purpose:** Retrieves table and column metadata from the isolated Docker MySQL database.

### 3.7 Generate Migration Plan

**Endpoint:** `/api/migrations/plan`

**Method:** POST

**Purpose:** Compares the target schema with the current migration database schema and generates migration SQL statements.

**Request Body Structure:**

```json
{
  "schemaName": "shadowbase_migration_test",
  "tables": []
}
```

**Expected Result:**
- Detected schema differences
- Generated migration SQL
- Validation errors, if any

### 3.8 Execute Migration Simulation

**Endpoint:** `/api/migrations/simulate`

**Method:** POST

**Purpose:** Validates and executes approved migration operations against the isolated migration test database.

**Request Body Structure:**

```json
{
  "approved": true,
  "targetSchema": {
    "schemaName": "shadowbase_migration_test",
    "tables": []
  }
}
```

**Important:** Explicit approval is required. A request without approval must be blocked.

**Expected Result:**
- Migration execution status
- Executed SQL statements
- Error details, if any
- Schema verification result

### 3.9 Execute Rollback

**Endpoint:** `/api/migrations/rollback`

**Method:** POST

**Purpose:** Executes supported rollback operations for previously successful migrations.

**Request Body:**

```json
{
  "approved": true
}
```

**Important:** Rollback requires explicit approval.

**Expected Result:**
- Rollback status
- Executed rollback statements
- Schema verification result
- Error details, if any

### 3.10 Retrieve Migration History

**Endpoint:** `/api/migrations/history`

**Method:** GET

**Purpose:** Retrieves previously recorded migration execution and rollback history.

**Expected Information:**
- Migration ID
- Migration type
- Start and end timestamps
- Execution status
- Error message
- Executed SQL statements
- Schema verification status

## 4. HTTP Status Codes

The application uses HTTP response status codes to communicate API results.

| Status Code | Meaning |
|---|---|
| 200 | Request completed successfully |
| 400 | Bad request |
| 404 | Requested resource not found |
| 500 | Internal server error |

Actual status codes depend on the API operation and its error handling.

## 5. Migration Execution Safety

ShadowBase applies multiple checks before executing migration operations:

1. Database target validation.
2. Migration SQL validation.
3. Explicit user approval.
4. Execution against the isolated migration database.
5. Post-migration schema verification.
6. Migration history recording.

## 6. Rollback Safety

- Rollback requires explicit approval.
- Only supported rollback operations are executed.
- Unsupported operations require manual review.
- Schema verification is performed after rollback.
- Rollback tracking is currently maintained in application memory.

## 7. Database Environments

**Source Database:** `shadowbase_db`

**Migration Test Database:** `shadowbase_migration_test`

The migration test database runs using MySQL inside Docker and is configured separately from the source database.

## 8. Testing Tools

- Postman
- Browser
- Frontend application
- Spring Boot application logs
- Docker MySQL environment

## 9. Limitations

- Rollback tracking is not persistent across application restarts.
- Automatic rollback currently supports successful ADD_COLUMN migrations.
- MySQL DDL operations may perform implicit commits.
- The database connection testing endpoint is restricted to localhost and 127.0.0.1 in the current implementation.
- The project is a migration testing sandbox and does not guarantee production-level zero downtime.

## 10. Project Information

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
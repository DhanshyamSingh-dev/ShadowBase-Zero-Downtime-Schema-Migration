# ShadowBase – System Architecture

## 1. Architecture Overview

ShadowBase follows a layered backend architecture with a frontend interface and two separate database environments.

The frontend communicates with the Spring Boot backend through REST APIs. The backend processes database connection testing, schema reading, schema comparison, migration planning, validation, execution, verification, migration history, and supported rollback operations.

The source database and isolated migration test database are configured separately to help prevent unintended changes to the source database.

## 2. System Architecture Diagram

```mermaid
flowchart TD
    A[User] --> B[Frontend Interface]

    B --> C[HTML]
    B --> D[CSS]
    B --> E[JavaScript]

    C --> F[Spring Boot REST APIs]
    D --> F
    E --> F

    F --> G[Controllers]
    G --> H[Services]

    H --> I[Database Connection Testing]
    H --> J[Schema Reader]
    H --> K[Schema Comparison]
    H --> L[Migration Planner]
    H --> M[Migration Validation]
    H --> N[Migration Execution]
    H --> O[Rollback Service]
    H --> P[Migration History Service]

    J --> Q[Source Database]
    K --> R[Migration Test Database]
    L --> R
    M --> R
    N --> R
    O --> R
    P --> S[Migration History Table]

    Q[(MySQL)]
    R[(Docker MySQL 8.0)]
    S[(Migration History)]
```

## 3. Technology Layers

### 3.1 Frontend Layer

Technologies:
- HTML
- CSS
- JavaScript

Responsibilities:
- Display the application dashboard.
- Accept database connection details.
- Test database connectivity through the backend API.
- Show database tables and column metadata.
- Provide schema comparison functionality.
- Generate and display migration plans.
- Display migration execution results.
- Display migration history.

### 3.2 Backend Layer

Technology:
- Java
- Spring Boot
- Maven

Responsibilities:
- Handle REST API requests.
- Test database connectivity using supplied connection details.
- Read database schema information.
- Compare current and target schemas.
- Generate migration SQL statements.
- Validate migration requests.
- Execute approved migrations.
- Verify database schema changes.
- Manage migration history.
- Execute supported rollback operations.

### 3.3 Database Layer

ShadowBase uses separate database environments.

**Source Database**
- MySQL database.
- Provides the original database schema for inspection.
- Used by the source schema reader.

**Migration Test Database**
- MySQL 8.0 running inside Docker.
- Separate database used for migration testing.
- Receives approved migration SQL statements.
- Used for post-migration schema verification.

**Migration History**
- Stores migration execution information.
- Maintains execution status, timestamps, error details, and SQL summaries.
- Records migration activity for history tracking.

## 4. Main Application Components

| Component | Responsibility |
|---|---|
| SchemaController | Handles schema-related API requests |
| DatabaseConnectionTestController | Handles database connection testing requests |
| DatabaseConnectionTestService | Tests database connectivity using supplied credentials |
| MigrationExecutionService | Executes approved migration operations |
| MigrationSimulationService | Coordinates migration simulation and execution |
| MigrationValidationService | Validates supported migration SQL |
| MigrationPlanService | Generates migration plans |
| RollbackService | Handles supported rollback operations |
| MigrationHistoryService | Stores and retrieves migration history |
| Schema DTOs | Transfer schema and column information |

## 5. Migration Workflow

1. User opens the ShadowBase frontend.
2. Frontend communicates with the backend through REST APIs.
3. User can test database connectivity using the database connection form.
4. Backend reads the current schema.
5. User provides the target schema.
6. Schema comparison identifies differences.
7. Migration planner generates SQL statements.
8. Migration validation checks supported operations.
9. Explicit approval is required before migration execution.
10. Approved migration statements execute against the isolated migration database.
11. Backend verifies the resulting database schema.
12. Migration execution results are stored in migration history.
13. Supported rollback operations can be executed with explicit approval.

## 6. Database Safety

ShadowBase uses a separate migration test database to reduce the risk of unintended changes to the source database.

Migration execution includes:
- Database target validation.
- Migration SQL validation.
- Explicit approval checks.
- Post-execution schema verification.
- Migration history recording.

The database connection testing endpoint tests the credentials supplied through the frontend. It does not change the backend's configured migration database connection.

The connection testing endpoint currently restricts connections to localhost and 127.0.0.1.

## 7. Current Limitations

- Rollback tracking is currently maintained in application memory.
- Rollback tracking is not persistent across application restarts.
- Automatic rollback currently supports successful ADD_COLUMN migrations.
- MySQL DDL operations may perform implicit commits.
- Production-level zero-downtime behavior has not been established through production traffic testing.
- Database connection testing is restricted to local database hosts.

## 8. Future Architecture Improvements

- Persistent rollback metadata.
- More advanced rollback strategies.
- Improved migration failure recovery.
- Stronger schema verification.
- Enhanced migration monitoring.
- Production-oriented deployment and compatibility testing.
- Support for additional database systems.

## 9. Project Information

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
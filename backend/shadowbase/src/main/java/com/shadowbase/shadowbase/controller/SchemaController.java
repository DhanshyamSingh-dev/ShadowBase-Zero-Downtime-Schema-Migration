
package com.shadowbase.shadowbase.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.shadowbase.shadowbase.entity.MigrationHistory;

import com.shadowbase.shadowbase.schema.SchemaDefinition;
import com.shadowbase.shadowbase.schema.SchemaDifference;
import com.shadowbase.shadowbase.schema.TargetSchemaDTO;
import com.shadowbase.shadowbase.schema.TableInfo;
import com.shadowbase.shadowbase.schema.MigrationExecutionResult;
import com.shadowbase.shadowbase.schema.MigrationSimulationRequest;
import com.shadowbase.shadowbase.schema.RollbackRequest;

import com.shadowbase.shadowbase.service.SchemaReaderService;
import com.shadowbase.shadowbase.service.SchemaComparisonService;
import com.shadowbase.shadowbase.service.MigrationPlanService;
import com.shadowbase.shadowbase.service.MigrationValidationService;
import com.shadowbase.shadowbase.service.MigrationSimulationService;
import com.shadowbase.shadowbase.service.RollbackService;
import com.shadowbase.shadowbase.service.MigrationHistoryService;
import com.shadowbase.shadowbase.service.MigrationSchemaReaderService;

@RestController
public class SchemaController {

    private final SchemaReaderService schemaReaderService;
    private final SchemaComparisonService comparisonService;
    private final MigrationPlanService planService;
    private final MigrationValidationService validationService;
    private final MigrationSimulationService simulationService;
    private final RollbackService rollbackService;
    private final MigrationHistoryService historyService;
    private final MigrationSchemaReaderService migrationSchemaReaderService;

    public SchemaController(
            SchemaReaderService schemaReaderService,
            SchemaComparisonService comparisonService,
            MigrationPlanService planService,
            MigrationValidationService validationService,
            MigrationSimulationService simulationService,
            RollbackService rollbackService,
            MigrationHistoryService historyService,
            MigrationSchemaReaderService migrationSchemaReaderService) {

        this.schemaReaderService = schemaReaderService;
        this.comparisonService = comparisonService;
        this.planService = planService;
        this.validationService = validationService;
        this.simulationService = simulationService;
        this.rollbackService = rollbackService;
        this.historyService = historyService;
        this.migrationSchemaReaderService = migrationSchemaReaderService;
    }

    // Read tables from primary database
    @GetMapping("/api/schema/tables")
    public List<TableInfo> getTables() {

        try {
            return schemaReaderService.getTables();

        } catch (Exception e) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to read database schema.",
                    e
            );
        }
    }

    // Compare table names
    @PostMapping("/api/schema/compare/tables")
    public Map<String, Object> compareTables(
            @RequestBody SchemaDefinition schema) {

        try {

            List<String> currentTables =
                    schemaReaderService.getTableNames();

            schema.setCurrentTables(currentTables);

            List<String> changes =
                    comparisonService.compareSchemas(schema);

            List<String> migrationPlan =
                    planService.generatePlan(changes);

            List<String> errors =
                    validationService.validatePlan(migrationPlan);

            Map<String, Object> response = new HashMap<>();

            response.put("currentTables", currentTables);
            response.put("targetTables", schema.getTargetTables());
            response.put("changes", changes);
            response.put("migrationPlan", migrationPlan);
            response.put("validationErrors", errors);
            response.put("valid", errors.isEmpty());

            return response;

        } catch (Exception e) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Full schema comparison failed.",
                    e
            );
        }
    }

    // Compare complete schema using isolated migration database
    @PostMapping("/api/schema/compare")
    public Map<String, Object> compareFullSchema(
            @RequestBody TargetSchemaDTO targetSchema) {

        try {

            // Read current schema from migration test database
            List<TableInfo> currentSchema =
                    migrationSchemaReaderService.getTables();

            List<SchemaDifference> differences =
                    comparisonService.compareSchemas(
                            currentSchema, targetSchema
                    );

            List<String> migrationPlan =
                    planService.generatePlan(
                            differences, targetSchema
                    );

            List<String> validationErrors =
                    validationService.validatePlan(migrationPlan);

            Map<String, Object> response = new HashMap<>();

            response.put("currentSchema", currentSchema);
            response.put("targetSchema", targetSchema);
            response.put("differences", differences);
            response.put("migrationPlan", migrationPlan);
            response.put("validationErrors", validationErrors);

            return response;

        } catch (Exception e) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Full schema comparison and migration planning failed.",
                    e
            );
        }
    }

    // Generate migration plan using isolated migration database
    @PostMapping("/api/migrations/plan")
    public Map<String, Object> generateMigrationPlan(
            @RequestBody TargetSchemaDTO targetSchema) {

        try {

            List<TableInfo> currentSchema =
                    migrationSchemaReaderService.getTables();

            List<SchemaDifference> differences =
                    comparisonService.compareSchemas(
                            currentSchema, targetSchema
                    );

            List<String> migrationPlan =
                    planService.generatePlan(
                            differences, targetSchema
                    );

            List<String> validationErrors =
                    validationService.validatePlan(migrationPlan);

            Map<String, Object> response = new HashMap<>();

            response.put("differences", differences);
            response.put("migrationPlan", migrationPlan);
            response.put("validationErrors", validationErrors);

            return response;

        } catch (Exception e) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Migration plan generation failed.",
                    e
            );
        }
    }

    // Execute migration simulation on isolated test database
    @PostMapping("/api/migrations/simulate")
    public MigrationExecutionResult simulateMigration(
            @RequestBody MigrationSimulationRequest request) {

        return simulationService.simulateMigration(request);
    }

    // Rollback the last supported successful migration
    @PostMapping("/api/migrations/rollback")
    public MigrationExecutionResult rollbackMigration(
            @RequestBody RollbackRequest request) {

        return rollbackService.rollback(request);
    }

    // Read schema from isolated migration database
    @GetMapping("/api/migrations/schema/tables")
    public List<TableInfo> getMigrationDatabaseTables() {

        try {

            return migrationSchemaReaderService.getTables();

        } catch (Exception e) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to read migration database schema.",
                    e
            );
        }
    }

    // Get all migration and rollback history
    @GetMapping("/api/migrations/history")
    public List<MigrationHistory> getMigrationHistory() {

        try {

            return historyService.getAllHistory();

        } catch (Exception e) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to fetch migration history.",
                    e
            );
        }
    }

    // Get one migration history record by ID
    @GetMapping("/api/migrations/history/{id}")
    public MigrationHistory getMigrationHistoryById(
            @PathVariable Long id) {

        try {

            return historyService.getHistoryById(id);

        } catch (IllegalArgumentException e) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    e.getMessage(),
                    e
            );

        } catch (Exception e) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to fetch migration history record.",
                    e
            );
        }
    }
}

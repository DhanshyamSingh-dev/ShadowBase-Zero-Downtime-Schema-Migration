
package com.shadowbase.shadowbase.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.shadowbase.shadowbase.schema.MigrationExecutionResult;
import com.shadowbase.shadowbase.schema.MigrationSimulationRequest;
import com.shadowbase.shadowbase.schema.SchemaDifference;
import com.shadowbase.shadowbase.schema.TargetSchemaDTO;
import com.shadowbase.shadowbase.schema.TableInfo;

@Service
public class MigrationSimulationService {

    private final MigrationSchemaReaderService schemaReaderService;
    private final SchemaComparisonService comparisonService;
    private final MigrationPlanService planService;
    private final MigrationValidationService validationService;
    private final MigrationExecutionService executionService;
    private final RollbackService rollbackService;

    public MigrationSimulationService(
            MigrationSchemaReaderService schemaReaderService,
            SchemaComparisonService comparisonService,
            MigrationPlanService planService,
            MigrationValidationService validationService,
            MigrationExecutionService executionService,
            RollbackService rollbackService) {

        this.schemaReaderService = schemaReaderService;
        this.comparisonService = comparisonService;
        this.planService = planService;
        this.validationService = validationService;
        this.executionService = executionService;
        this.rollbackService = rollbackService;
    }

    public MigrationExecutionResult simulateMigration(
            MigrationSimulationRequest request) {

        LocalDateTime startTime = LocalDateTime.now();

        try {

            if (request == null || request.getTargetSchema() == null
                    || request.getTargetSchema().getTables() == null) {

                throw new IllegalArgumentException(
                        "Target schema is missing."
                );
            }

            TargetSchemaDTO targetSchema = request.getTargetSchema();

            List<TableInfo> currentSchema =
                    schemaReaderService.getTables();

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

            if (!validationErrors.isEmpty()) {

                return createFailedResult(
                        startTime,
                        String.join("; ", validationErrors)
                );
            }

            if (migrationPlan.isEmpty()) {

                MigrationExecutionResult result =
                        new MigrationExecutionResult();

                result.setStartTime(startTime);
                result.setEndTime(LocalDateTime.now());
                result.setStatus("SUCCESS");
                result.setExecutedStatements(new ArrayList<>());
                result.setSchemaVerified(true);
                result.setVerificationMessage(
                        "No migration required. Schema already matches target."
                );

                return result;
            }

            if (!request.isApproved()) {

                return createFailedResult(
                        startTime,
                        "Migration execution blocked. Explicit approval is required."
                );
            }

            MigrationExecutionResult result =
                    executionService.executeMigration(migrationPlan);

            if (!"SUCCESS".equals(result.getStatus())) {
                return result;
            }

            List<TableInfo> updatedSchema =
                    schemaReaderService.getTables();

            List<SchemaDifference> remainingDifferences =
                    comparisonService.compareSchemas(
                            updatedSchema, targetSchema
                    );

            boolean verified = remainingDifferences.isEmpty();

            result.setSchemaVerified(verified);

            if (verified) {

                result.setVerificationMessage(
                        "Migration schema matches the requested target schema."
                );

                // Store rollback information after verified migration
                rollbackService.recordSuccessfulMigration(differences);

            } else {

                result.setVerificationMessage(
                        "Schema verification failed. "
                        + remainingDifferences.size()
                        + " differences remain."
                );
            }

            return result;

        } catch (Exception e) {

            return createFailedResult(startTime, e.getMessage());
        }
    }

    private MigrationExecutionResult createFailedResult(
            LocalDateTime startTime, String errorMessage) {

        MigrationExecutionResult result =
                new MigrationExecutionResult();

        result.setStartTime(startTime);
        result.setEndTime(LocalDateTime.now());
        result.setStatus("FAILED");
        result.setErrorMessage(errorMessage);
        result.setExecutedStatements(new ArrayList<>());
        result.setSchemaVerified(false);
        result.setVerificationMessage(
                "Migration could not be completed."
        );

        return result;
    }
}
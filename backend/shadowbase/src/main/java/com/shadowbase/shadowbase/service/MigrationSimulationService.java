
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
    private final MigrationHistoryService historyService;

    public MigrationSimulationService(
            MigrationSchemaReaderService schemaReaderService,
            SchemaComparisonService comparisonService,
            MigrationPlanService planService,
            MigrationValidationService validationService,
            MigrationExecutionService executionService,
            RollbackService rollbackService,
            MigrationHistoryService historyService) {

        this.schemaReaderService = schemaReaderService;
        this.comparisonService = comparisonService;
        this.planService = planService;
        this.validationService = validationService;
        this.executionService = executionService;
        this.rollbackService = rollbackService;
        this.historyService = historyService;
    }

    public MigrationExecutionResult simulateMigration(
            MigrationSimulationRequest request) {

        LocalDateTime startTime = LocalDateTime.now();

        MigrationExecutionResult result;

        try {

            if (request == null
                    || request.getTargetSchema() == null
                    || request.getTargetSchema().getTables() == null) {

                throw new IllegalArgumentException(
                        "Target schema is missing."
                );
            }

            TargetSchemaDTO targetSchema =
                    request.getTargetSchema();

            List<TableInfo> currentSchema =
                    schemaReaderService.getTables();

            List<SchemaDifference> differences =
                    comparisonService.compareSchemas(
                            currentSchema,
                            targetSchema
                    );

            List<String> migrationPlan =
                    planService.generatePlan(
                            differences,
                            targetSchema
                    );

            // No migration required
            if (migrationPlan.isEmpty()) {

                result = new MigrationExecutionResult();

                result.setStartTime(startTime);
                result.setEndTime(LocalDateTime.now());
                result.setStatus("SUCCESS");
                result.setExecutedStatements(new ArrayList<>());
                result.setSchemaVerified(true);

                result.setVerificationMessage(
                        "No migration required. Schema already matches target."
                );

            }

            // Check approval before validation
            else if (!request.isApproved()) {

                result = createFailedResult(
                        startTime,
                        "Migration execution blocked. Explicit approval is required."
                );

            }

            // Validate before execution
            else {

                List<String> validationErrors =
                        validationService.validatePlan(migrationPlan);

                if (!validationErrors.isEmpty()) {

                    result = createFailedResult(
                            startTime,
                            String.join("; ", validationErrors)
                    );

                } else {

                    result = executionService.executeMigration(
                            migrationPlan
                    );

                    if ("SUCCESS".equals(result.getStatus())) {

                        List<TableInfo> updatedSchema =
                                schemaReaderService.getTables();

                        List<SchemaDifference> remainingDifferences =
                                comparisonService.compareSchemas(
                                        updatedSchema,
                                        targetSchema
                                );

                        boolean verified =
                                remainingDifferences.isEmpty();

                        result.setSchemaVerified(verified);

                        if (verified) {

                            result.setVerificationMessage(
                                    "Migration schema matches the requested target schema."
                            );

                            rollbackService.recordSuccessfulMigration(
                                    differences
                            );

                        } else {

                            result.setVerificationMessage(
                                    "Schema verification failed. "
                                    + remainingDifferences.size()
                                    + " differences remain."
                            );
                        }
                    }
                }
            }

        } catch (Exception e) {

            result = createFailedResult(
                    startTime,
                    e.getMessage() != null
                            ? e.getMessage()
                            : "Unexpected migration error."
            );
        }

        // Save migration result in history
        try {

            historyService.saveHistory(
                    "EXECUTION",
                    result
            );

        } catch (Exception historyException) {

            String message =
                    "Migration history could not be saved: "
                    + historyException.getMessage();

            if (result.getVerificationMessage() == null) {

                result.setVerificationMessage(message);

            } else {

                result.setVerificationMessage(
                        result.getVerificationMessage()
                                + " " + message
                );
            }
        }

        return result;
    }

    private MigrationExecutionResult createFailedResult(
            LocalDateTime startTime,
            String errorMessage) {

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

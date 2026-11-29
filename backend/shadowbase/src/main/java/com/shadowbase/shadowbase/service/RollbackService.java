
package com.shadowbase.shadowbase.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;

import com.shadowbase.shadowbase.schema.MigrationExecutionResult;
import com.shadowbase.shadowbase.schema.MigrationSimulationRequest;
import com.shadowbase.shadowbase.schema.RollbackRequest;
import com.shadowbase.shadowbase.schema.SchemaDifference;
import com.shadowbase.shadowbase.schema.TableInfo;

@Service
public class RollbackService {

    private final MigrationExecutionService executionService;
    private final MigrationSchemaReaderService schemaReaderService;

    private List<String> rollbackStatements = new ArrayList<>();

    private static final Pattern DROP_COLUMN_PATTERN =
            Pattern.compile(
                "^ALTER TABLE `([A-Za-z][A-Za-z0-9_]*)` "
                + "DROP COLUMN `([A-Za-z][A-Za-z0-9_]*)`;$"
            );

    public RollbackService(
            MigrationExecutionService executionService,
            MigrationSchemaReaderService schemaReaderService) {

        this.executionService = executionService;
        this.schemaReaderService = schemaReaderService;
    }

    // Store rollback statements after successful migration
    public synchronized void recordSuccessfulMigration(
            List<SchemaDifference> differences) {

        List<String> statements = new ArrayList<>();

        if (differences == null || differences.isEmpty()) {
            rollbackStatements = statements;
            return;
        }

        for (SchemaDifference difference : differences) {

            if (!"ADD_COLUMN".equals(difference.getChangeType())) {
                rollbackStatements = new ArrayList<>();
                return;
            }

            String tableName = difference.getTableName();
            String columnName = difference.getColumnName();

            if (!isSafeIdentifier(tableName)
                    || !isSafeIdentifier(columnName)) {

                rollbackStatements = new ArrayList<>();
                return;
            }

            statements.add(
                "ALTER TABLE `" + tableName
                + "` DROP COLUMN `" + columnName + "`;"
            );
        }

        rollbackStatements = statements;
    }

    // Execute approved rollback and verify the result
    public synchronized MigrationExecutionResult rollback(
            RollbackRequest request) {

        LocalDateTime startTime = LocalDateTime.now();

        if (request == null || !request.isApproved()) {
            return createFailedResult(
                    startTime,
                    "Rollback blocked. Explicit approval is required."
            );
        }

        if (rollbackStatements.isEmpty()) {
            return createFailedResult(
                    startTime,
                    "No supported rollback operation is available."
            );
        }

        List<String> statements =
                new ArrayList<>(rollbackStatements);

        MigrationExecutionResult result =
                executionService.executeRollback(statements);

        if (!"SUCCESS".equals(result.getStatus())) {
            return result;
        }

        try {

            List<TableInfo> currentSchema =
                    schemaReaderService.getTables();

            boolean verified = true;

            for (String sql : statements) {

                Matcher matcher =
                        DROP_COLUMN_PATTERN.matcher(sql);

                if (!matcher.matches()) {
                    verified = false;
                    break;
                }

                String tableName = matcher.group(1);
                String columnName = matcher.group(2);

                for (TableInfo table : currentSchema) {

                    if (table.getTableName()
                            .equalsIgnoreCase(tableName)) {

                        boolean columnExists =
                                table.getColumns().stream()
                                .anyMatch(column ->
                                    column.getColumnName()
                                    .equalsIgnoreCase(columnName)
                                );

                        if (columnExists) {
                            verified = false;
                        }
                    }
                }
            }

            result.setSchemaVerified(verified);

            if (verified) {

                result.setVerificationMessage(
                        "Rollback completed. Added columns were removed successfully."
                );

                clearRollback();

            } else {

                result.setStatus("FAILED");
                result.setErrorMessage(
                        "Rollback schema verification failed."
                );

                result.setVerificationMessage(
                        "One or more columns still exist after rollback."
                );
            }

        } catch (Exception e) {

            result.setStatus("FAILED");
            result.setErrorMessage(e.getMessage());
            result.setSchemaVerified(false);
            result.setVerificationMessage(
                    "Unable to verify rollback schema."
            );

        }

        result.setEndTime(LocalDateTime.now());

        return result;
    }

    public synchronized List<String> getRollbackStatements() {
        return new ArrayList<>(rollbackStatements);
    }

    public synchronized void clearRollback() {
        rollbackStatements.clear();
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
                "Rollback could not be completed."
        );

        return result;
    }

    private boolean isSafeIdentifier(String identifier) {

        return identifier != null
                && identifier.matches("[A-Za-z][A-Za-z0-9_]*");
    }
}
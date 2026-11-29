
package com.shadowbase.shadowbase.service;

import java.sql.Connection;
import java.sql.Statement;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;

import com.shadowbase.shadowbase.schema.MigrationExecutionResult;

@Service
public class MigrationExecutionService {

    private final DataSource migrationDataSource;
    private final MigrationValidationService validationService;

    public MigrationExecutionService(
            @Qualifier("migrationDataSource")
            DataSource migrationDataSource,
            MigrationValidationService validationService) {

        this.migrationDataSource = migrationDataSource;
        this.validationService = validationService;
    }

    // Execute normal migration SQL
    public MigrationExecutionResult executeMigration(
            List<String> approvedSql) {

        return executeStatements(approvedSql, false);
    }

    // Execute validated rollback SQL
    public MigrationExecutionResult executeRollback(
            List<String> rollbackSql) {

        return executeStatements(rollbackSql, true);
    }

    // Common controlled SQL execution method
    private MigrationExecutionResult executeStatements(
            List<String> sqlStatements,
            boolean rollback) {

        MigrationExecutionResult result =
                new MigrationExecutionResult();

        result.setStartTime(LocalDateTime.now());

        List<String> executedStatements = new ArrayList<>();
        result.setExecutedStatements(executedStatements);

        try {

            if (sqlStatements == null || sqlStatements.isEmpty()) {
                throw new IllegalArgumentException(
                        "No SQL statements provided."
                );
            }

            List<String> validationErrors;

            if (rollback) {
                validationErrors =
                        validationService.validateRollbackPlan(sqlStatements);
            } else {
                validationErrors =
                        validationService.validatePlan(sqlStatements);
            }

            if (!validationErrors.isEmpty()) {
                throw new IllegalArgumentException(
                        String.join("; ", validationErrors)
                );
            }

            try (Connection connection =
                         migrationDataSource.getConnection()) {

                if (!"shadowbase_migration_test".equals(
                        connection.getCatalog())) {

                    throw new IllegalStateException(
                            "Execution blocked: unsafe database target."
                    );
                }

                try (Statement statement =
                             connection.createStatement()) {

                    for (String sql : sqlStatements) {

                        statement.executeUpdate(sql);
                        executedStatements.add(sql);
                    }
                }
            }

            result.setStatus("SUCCESS");
            result.setErrorMessage(null);

        } catch (Exception e) {

            result.setStatus("FAILED");
            result.setErrorMessage(e.getMessage());

        } finally {

            result.setEndTime(LocalDateTime.now());
        }

        return result;
    }
}
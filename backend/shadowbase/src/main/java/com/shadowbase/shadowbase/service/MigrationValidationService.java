
package com.shadowbase.shadowbase.service;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;

@Service
public class MigrationValidationService {

    private static final Pattern CREATE_TABLE_PATTERN = Pattern.compile(
        "^CREATE TABLE IF NOT EXISTS `[A-Za-z][A-Za-z0-9_]*` "
        + "\\(id BIGINT PRIMARY KEY AUTO_INCREMENT\\);$"
    );

    private static final Pattern ALTER_COLUMN_PATTERN = Pattern.compile(
        "^ALTER TABLE `[A-Za-z][A-Za-z0-9_]*` "
        + "(ADD COLUMN|MODIFY COLUMN) "
        + "`[A-Za-z][A-Za-z0-9_]*` "
        + "(VARCHAR|CHAR|TEXT|TINYTEXT|MEDIUMTEXT|LONGTEXT|"
        + "BIGINT|INT|INTEGER|SMALLINT|TINYINT|DECIMAL|NUMERIC|"
        + "FLOAT|DOUBLE|DATE|DATETIME|TIMESTAMP|TIME|BOOLEAN|"
        + "BIT|BINARY|VARBINARY|BLOB)"
        + "(\\([0-9]{1,5}\\))? "
        + "(NULL|NOT NULL);$"
    );

    // Only for controlled rollback operations
    private static final Pattern DROP_COLUMN_PATTERN = Pattern.compile(
        "^ALTER TABLE `[A-Za-z][A-Za-z0-9_]*` "
        + "DROP COLUMN `[A-Za-z][A-Za-z0-9_]*`;$"
    );

    public List<String> validatePlan(List<String> migrationPlan) {

        List<String> errors = new ArrayList<>();

        if (migrationPlan == null) {
            errors.add("Migration plan is missing.");
            return errors;
        }

        if (migrationPlan.isEmpty()) {
            return errors;
        }

        for (String statement : migrationPlan) {

            if (statement == null || statement.isBlank()) {
                errors.add("Empty migration statement detected.");
                continue;
            }

            if (statement.startsWith("MANUAL REVIEW REQUIRED:")) {
                errors.add(statement);
                continue;
            }

            if (CREATE_TABLE_PATTERN.matcher(statement).matches()) {
                continue;
            }

            if (ALTER_COLUMN_PATTERN.matcher(statement).matches()) {
                continue;
            }

            errors.add(
                "Unsupported or unsafe migration statement: " + statement
            );
        }

        return errors;
    }

    // Separate validation for rollback SQL
    public List<String> validateRollbackPlan(
            List<String> rollbackPlan) {

        List<String> errors = new ArrayList<>();

        if (rollbackPlan == null || rollbackPlan.isEmpty()) {
            errors.add("Rollback plan is missing or empty.");
            return errors;
        }

        for (String statement : rollbackPlan) {

            if (statement == null || statement.isBlank()) {
                errors.add("Empty rollback statement detected.");
                continue;
            }

            if (!DROP_COLUMN_PATTERN.matcher(statement).matches()) {
                errors.add(
                    "Unsupported or unsafe rollback statement: " + statement
                );
            }
        }

        return errors;
    }
}
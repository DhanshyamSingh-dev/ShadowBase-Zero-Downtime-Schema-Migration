
package com.shadowbase.shadowbase;

import static org.junit.jupiter.api.Assertions.*;

import java.util.List;

import org.junit.jupiter.api.Test;

import com.shadowbase.shadowbase.service.MigrationValidationService;

class MigrationValidationServiceTests {

    private final MigrationValidationService validationService =
            new MigrationValidationService();

    @Test
    void acceptsSafeMigrationStatement() {

        List<String> plan = List.of(
            "ALTER TABLE `products` ADD COLUMN `negative_test_column` VARCHAR(100) NULL;"
        );

        List<String> errors = validationService.validatePlan(plan);

        assertTrue(errors.isEmpty());
    }

    @Test
    void rejectsUnsupportedSql() {

        List<String> plan = List.of(
            "DROP TABLE `products`;"
        );

        List<String> errors = validationService.validatePlan(plan);

        assertFalse(errors.isEmpty());
        assertTrue(errors.get(0).startsWith(
            "Unsupported or unsafe migration statement:"
        ));
    }

    @Test
    void rejectsDropColumnInNormalMigration() {

        List<String> plan = List.of(
            "ALTER TABLE `products` DROP COLUMN `price`;"
        );

        List<String> errors = validationService.validatePlan(plan);

        assertFalse(errors.isEmpty());
    }

    @Test
    void rejectsMultipleSqlStatements() {

        List<String> plan = List.of(
            "ALTER TABLE `products` ADD COLUMN `test_column` VARCHAR(100) NULL; DROP TABLE `products`;"
        );

        List<String> errors = validationService.validatePlan(plan);

        assertFalse(errors.isEmpty());
    }

    @Test
    void rejectsManualReviewStatement() {

        List<String> plan = List.of(
            "MANUAL REVIEW REQUIRED: Table removal - products"
        );

        List<String> errors = validationService.validatePlan(plan);

        assertFalse(errors.isEmpty());
    }
}

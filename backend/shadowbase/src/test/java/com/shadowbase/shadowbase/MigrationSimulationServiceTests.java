
package com.shadowbase.shadowbase;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;

import com.shadowbase.shadowbase.schema.MigrationExecutionResult;
import com.shadowbase.shadowbase.schema.MigrationSimulationRequest;
import com.shadowbase.shadowbase.schema.TargetSchemaDTO;
import com.shadowbase.shadowbase.service.MigrationHistoryService;
import com.shadowbase.shadowbase.service.MigrationExecutionService;
import com.shadowbase.shadowbase.service.MigrationPlanService;
import com.shadowbase.shadowbase.service.MigrationSchemaReaderService;
import com.shadowbase.shadowbase.service.MigrationSimulationService;
import com.shadowbase.shadowbase.service.MigrationValidationService;
import com.shadowbase.shadowbase.service.RollbackService;
import com.shadowbase.shadowbase.service.SchemaComparisonService;

import java.util.ArrayList;

import static org.mockito.Mockito.mock;

class MigrationSimulationServiceTests {

    private final MigrationSimulationService simulationService =
            new MigrationSimulationService(
                    mock(MigrationSchemaReaderService.class),
                    mock(SchemaComparisonService.class),
                    mock(MigrationPlanService.class),
                    mock(MigrationValidationService.class),
                    mock(MigrationExecutionService.class),
                    mock(RollbackService.class),
                    mock(MigrationHistoryService.class)
            );

    @Test
    void shouldRejectNullRequest() {

        MigrationExecutionResult result =
                simulationService.simulateMigration(null);

        assertEquals("FAILED", result.getStatus());
        assertEquals("Target schema is missing.", result.getErrorMessage());
        assertTrue(result.getExecutedStatements().isEmpty());
    }

    @Test
    void shouldRejectMissingTargetSchema() {

        MigrationSimulationRequest request =
                new MigrationSimulationRequest();

        request.setApproved(true);

        MigrationExecutionResult result =
                simulationService.simulateMigration(request);

        assertEquals("FAILED", result.getStatus());
        assertEquals("Target schema is missing.", result.getErrorMessage());
    }

    @Test
    void shouldRejectMissingTablesList() {

        TargetSchemaDTO targetSchema = new TargetSchemaDTO();
        targetSchema.setSchemaName("shadowbase_migration_test");
        targetSchema.setTables(null);

        MigrationSimulationRequest request =
                new MigrationSimulationRequest();

        request.setTargetSchema(targetSchema);
        request.setApproved(true);

        MigrationExecutionResult result =
                simulationService.simulateMigration(request);

        assertEquals("FAILED", result.getStatus());
        assertEquals("Target schema is missing.", result.getErrorMessage());
    }
}

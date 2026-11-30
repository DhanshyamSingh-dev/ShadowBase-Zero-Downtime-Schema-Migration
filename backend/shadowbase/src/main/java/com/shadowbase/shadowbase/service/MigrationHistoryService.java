
package com.shadowbase.shadowbase.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import jakarta.annotation.PostConstruct;

import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import com.shadowbase.shadowbase.schema.MigrationExecutionResult;

@Service
public class MigrationHistoryService {

    private final JdbcTemplate jdbcTemplate;

    public MigrationHistoryService(
            @Qualifier("migrationDataSource")
            DataSource migrationDataSource) {

        this.jdbcTemplate = new JdbcTemplate(migrationDataSource);
    }

    // Automatically create migration history table
    @PostConstruct
    public void createHistoryTable() {

        String sql = """
                CREATE TABLE IF NOT EXISTS migration_history (
                    id BIGINT AUTO_INCREMENT PRIMARY KEY,
                    migration_type VARCHAR(50) NOT NULL,
                    start_time DATETIME(6),
                    end_time DATETIME(6),
                    status VARCHAR(20),
                    error_message TEXT,
                    executed_statements LONGTEXT,
                    schema_verified BOOLEAN,
                    verification_message TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
                """;

        jdbcTemplate.execute(sql);
    }

    // Save migration execution result
    public void saveHistory(
            String migrationType,
            MigrationExecutionResult result) {

        if (result == null) {
            throw new IllegalArgumentException(
                    "Migration execution result cannot be null."
            );
        }

        List<String> statements = result.getExecutedStatements();

        String executedSql = statements == null
                ? ""
                : String.join("\n", statements);

        String sql = """
                INSERT INTO migration_history (
                    migration_type,
                    start_time,
                    end_time,
                    status,
                    error_message,
                    executed_statements,
                    schema_verified,
                    verification_message
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """;

        jdbcTemplate.update(
                sql,
                migrationType,
                result.getStartTime(),
                result.getEndTime(),
                result.getStatus(),
                result.getErrorMessage(),
                executedSql,
                result.isSchemaVerified(),
                result.getVerificationMessage()
        );
    }

    // Retrieve all migration history records
    public List<Map<String, Object>> getAllHistory() {

        String sql = """
                SELECT *
                FROM migration_history
                ORDER BY id DESC
                """;

        return new ArrayList<>(
                jdbcTemplate.queryForList(sql)
        );
    }
}

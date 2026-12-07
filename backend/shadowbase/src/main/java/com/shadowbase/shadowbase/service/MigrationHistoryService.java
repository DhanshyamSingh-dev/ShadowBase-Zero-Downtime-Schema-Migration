
package com.shadowbase.shadowbase.service;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.UUID;

import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Service;

import com.shadowbase.shadowbase.entity.MigrationHistory;
import com.shadowbase.shadowbase.schema.MigrationExecutionResult;

@Service
public class MigrationHistoryService {

    private final JdbcTemplate jdbcTemplate;

    public MigrationHistoryService(
            @Qualifier("migrationDataSource") DataSource migrationDataSource) {

        this.jdbcTemplate = new JdbcTemplate(migrationDataSource);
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

        String migrationId = UUID.randomUUID().toString();

        String sql = """
                INSERT INTO migration_history (
                    migration_id,
                    migration_type,
                    description,
                    sql_summary,
                    start_time,
                    end_time,
                    status,
                    error_message,
                    executed_statements,
                    schema_verified,
                    verification_message
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """;

        jdbcTemplate.update(
                sql,
                migrationId,
                migrationType,
                migrationType,
                executedSql,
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
    public List<MigrationHistory> getAllHistory() {

        String sql = """
                SELECT id, migration_id,
                       COALESCE(NULLIF(description, ''), migration_type) AS description,
                       COALESCE(NULLIF(sql_summary, ''), NULLIF(executed_statements, '')) AS sql_summary,
                       executed_statements,
                       error_message,
                       verification_message,
                       status, start_time, end_time, created_at
                FROM migration_history
                ORDER BY id DESC
                """;

        return jdbcTemplate.query(sql, historyRowMapper());
    }

    // Retrieve one migration history record with complete details
    public MigrationHistory getHistoryById(Long id) {

        String sql = """
                SELECT id, migration_id,
                       COALESCE(NULLIF(description, ''), migration_type) AS description,
                       COALESCE(NULLIF(sql_summary, ''), NULLIF(executed_statements, '')) AS sql_summary,
                       executed_statements,
                       error_message,
                       verification_message,
                       status, start_time, end_time, created_at
                FROM migration_history
                WHERE id = ?
                """;

        List<MigrationHistory> records =
                jdbcTemplate.query(sql, historyRowMapper(), id);

        if (records.isEmpty()) {
            throw new IllegalArgumentException(
                    "Migration history record not found: " + id
            );
        }

        return records.get(0);
    }

    private RowMapper<MigrationHistory> historyRowMapper() {

        return new RowMapper<MigrationHistory>() {

            @Override
            public MigrationHistory mapRow(
                    ResultSet rs, int rowNum) throws SQLException {

                MigrationHistory history = new MigrationHistory();

                history.setId(rs.getLong("id"));
                history.setMigrationId(rs.getString("migration_id"));
                history.setDescription(rs.getString("description"));
                history.setSqlSummary(rs.getString("sql_summary"));
                history.setExecutedStatements(
                        rs.getString("executed_statements")
                );
                history.setErrorMessage(rs.getString("error_message"));
                history.setVerificationMessage(
                        rs.getString("verification_message")
                );
                history.setStatus(rs.getString("status"));

                if (rs.getTimestamp("start_time") != null) {
                    history.setStartTime(
                            rs.getTimestamp("start_time").toLocalDateTime()
                    );
                }

                if (rs.getTimestamp("end_time") != null) {
                    history.setEndTime(
                            rs.getTimestamp("end_time").toLocalDateTime()
                    );
                }

                if (rs.getTimestamp("created_at") != null) {
                    history.setCreatedAt(
                            rs.getTimestamp("created_at").toLocalDateTime()
                    );
                }

                return history;
            }
        };
    }
}

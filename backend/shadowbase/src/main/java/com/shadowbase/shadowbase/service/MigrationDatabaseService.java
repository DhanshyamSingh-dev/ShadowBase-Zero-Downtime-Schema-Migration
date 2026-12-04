
package com.shadowbase.shadowbase.service;

import java.sql.Connection;
import java.util.List;
import java.util.Map;

import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class MigrationDatabaseService {

    private final DataSource migrationDataSource;
    private final JdbcTemplate jdbcTemplate;

    public MigrationDatabaseService(
            @Qualifier("migrationDataSource")
            DataSource migrationDataSource) {

        this.migrationDataSource = migrationDataSource;
        this.jdbcTemplate = new JdbcTemplate(migrationDataSource);
    }

    public String getDatabaseName() throws Exception {

        try (Connection connection =
                migrationDataSource.getConnection()) {

            return connection.getCatalog();
        }
    }

    // Fetch actual product records from Docker database
    public List<Map<String, Object>> getProducts() {

        String sql = """
                SELECT *
                FROM products
                ORDER BY id
                """;

        return jdbcTemplate.queryForList(sql);
    }
}

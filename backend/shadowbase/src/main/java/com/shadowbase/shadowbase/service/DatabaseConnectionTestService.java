
package com.shadowbase.shadowbase.service;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

import org.springframework.stereotype.Service;

import com.shadowbase.shadowbase.dto.DatabaseConnectionTestRequest;
import com.shadowbase.shadowbase.dto.DatabaseConnectionTestResponse;

@Service
public class DatabaseConnectionTestService {

    public DatabaseConnectionTestResponse testConnection(
            DatabaseConnectionTestRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Connection details are required."
            );
        }

        String host = request.getHost() == null
                ? "" : request.getHost().trim();

        String database = request.getDatabase() == null
                ? "" : request.getDatabase().trim();

        String username = request.getUsername() == null
                ? "" : request.getUsername().trim();

        String password = request.getPassword();

        int port = request.getPort();

        // Restrict connection testing to local MySQL.
        if (!host.equalsIgnoreCase("localhost")
                && !host.equals("127.0.0.1")) {

            throw new IllegalArgumentException(
                    "Only localhost and 127.0.0.1 are allowed."
            );
        }

        if (port < 1 || port > 65535) {
            throw new IllegalArgumentException(
                    "Please enter a valid port number."
            );
        }

        if (!database.matches("[A-Za-z0-9_]+")) {
            throw new IllegalArgumentException(
                    "Invalid database name."
            );
        }

        if (username.isBlank() || password == null
                || password.isBlank()) {

            throw new IllegalArgumentException(
                    "Username and password are required."
            );
        }

        String jdbcUrl =
                "jdbc:mysql://" + host + ":" + port + "/"
                + database
                + "?connectTimeout=5000&socketTimeout=5000";

        Properties properties = new Properties();

        properties.setProperty("user", username);
        properties.setProperty("password", password);

        try (Connection connection =
                DriverManager.getConnection(jdbcUrl, properties)) {

            if (connection.isValid(3)) {

                return new DatabaseConnectionTestResponse(
                        true,
                        "Database connection successful!",
                        database
                );
            }

            return new DatabaseConnectionTestResponse(
                    false,
                    "Database connection could not be verified.",
                    database
            );

        } catch (SQLException e) {

            // Do not log or return database credentials or raw SQL errors.
            return new DatabaseConnectionTestResponse(
                    false,
                    "Connection failed. Please check your host, port, "
                    + "database name, username and password.",
                    database
            );
        }
    }
}

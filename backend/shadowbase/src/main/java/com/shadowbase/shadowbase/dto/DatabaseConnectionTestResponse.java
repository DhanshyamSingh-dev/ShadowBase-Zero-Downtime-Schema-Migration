
package com.shadowbase.shadowbase.dto;

public record DatabaseConnectionTestResponse(
        boolean connected,
        String message,
        String databaseName
) {
}

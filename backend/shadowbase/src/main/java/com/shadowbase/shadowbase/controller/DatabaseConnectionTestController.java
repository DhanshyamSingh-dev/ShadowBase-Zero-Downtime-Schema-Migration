
package com.shadowbase.shadowbase.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.shadowbase.shadowbase.dto.DatabaseConnectionTestRequest;
import com.shadowbase.shadowbase.dto.DatabaseConnectionTestResponse;
import com.shadowbase.shadowbase.service.DatabaseConnectionTestService;

@RestController
public class DatabaseConnectionTestController {

    private final DatabaseConnectionTestService testService;

    public DatabaseConnectionTestController(
            DatabaseConnectionTestService testService) {

        this.testService = testService;
    }

    @PostMapping("/api/database/test-connection")
    public ResponseEntity<DatabaseConnectionTestResponse> testConnection(
            @RequestBody DatabaseConnectionTestRequest request) {

        try {

            DatabaseConnectionTestResponse response =
                    testService.testConnection(request);

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(
                        new DatabaseConnectionTestResponse(
                            false,
                            e.getMessage(),
                            null
                        )
                    );
        }
    }
}

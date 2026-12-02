
package com.shadowbase.shadowbase.service;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.shadowbase.shadowbase.entity.MigrationHistory;
import com.shadowbase.shadowbase.repository.MigrationHistoryRepository;
import com.shadowbase.shadowbase.schema.MigrationExecutionResult;

@Service
public class MigrationHistoryService {

    private final MigrationHistoryRepository historyRepository;

    public MigrationHistoryService(
            MigrationHistoryRepository historyRepository) {

        this.historyRepository = historyRepository;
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

        MigrationHistory history = new MigrationHistory();

        history.setMigrationId(UUID.randomUUID().toString());
        history.setDescription(migrationType);
        history.setSqlSummary(executedSql);
        history.setStatus(result.getStatus());
        history.setStartTime(result.getStartTime());
        history.setEndTime(result.getEndTime());

        historyRepository.save(history);
    }

    // Retrieve all migration history records
    public List<MigrationHistory> getAllHistory() {

        return historyRepository.findAll(
                org.springframework.data.domain.Sort
                        .by(org.springframework.data.domain.Sort.Direction.DESC, "id")
        );
    }

    // Retrieve one migration history record
    public MigrationHistory getHistoryById(Long id) {

        return historyRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Migration history record not found: " + id
                ));
    }
}

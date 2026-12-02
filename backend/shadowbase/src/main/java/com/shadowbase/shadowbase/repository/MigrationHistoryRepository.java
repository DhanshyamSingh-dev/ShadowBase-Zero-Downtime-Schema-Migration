
package com.shadowbase.shadowbase.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.shadowbase.shadowbase.entity.MigrationHistory;

@Repository
public interface MigrationHistoryRepository
        extends JpaRepository<MigrationHistory, Long> {

}

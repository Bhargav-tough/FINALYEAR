package com.bankguard.repository;

import com.bankguard.model.AlertEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AlertRepository extends JpaRepository<AlertEntity, Long> {
    List<AlertEntity> findTop20ByOrderByCreatedAtDesc();
}

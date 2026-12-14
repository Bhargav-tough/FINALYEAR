package com.bankguard.repository;

import com.bankguard.model.TransactionEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TransactionRepository extends JpaRepository<TransactionEntity, Long> {
    Optional<TransactionEntity> findByTransactionId(String transactionId);
    Page<TransactionEntity> findByType(String type, Pageable pageable);
    Page<TransactionEntity> findByIsFraud(Boolean isFraud, Pageable pageable);
    Page<TransactionEntity> findByTypeAndIsFraud(String type, Boolean isFraud, Pageable pageable);
    long countByIsFraud(Boolean isFraud);
}

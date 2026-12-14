package com.bankguard.controller;

import com.bankguard.dto.TransactionRequest;
import com.bankguard.kafka.TransactionProducer;
import com.bankguard.model.AlertEntity;
import com.bankguard.model.TransactionEntity;
import com.bankguard.repository.AlertRepository;
import com.bankguard.repository.TransactionRepository;
import com.bankguard.service.AlertStreamService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class TransactionController {

    private final TransactionProducer producer;
    private final TransactionRepository transactionRepository;
    private final AlertRepository alertRepository;
    private final AlertStreamService alertStreamService;

    public TransactionController(
            TransactionProducer producer,
            TransactionRepository transactionRepository,
            AlertRepository alertRepository,
            AlertStreamService alertStreamService) {
        this.producer = producer;
        this.transactionRepository = transactionRepository;
        this.alertRepository = alertRepository;
        this.alertStreamService = alertStreamService;
    }

    @PostMapping("/transactions")
    public ResponseEntity<Map<String, Object>> submitTransaction(@Valid @RequestBody TransactionRequest request) {
        if (request.getTransactionId() == null || request.getTransactionId().isBlank()) {
            request.setTransactionId("TXN" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase());
        }
        producer.publishRawTransaction(request);
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(Map.of(
                "success", true,
                "transactionId", request.getTransactionId(),
                "status", "QUEUED_FOR_SCORING"
        ));
    }

    @GetMapping("/transactions")
    public Map<String, Object> listTransactions(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "50") int limit,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Boolean fraud) {
        int safePage = Math.max(page - 1, 0);
        int safeLimit = Math.min(Math.max(limit, 1), 200);
        PageRequest pageable = PageRequest.of(safePage, safeLimit, Sort.by(Sort.Direction.DESC, "createdAt"));

        Page<TransactionEntity> result;
        if (type != null && !type.isBlank() && fraud != null) {
            result = transactionRepository.findByTypeAndIsFraud(type, fraud, pageable);
        } else if (type != null && !type.isBlank()) {
            result = transactionRepository.findByType(type, pageable);
        } else if (fraud != null) {
            result = transactionRepository.findByIsFraud(fraud, pageable);
        } else {
            result = transactionRepository.findAll(pageable);
        }

        return Map.of(
                "success", true,
                "transactions", result.getContent(),
                "total", result.getTotalElements(),
                "page", page,
                "limit", safeLimit
        );
    }

    @GetMapping("/alerts")
    public Map<String, Object> listAlerts() {
        List<AlertEntity> alerts = alertRepository.findTop20ByOrderByCreatedAtDesc();
        return Map.of("success", true, "alerts", alerts);
    }

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        long total = transactionRepository.count();
        long fraud = transactionRepository.countByIsFraud(true);
        return Map.of(
                "success", true,
                "totalTransactions", total,
                "fraudTransactions", fraud,
                "legitimateTransactions", total - fraud
        );
    }

    @GetMapping(value = "/stream/alerts", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamAlerts() {
        return alertStreamService.subscribe();
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "ok", "service", "bankguard-backend");
    }
}

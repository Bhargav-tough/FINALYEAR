package com.bankguard.kafka;

import com.bankguard.dto.TransactionRequest;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
public class TransactionProducer {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    public TransactionProducer(KafkaTemplate<String, Object> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void publishRawTransaction(TransactionRequest request) {
        kafkaTemplate.send(KafkaTopics.TRANSACTIONS, request.getTransactionId(), request);
    }

    public void publishScoredTransaction(Object scoredEvent, String key) {
        kafkaTemplate.send(KafkaTopics.SCORED_TRANSACTIONS, key, scoredEvent);
    }

    public void publishAlert(Object alertEvent, String key) {
        kafkaTemplate.send(KafkaTopics.ALERTS, key, alertEvent);
    }
}

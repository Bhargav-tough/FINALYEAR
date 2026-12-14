package com.bankguard.kafka;

import com.bankguard.dto.MlPredictionResponse;
import com.bankguard.dto.TransactionRequest;
import com.bankguard.model.AlertEntity;
import com.bankguard.model.TransactionEntity;
import com.bankguard.repository.AlertRepository;
import com.bankguard.repository.TransactionRepository;
import com.bankguard.service.AlertStreamService;
import com.bankguard.service.MlClientService;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
public class TransactionConsumer {

    private final MlClientService mlClientService;
    private final TransactionRepository transactionRepository;
    private final AlertRepository alertRepository;
    private final TransactionProducer producer;
    private final AlertStreamService alertStreamService;

    public TransactionConsumer(
            MlClientService mlClientService,
            TransactionRepository transactionRepository,
            AlertRepository alertRepository,
            TransactionProducer producer,
            AlertStreamService alertStreamService) {
        this.mlClientService = mlClientService;
        this.transactionRepository = transactionRepository;
        this.alertRepository = alertRepository;
        this.producer = producer;
        this.alertStreamService = alertStreamService;
    }

    @KafkaListener(topics = KafkaTopics.TRANSACTIONS, groupId = "bankguard-fraud-group")
    public void consumeTransaction(TransactionRequest req) {
        MlPredictionResponse ml = mlClientService.predict(req);
        if (ml == null) return;

        TransactionEntity entity = new TransactionEntity();
        entity.setTransactionId(req.getTransactionId());
        entity.setType(req.getType());
        entity.setStep(req.getStep());
        entity.setAmount(req.getAmount());
        entity.setOldbalanceOrg(req.getOldbalanceOrg());
        entity.setNewbalanceOrig(req.getNewbalanceOrig());
        entity.setOldbalanceDest(req.getOldbalanceDest());
        entity.setNewbalanceDest(req.getNewbalanceDest());
        entity.setIsFraud(ml.isFraud());
        entity.setFraudProbability(ml.getFraudProbability());
        entity.setRiskLevel(ml.getRiskLevel());
        entity.setPredictionLabel(ml.getPredictionLabel());
        if (ml.getEngineeredFeatures() != null) {
            entity.setBalanceChange(ml.getEngineeredFeatures().get("balance_change"));
            entity.setDestinationChange(ml.getEngineeredFeatures().get("destination_change"));
            entity.setAmountRatio(ml.getEngineeredFeatures().get("amount_ratio"));
        }

        TransactionEntity saved = transactionRepository.save(entity);
        producer.publishScoredTransaction(saved, saved.getTransactionId());
        alertStreamService.broadcast("transaction", saved);

        if (Boolean.TRUE.equals(saved.getIsFraud())) {
            AlertEntity alert = new AlertEntity();
            alert.setTransactionId(saved.getTransactionId());
            alert.setRiskLevel(saved.getRiskLevel());
            alert.setFraudProbability(saved.getFraudProbability());
            AlertEntity savedAlert = alertRepository.save(alert);
            producer.publishAlert(savedAlert, savedAlert.getTransactionId());
            alertStreamService.broadcast("alert", savedAlert);
        }
    }
}

package com.bankguard.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "transactions")
public class TransactionEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "transaction_id", nullable = false, unique = true)
    private String transactionId;

    @Column(nullable = false)
    private String type;

    @Column(nullable = false)
    private Integer step;

    @Column(nullable = false)
    private Double amount;

    @Column(name = "oldbalance_org", nullable = false)
    private Double oldbalanceOrg;

    @Column(name = "newbalance_orig", nullable = false)
    private Double newbalanceOrig;

    @Column(name = "oldbalance_dest", nullable = false)
    private Double oldbalanceDest;

    @Column(name = "newbalance_dest", nullable = false)
    private Double newbalanceDest;

    @Column(name = "is_fraud", nullable = false)
    private Boolean isFraud;

    @Column(name = "fraud_probability", nullable = false)
    private Double fraudProbability;

    @Column(name = "risk_level", nullable = false)
    private String riskLevel;

    @Column(name = "prediction_label", nullable = false)
    private String predictionLabel;

    @Column(name = "balance_change")
    private Double balanceChange;

    @Column(name = "destination_change")
    private Double destinationChange;

    @Column(name = "amount_ratio")
    private Double amountRatio;

    @Column(columnDefinition = "TEXT")
    private String note = "";

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public String getTransactionId() { return transactionId; }
    public void setTransactionId(String transactionId) { this.transactionId = transactionId; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public Integer getStep() { return step; }
    public void setStep(Integer step) { this.step = step; }
    public Double getAmount() { return amount; }
    public void setAmount(Double amount) { this.amount = amount; }
    public Double getOldbalanceOrg() { return oldbalanceOrg; }
    public void setOldbalanceOrg(Double oldbalanceOrg) { this.oldbalanceOrg = oldbalanceOrg; }
    public Double getNewbalanceOrig() { return newbalanceOrig; }
    public void setNewbalanceOrig(Double newbalanceOrig) { this.newbalanceOrig = newbalanceOrig; }
    public Double getOldbalanceDest() { return oldbalanceDest; }
    public void setOldbalanceDest(Double oldbalanceDest) { this.oldbalanceDest = oldbalanceDest; }
    public Double getNewbalanceDest() { return newbalanceDest; }
    public void setNewbalanceDest(Double newbalanceDest) { this.newbalanceDest = newbalanceDest; }
    public Boolean getIsFraud() { return isFraud; }
    public void setIsFraud(Boolean isFraud) { this.isFraud = isFraud; }
    public Double getFraudProbability() { return fraudProbability; }
    public void setFraudProbability(Double fraudProbability) { this.fraudProbability = fraudProbability; }
    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }
    public String getPredictionLabel() { return predictionLabel; }
    public void setPredictionLabel(String predictionLabel) { this.predictionLabel = predictionLabel; }
    public Double getBalanceChange() { return balanceChange; }
    public void setBalanceChange(Double balanceChange) { this.balanceChange = balanceChange; }
    public Double getDestinationChange() { return destinationChange; }
    public void setDestinationChange(Double destinationChange) { this.destinationChange = destinationChange; }
    public Double getAmountRatio() { return amountRatio; }
    public void setAmountRatio(Double amountRatio) { this.amountRatio = amountRatio; }
    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

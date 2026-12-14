package com.bankguard.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.Map;

public class MlPredictionResponse {
    @JsonProperty("is_fraud")
    private boolean isFraud;

    @JsonProperty("fraud_probability")
    private double fraudProbability;

    @JsonProperty("risk_level")
    private String riskLevel;

    @JsonProperty("prediction_label")
    private String predictionLabel;

    @JsonProperty("threshold_used")
    private double thresholdUsed;

    @JsonProperty("engineered_features")
    private Map<String, Double> engineeredFeatures;

    public boolean isFraud() { return isFraud; }
    public void setFraud(boolean fraud) { isFraud = fraud; }
    public double getFraudProbability() { return fraudProbability; }
    public void setFraudProbability(double fraudProbability) { this.fraudProbability = fraudProbability; }
    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }
    public String getPredictionLabel() { return predictionLabel; }
    public void setPredictionLabel(String predictionLabel) { this.predictionLabel = predictionLabel; }
    public double getThresholdUsed() { return thresholdUsed; }
    public void setThresholdUsed(double thresholdUsed) { this.thresholdUsed = thresholdUsed; }
    public Map<String, Double> getEngineeredFeatures() { return engineeredFeatures; }
    public void setEngineeredFeatures(Map<String, Double> engineeredFeatures) { this.engineeredFeatures = engineeredFeatures; }
}

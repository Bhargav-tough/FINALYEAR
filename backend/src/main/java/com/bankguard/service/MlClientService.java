package com.bankguard.service;

import com.bankguard.dto.MlPredictionResponse;
import com.bankguard.dto.TransactionRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Service
public class MlClientService {

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${ml.api.url:http://127.0.0.1:8000}")
    private String mlApiUrl;

    public MlPredictionResponse predict(TransactionRequest tx) {
        Map<String, Object> payload = Map.of(
                "type", tx.getType(),
                "step", tx.getStep(),
                "amount", tx.getAmount(),
                "oldbalanceOrg", tx.getOldbalanceOrg(),
                "newbalanceOrig", tx.getNewbalanceOrig(),
                "oldbalanceDest", tx.getOldbalanceDest(),
                "newbalanceDest", tx.getNewbalanceDest()
        );
        return restTemplate.postForObject(mlApiUrl + "/predict", payload, MlPredictionResponse.class);
    }
}

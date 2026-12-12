package com.polyglot.payments.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.polyglot.payments.dto.PaymentRequest;
import com.polyglot.payments.model.Payment;
import com.polyglot.payments.repository.PaymentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);
    private static final ParameterizedTypeReference<Map<String, Object>> MAP_RESPONSE_TYPE =
            new ParameterizedTypeReference<>() {};

    private final PaymentRepository paymentRepository;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;
    private final String shippingServiceUrl;
    private final String notificationsServiceUrl;

    public PaymentService(
            PaymentRepository paymentRepository,
            RestClient restClient,
            ObjectMapper objectMapper,
            @Value("${services.shipping.url:}") String shippingServiceUrl,
            @Value("${services.notifications.url:}") String notificationsServiceUrl
    ) {
        this.paymentRepository = paymentRepository;
        this.restClient = restClient;
        this.objectMapper = objectMapper;
        this.shippingServiceUrl = shippingServiceUrl;
        this.notificationsServiceUrl = notificationsServiceUrl;
    }

    public record ProcessResult(
            boolean approved,
            Payment payment,
            Map<String, Object> shipping,
            Map<String, Object> notification
    ) {}

    public ProcessResult processPayment(PaymentRequest request) {
        String normalizedCard = request.getCardNumber().replaceAll("[\\s-]+", "");
        if (!normalizedCard.matches("^\\d{16}$")) {
            throw new IllegalArgumentException("La tarjeta debe tener exactamente 16 dígitos");
        }

        boolean approved = !normalizedCard.endsWith("0000");

        Payment payment = new Payment();
        payment.setOrderId(request.getOrderId());
        payment.setProductId(request.getProductId());
        payment.setProductName(request.getProductName());
        payment.setQuantity(request.getQuantity());
        payment.setAmount(request.getAmount());
        payment.setCurrency(request.getCurrency());
        payment.setCustomerEmail(request.getCustomerEmail());
        payment.setCardLast4(normalizedCard.substring(12));
        payment.setStatus(approved ? "APPROVED" : "DECLINED");

        Payment savedPayment = paymentRepository.save(payment);

        if (!approved) {
            return new ProcessResult(false, savedPayment, null, null);
        }

        Map<String, Object> shippingResponse = createShipment(savedPayment);
        Object trackingCode = shippingResponse.get("tracking_code");
        if (trackingCode != null && !String.valueOf(trackingCode).isBlank()) {
            savedPayment.setTrackingCode(String.valueOf(trackingCode));
            savedPayment = paymentRepository.save(savedPayment);
        }

        Map<String, Object> notificationResponse = sendNotification(savedPayment);

        return new ProcessResult(true, savedPayment, shippingResponse, notificationResponse);
    }

    public List<Payment> findAll() {
        return paymentRepository.findAllByOrderByCreatedAtDesc();
    }

    public Optional<Payment> findById(Long id) {
        return paymentRepository.findById(id);
    }

    private Map<String, Object> createShipment(Payment payment) {
        if (shippingServiceUrl == null || shippingServiceUrl.isBlank()) {
            Map<String, Object> skipped = new LinkedHashMap<>();
            skipped.put("status", "SKIPPED");
            skipped.put("message", "SHIPPING_SERVICE_URL no configurada");
            return skipped;
        }

        String endpoint = trimTrailingSlash(shippingServiceUrl) + "/shipments";

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("order_id", payment.getOrderId());
        payload.put("payment_id", String.valueOf(payment.getId()));
        payload.put("customer_email", payment.getCustomerEmail());
        payload.put("product_name", payment.getProductName());
        payload.put("quantity", payment.getQuantity());

        try {
            byte[] jsonBytes = objectMapper.writeValueAsBytes(payload);

            Map<String, Object> response = restClient.post()
                    .uri(endpoint)
                    .contentType(MediaType.APPLICATION_JSON)
                    .contentLength(jsonBytes.length)
                    .body(jsonBytes)
                    .retrieve()
                    .body(MAP_RESPONSE_TYPE);

            return response != null ? response : Map.of("status", "UNKNOWN");
        } catch (Exception ex) {
            log.warn("No se pudo crear el envío en {}: {}", endpoint, ex.getMessage());
            Map<String, Object> unavailable = new LinkedHashMap<>();
            unavailable.put("status", "UNAVAILABLE");
            unavailable.put("message", "No se pudo contactar con shipping-django: " + ex.getMessage());
            return unavailable;
        }
    }

    private Map<String, Object> sendNotification(Payment payment) {
        if (notificationsServiceUrl == null || notificationsServiceUrl.isBlank()) {
            Map<String, Object> skipped = new LinkedHashMap<>();
            skipped.put("status", "SKIPPED");
            skipped.put("message", "NOTIFICATIONS_SERVICE_URL no configurada");
            return skipped;
        }

        String endpoint = trimTrailingSlash(notificationsServiceUrl) + "/notify";

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("to", payment.getCustomerEmail());
        payload.put("subject", "Confirmación de compra " + payment.getOrderId());
        payload.put("order_id", payment.getOrderId());
        payload.put("payment_id", String.valueOf(payment.getId()));
        payload.put("product_name", payment.getProductName());
        payload.put("quantity", payment.getQuantity());
        payload.put("amount", payment.getAmount());
        payload.put("currency", payment.getCurrency());
        payload.put("tracking_code", payment.getTrackingCode());

        try {
            byte[] jsonBytes = objectMapper.writeValueAsBytes(payload);

            Map<String, Object> response = restClient.post()
                    .uri(endpoint)
                    .contentType(MediaType.APPLICATION_JSON)
                    .contentLength(jsonBytes.length)
                    .body(jsonBytes)
                    .retrieve()
                    .body(MAP_RESPONSE_TYPE);

            return response != null ? response : Map.of("status", "UNKNOWN");
        } catch (Exception ex) {
            log.warn("No se pudo enviar la notificación en {}: {}", endpoint, ex.getMessage());
            Map<String, Object> unavailable = new LinkedHashMap<>();
            unavailable.put("status", "UNAVAILABLE");
            unavailable.put("message", "No se pudo contactar con notifications-node: " + ex.getMessage());
            return unavailable;
        }
    }

    private String trimTrailingSlash(String url) {
        String trimmed = url.trim();
        while (trimmed.endsWith("/")) {
            trimmed = trimmed.substring(0, trimmed.length() - 1);
        }
        return trimmed;
    }
}

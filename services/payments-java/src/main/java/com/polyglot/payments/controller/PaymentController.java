package com.polyglot.payments.controller;

import com.polyglot.payments.dto.PaymentRequest;
import com.polyglot.payments.model.Payment;
import com.polyglot.payments.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createPayment(@Valid @RequestBody PaymentRequest request) {
        PaymentService.ProcessResult result = paymentService.processPayment(request);

        if (!result.approved()) {
            Map<String, Object> declinedBody = new LinkedHashMap<>();
            declinedBody.put("error", "Pago rechazado: la tarjeta finalizada en 0000 simula fondos insuficientes");
            declinedBody.put("payment", result.payment());
            return ResponseEntity.status(HttpStatus.PAYMENT_REQUIRED).body(declinedBody);
        }

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("payment", result.payment());
        body.put("shipping", result.shipping());
        body.put("notification", result.notification());

        return ResponseEntity.status(HttpStatus.CREATED).body(body);
    }

    @GetMapping
    public Map<String, List<Payment>> listPayments() {
        return Map.of("payments", paymentService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getPayment(@PathVariable Long id) {
        return paymentService.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Pago no encontrado")));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleBadRequest(IllegalArgumentException ex) {
        return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        List<String> details = ex.getBindingResult().getFieldErrors().stream()
                .map(err -> err.getField() + ": " + err.getDefaultMessage())
                .toList();

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("error", "Datos de pago inválidos");
        body.put("details", details);
        return ResponseEntity.badRequest().body(body);
    }
}

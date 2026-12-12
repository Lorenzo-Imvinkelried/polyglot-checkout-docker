package com.polyglot.payments.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class PaymentRequest {

    @JsonProperty("order_id")
    @NotBlank(message = "order_id es obligatorio")
    private String orderId;

    @JsonProperty("product_id")
    @NotBlank(message = "product_id es obligatorio")
    private String productId;

    @JsonProperty("product_name")
    @NotBlank(message = "product_name es obligatorio")
    private String productName;

    @NotNull(message = "quantity es obligatorio")
    @Min(value = 1, message = "quantity debe ser al menos 1")
    private Integer quantity;

    @NotNull(message = "amount es obligatorio")
    @DecimalMin(value = "0.01", message = "amount debe ser mayor a 0")
    private BigDecimal amount;

    @NotBlank(message = "currency es obligatorio")
    private String currency = "USD";

    @JsonProperty("customer_email")
    @NotBlank(message = "customer_email es obligatorio")
    @Email(message = "customer_email debe ser un correo válido")
    private String customerEmail;

    @JsonProperty("card_number")
    @NotBlank(message = "card_number es obligatorio")
    private String cardNumber;

    public String getOrderId() {
        return orderId;
    }

    public void setOrderId(String orderId) {
        this.orderId = orderId;
    }

    public String getProductId() {
        return productId;
    }

    public void setProductId(String productId) {
        this.productId = productId;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public void setCustomerEmail(String customerEmail) {
        this.customerEmail = customerEmail;
    }

    public String getCardNumber() {
        return cardNumber;
    }

    public void setCardNumber(String cardNumber) {
        this.cardNumber = cardNumber;
    }
}

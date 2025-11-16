package com.digitalwallet.digital_wallet.Model.Transaction;

import java.time.LocalDateTime;
import java.util.Date;

public class TransactionView {
    private String id;
    private String type;
    private String status;
    private int amount;
    private LocalDateTime date;
    private String details;

    public TransactionView() {

    };

    public TransactionView(String id, String type, String status, int amount, LocalDateTime date, String details) {
        this.id = id;
        this.type = type;
        this.status = status;
        this.amount = amount;
        this.date = date;
        this.details = details;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public int getAmount() {
        return amount;
    }

    public void setAmount(int amount) {
        this.amount = amount;
    }

    public LocalDateTime getDate() {
        return date;
    }

    public void setDate(LocalDateTime date) {
        this.date = date;
    }

    public String getDetails() {
        return details;
    }

    public void setDetails(String details) {
        this.details = details;
    }
}

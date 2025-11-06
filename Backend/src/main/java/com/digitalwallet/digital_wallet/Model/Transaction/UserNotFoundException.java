package com.digitalwallet.digital_wallet.Model.Transaction;

public class UserNotFoundException extends Exception{
    private String txnId;
    public UserNotFoundException(String invalidUser , String txnId) {
        super(invalidUser);
        this.txnId=txnId;
    }

    public UserNotFoundException(String invalidUser) {
        super(invalidUser);
    }
    public String getTxnId() {
        return txnId;
    }
}

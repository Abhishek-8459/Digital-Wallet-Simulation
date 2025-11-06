package com.digitalwallet.digital_wallet.Model.Transaction;

public class InsufficientFundsException extends Exception{
    private String txnId ;
    public InsufficientFundsException(String insufficientBalance , String txnId) {
        super(insufficientBalance);
        this.txnId=txnId;
    }

    public String getTxnId() {
        return txnId;
    }


}

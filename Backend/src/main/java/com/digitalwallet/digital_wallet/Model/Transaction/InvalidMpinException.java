package com.digitalwallet.digital_wallet.Model.Transaction;

public class InvalidMpinException extends Exception{
    private String txnId ;
        public InvalidMpinException(String str , String txnId)  {
            super(str);
            this.txnId = txnId;
        }
    public String getTxnId() {
        return txnId;
    }
}

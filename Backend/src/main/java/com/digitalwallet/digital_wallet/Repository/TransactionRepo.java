package com.digitalwallet.digital_wallet.Repository;

import com.digitalwallet.digital_wallet.Model.Transaction.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TransactionRepo extends JpaRepository<Transaction,String> {
    public List<Transaction> findBySender(String sender);
    public List<Transaction> findByReceiver(String receiver);
}

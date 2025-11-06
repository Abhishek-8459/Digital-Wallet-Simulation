package com.digitalwallet.digital_wallet.Repository;

import com.digitalwallet.digital_wallet.Model.Transaction.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TransactionRepo extends JpaRepository<Transaction,String> {
}

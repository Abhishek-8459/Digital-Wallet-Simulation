package com.digitalwallet.digital_wallet.Service.Transaction;

import com.digitalwallet.digital_wallet.Model.Transaction.*;
import com.digitalwallet.digital_wallet.Model.UserModel.User;
import com.digitalwallet.digital_wallet.Repository.TransactionRepo;
import com.digitalwallet.digital_wallet.Repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class TransactionService {

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private TransactionRepo transactionRepo;

//    @Autowired
//    private Authentication authentication;


    BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    public String sendMoney(SendingMoneyTransactionRequest send) throws UserNotFoundException, InsufficientFundsException, InvalidMpinException {

        User sender = userRepo.findById(send.getSender()).orElse(new User());
        User receiver = userRepo.findById(send.getReceiver()).orElse(new User());
        Transaction transaction;
        if(sender.getId()==null || receiver.getId()==null){
            transaction = addTransaction(false,"invalid receiver",send , "sender");
            transactionRepo.save(transaction);
            throw new UserNotFoundException("invalid user",transaction.getTransactionId());

        }
        if(!encoder.matches(send.getMpin() , sender.getMpin())){
            transaction = addTransaction(false,"invalid mpin",send , "sender");
            transactionRepo.save(transaction);

            throw new InvalidMpinException("invalid mpin",transaction.getTransactionId());
        }
        if(sender.getBalance() < send.getAmount()) {
            transaction = addTransaction(false,"insufficient balance",send , "sender");
            transactionRepo.save(transaction);
            throw new InsufficientFundsException("insufficient balance",transaction.getTransactionId());
        }


        sender.setBalance(sender.getBalance()-send.getAmount());
        receiver.setBalance(receiver.getBalance()+send.getAmount());


        userRepo.save(sender);
        userRepo.save(receiver);
//        userRepo.updateBalance(sender.getId(), sender.getBalance()-send.getAmount());
//        userRepo.updateBalance(receiver.getId(), receiver.getBalance()+send.getAmount());

        transaction = addTransaction(true,"Successfull",send , "send");
        transactionRepo.save(transaction);
        return transaction.getTransactionId();
    }

    private Transaction addTransaction(boolean status , String reason , SendingMoneyTransactionRequest send , String type){
        Transaction transaction = new Transaction();
        transaction.setTransactionId(generateTransactionId());
        transaction.setAmount(send.getAmount());
        transaction.setDate(LocalDateTime.now());
        transaction.setSender(send.getSender());
        transaction.setReceiver(send.getReceiver());
        transaction.setStatus(status);
        transaction.setReason(reason);
        transaction.setType(type);
        return transaction;
    }

    private Transaction addTransaction(boolean status , String reason , String Username , int amount , String type){
        Transaction transaction = new Transaction();
        transaction.setTransactionId(generateTransactionId());
        transaction.setAmount(amount);
        transaction.setDate(LocalDateTime.now());
//        transaction.setSender(send.getSender());
        transaction.setReceiver(userRepo.findByUsername(Username).getId());
        transaction.setStatus(status);
        transaction.setReason(reason);
        transaction.setType(type);
        return transaction;
    }


        private static String generateTransactionId() {
            DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss");
            String timestamp = LocalDateTime.now().format(dtf);

            int randomNum = new Random().nextInt(9000) + 1000; // 4 digits random

            return "TXN" + timestamp + "-" + randomNum;
        }

        public String addMoney(int amount , Authentication authentication ) throws UserNotFoundException {
            UserDetails ud = (UserDetails) authentication.getPrincipal();
            User user = userRepo.findByUsername(ud.getUsername());
            if(user.getUsername()==null){
                throw new UserNotFoundException("invalid user");
            }

            user.setBalance(user.getBalance()+amount);
            userRepo.save(user);
           Transaction transaction =  addTransaction(true,"Money Added Successfully",ud.getUsername(),amount,"add" );
            transactionRepo.save(transaction);
            return transaction.getTransactionId();
        }

        public List<TransactionView> transactionResponseList(Authentication authentication){
            UserDetails ud = (UserDetails) authentication.getPrincipal();
            User user = userRepo.findByUsername(ud.getUsername());
            String id = user.getId();
            List<Transaction> transactions = transactionRepo.findBySender(id);
            List<TransactionView> listOfTransaction = new ArrayList<>();
            for(Transaction t : transactions){
                TransactionView temp = new TransactionView();
                temp.setDetails(t.getReason());
                temp.setId(t.getTransactionId());
                temp.setDate(t.getDate());
                temp.setAmount(t.getAmount());
                temp.setStatus(t.getReason());
                temp.setType("Debit");
                listOfTransaction.add(temp);
            }

             transactions = transactionRepo.findByReceiver(id);

            for(Transaction t : transactions){
                TransactionView temp = new TransactionView();
                temp.setDetails(t.getReason());
                temp.setId(t.getTransactionId());
                temp.setDate(t.getDate());
                temp.setAmount(t.getAmount());
                temp.setStatus(t.getReason());
                temp.setType("Credit");
                listOfTransaction.add(temp);
            }
            return listOfTransaction;
        }

        public ReceiverVerify ReceiverVerify(Authentication authentication , String receiverId) throws UserNotFoundException {
            ReceiverVerify rv = new ReceiverVerify();
            receiverId = receiverId+"@wallet";
            User user = userRepo.findById(receiverId).orElse(null);
            if (user == null){
                throw new UserNotFoundException("Invalid id");
            }
            rv.setReceiverId(receiverId);
            rv.setReceiverUsername(user.getUsername());

            UserDetails ud = (UserDetails) authentication.getPrincipal();
            user = userRepo.findByUsername(ud.getUsername());

            rv.setSenderId(user.getId());
            rv.setSenderUsername(ud.getUsername());

            return rv;

    }

}

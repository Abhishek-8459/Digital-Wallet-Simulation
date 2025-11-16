package com.digitalwallet.digital_wallet.Controllers;

import com.digitalwallet.digital_wallet.Model.Transaction.*;
import com.digitalwallet.digital_wallet.Model.UserModel.IdDAO;
import com.digitalwallet.digital_wallet.Service.Transaction.TransactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:5173/")

@RestController
public class TransactionController {
    @Autowired
    TransactionService transactionService;


    @PostMapping("send")
    public ResponseEntity<TransactionResponse> sendMoney(@RequestBody SendingMoneyTransactionRequest send){
        try{
            String txnId = transactionService.sendMoney(send);
            TransactionResponse TransactionResponse = new TransactionResponse(
                    "SUCESS",
                    "Successful",
                    txnId
            );
            return ResponseEntity.ok(TransactionResponse);
        }
        catch (InvalidMpinException exception){
            TransactionResponse TransactionResponse = new TransactionResponse(
                    "FAILED",
                    exception.getMessage(),
                    exception.getTxnId()
            );
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(TransactionResponse);
        }
        catch (InsufficientFundsException exception){
            TransactionResponse TransactionResponse = new TransactionResponse(
                    "FAILED",
                    exception.getMessage(),
                    exception.getTxnId()
            );
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(TransactionResponse);
        }

        catch (UserNotFoundException exception){
            TransactionResponse TransactionResponse = new TransactionResponse(
                    "FAILED",
                    exception.getMessage(),
                    exception.getTxnId()
            );
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(TransactionResponse);
        }
        catch (Exception exception){
            TransactionResponse TransactionResponse = new TransactionResponse(
                    "FAILED",
                    exception.getMessage(),
                    ""
            );
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(TransactionResponse);
        }

    }

    @PostMapping("addMoney")
    public ResponseEntity<TransactionResponse> addMoney(@RequestBody AddBalance addBalance , Authentication authentication){
      try {
          String result = transactionService.addMoney((int) addBalance.getAmount() , authentication);
          TransactionResponse transactionResponse= new TransactionResponse(
                  "SUCCESS",
                  "Money Added",
                  result
          );
          return ResponseEntity.ok(transactionResponse);

      }
      catch (UserNotFoundException exception){
          TransactionResponse transactionResponse= new TransactionResponse(
                  "FAILED",
                  exception.getMessage(),
                  "null"
          );
          return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(transactionResponse);
      }
    }

    @GetMapping("transactions")
    public List<TransactionView> transactionResponseList(Authentication authentication){
        return transactionService.transactionResponseList(authentication);
    }

    @PostMapping("verifyReceiver")
    public ReceiverVerify receiverVerify(@RequestBody IdDAO id, Authentication authentication){
        try {
            return transactionService.ReceiverVerify(authentication, id.getId());
        }
        catch (UserNotFoundException e){
            System.out.println(id);
            System.out.println(e.getMessage());
            return null;
        }

    }


}

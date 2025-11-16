package com.digitalwallet.digital_wallet.Repository;

import com.digitalwallet.digital_wallet.Model.UserModel.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepo extends JpaRepository<User,String> {
    public User findByUsername(String Username);
//    public void updateBalance(String id , int balance);


}

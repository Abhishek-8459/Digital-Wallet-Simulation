package com.digitalwallet.digital_wallet.Service;

import com.digitalwallet.digital_wallet.Model.UserModel.User;
import com.digitalwallet.digital_wallet.Model.UserModel.UserBalance;
import com.digitalwallet.digital_wallet.Repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserSrevice {

    @Autowired
    private UserRepo userRepo;

    BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
    public void addUser(User user) {

        System.out.println(user);


        user.setId(generateId(user.getMobileNo()));
        user.setBalance(0);
        user.setPassword(encoder.encode(user.getPassword()));
        user.setMpin(encoder.encode(user.getMpin()));
        userRepo.save(user);

    }

    public String generateId(long mobileNo){
        return Long.toString(mobileNo)+"@wallet";
    }
    public UserBalance userBalance(Authentication authentication){
        UserDetails ud = (UserDetails) authentication.getPrincipal();
        User user = userRepo.findByUsername(ud.getUsername());
        UserBalance ub = new UserBalance();
        ub.setBalance(user.getBalance());
        ub.setUsername(user.getUsername());
        ub.setUser_id(user.getId());
        return ub;

    }
}

package com.digitalwallet.digital_wallet.Service;

import com.digitalwallet.digital_wallet.Model.UserModel.User;
import com.digitalwallet.digital_wallet.Model.UserModel.UserBalance;
import com.digitalwallet.digital_wallet.Model.UserModel.UserPrinciple;
import com.digitalwallet.digital_wallet.Repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class MyUserDetailsService implements UserDetailsService {
    @Autowired
    private UserRepo userRepo;
    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepo.findByUsername(username);
        if(user == null){
            System.out.println("user not found");
            throw new UsernameNotFoundException("user not found");
        }

        return new UserPrinciple(user);
    }


}

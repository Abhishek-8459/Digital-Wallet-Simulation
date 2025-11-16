package com.digitalwallet.digital_wallet.Controllers;

import com.digitalwallet.digital_wallet.Model.UserModel.User;
import com.digitalwallet.digital_wallet.Model.UserModel.UserBalance;
import com.digitalwallet.digital_wallet.Model.UserModel.UserLoginCredentials;
import com.digitalwallet.digital_wallet.JWTService.JwtService;
import com.digitalwallet.digital_wallet.Service.UserSrevice;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "http://localhost:5173/")
@RestController
public class UserController {
    @Autowired
    private UserSrevice userSrevice;
    @Autowired
    private JwtService jwtService;

    @Autowired
    private AuthenticationManager authenticationManager;
    @PostMapping("register")
    public void register(@RequestBody User user){
        userSrevice.addUser(user);
    }

    @PostMapping("login")
    public String login(@RequestBody UserLoginCredentials user){
        Authentication authentication = authenticationManager
                .authenticate(new UsernamePasswordAuthenticationToken(user.getUsername(),user.getPassword()));

        if(authentication.isAuthenticated()){
            return jwtService.generateToken(user.getUsername());
        }
        else{
            return "404 unauthorized";
        }
    }

    @GetMapping("balance")
    public UserBalance balance(Authentication authentication){
        return userSrevice.userBalance(authentication);
    }

    @GetMapping("username")
    public String username(Authentication authentication){
        UserDetails ud = (UserDetails) authentication.getPrincipal();
        return ud.getUsername();
    }
}

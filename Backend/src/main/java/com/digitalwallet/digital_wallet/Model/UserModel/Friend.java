package com.digitalwallet.digital_wallet.Model.UserModel;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class Friend {
    @Id
    private String friendId;
    private String userId;
    private String friendUsername;

    public String getFriendId() {
        return friendId;
    }

    public void setFriendId(String friendId) {
        this.friendId = friendId;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getFriendUsername() {
        return friendUsername;
    }

    public void setFriendUsername(String friendUsername) {
        this.friendUsername = friendUsername;
    }
}

package com.kiyo.mobile.data.model;

import com.google.gson.annotations.SerializedName;

/** مطابق لـ AccountInfo في xchat_core.auth */
public class LoginData {
    public long uid;
    @SerializedName("access_token") public String accessToken;
    @SerializedName("refresh_token") public String refreshToken;
    @SerializedName("token_type") public String tokenType;
    @SerializedName("expires_in") public String expiresIn;
    public String scope;
    public String jti;
    public String netEaseToken;
    public String loginType;
    public String type;
    public int newRegisterTip;
}

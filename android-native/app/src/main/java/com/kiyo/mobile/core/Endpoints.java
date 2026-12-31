package com.kiyo.mobile.core;

/** مسارات الخادم المستخدمة في التطبيق — كلها من عقد 1.2.8.2 (backend/ENDPOINTS.md) */
public final class Endpoints {
    public static final String SMS = "/acc/sms";
    public static final String LOGIN = "/acc/phone/auth/login";
    public static final String THIRD_LOGIN = "/acc/third/login";
    public static final String LOGOUT = "/acc/logout";
    public static final String CONFIG = "/client/configure";
    public static final String INIT = "/client/init";
    public static final String USER = "/user/v3/get";
    public static final String USER_UPDATE = "/user/update";
    public static final String ROOMS = "/home/v4/videoRoom";
    public static final String ROOMS_BY_TAG = "/home/tagVideoRoom";
    public static final String TAGS = "/home/room/tag/list";
    public static final String HOME_INFO = "/home/basicInfo";
    public static final String GIFTS = "/gift/listV3";
    public static final String GIFT_SEND = "/gift/sendV4";
    public static final String MEMBERS = "/im/java/fetchRoomMembers";
    public static final String MIC_APPLY = "/room/connectMic/apply";
    public static final String MIC_HANG = "/room/connectMic/hangOut";
    public static final String BARRAGE = "/im/java/barrage/send";

    private Endpoints() {
    }
}

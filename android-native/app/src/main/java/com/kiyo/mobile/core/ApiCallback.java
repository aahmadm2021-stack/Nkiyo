package com.kiyo.mobile.core;

/** رد واحد فقط على الخيط الرئيسي */
public interface ApiCallback<T> {
    void onSuccess(T data);

    void onError(int code, String message);
}

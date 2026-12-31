package com.kiyo.mobile.data.model;

import java.util.ArrayList;
import java.util.List;

/** الشكل الموحّد لأي قائمة في العقد: list/total/pageNum/pageSize */
public class Page<T> {
    public List<T> list = new ArrayList<>();
    public int total;
    public int pageNum;
    public int pageSize;
    public boolean hasNext;

    public List<T> safe() {
        return list == null ? new ArrayList<>() : list;
    }
}

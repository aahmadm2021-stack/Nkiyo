package com.kiyo.mobile.ui.room;

public class ChatMessage {
    public final String nick;
    public final String text;
    public final boolean system;

    public ChatMessage(String nick, String text, boolean system) {
        this.nick = nick;
        this.text = text;
        this.system = system;
    }
}

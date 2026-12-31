package com.kiyo.mobile.ui.room;

import android.os.Bundle;
import android.view.View;
import android.widget.EditText;
import android.widget.ImageButton;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.kiyo.mobile.R;
import com.kiyo.mobile.core.ApiCallback;
import com.kiyo.mobile.core.Session;
import com.kiyo.mobile.data.model.Gift;
import com.kiyo.mobile.data.model.Page;
import com.kiyo.mobile.data.model.RoomMember;
import com.kiyo.mobile.data.repo.GiftRepository;
import com.kiyo.mobile.data.repo.RoomRepository;

import java.util.ArrayList;
import java.util.List;

public class RoomActivity extends AppCompatActivity {

    private final RoomRepository repo = new RoomRepository();
    private final GiftRepository gifts = new GiftRepository();
    private long roomId;
    private ChatAdapter chatAdapter;
    private SeatAdapter seatAdapter;
    private GiftAdapter giftAdapter;
    private RecyclerView giftPanel;
    private ImageButton micBtn;
    private boolean onMic;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_room);

        roomId = getIntent().getLongExtra("roomId", 0);
        String title = getIntent().getStringExtra("title");
        int online = getIntent().getIntExtra("online", 0);

        TextView titleView = findViewById(R.id.title);
        TextView onlineView = findViewById(R.id.online);
        titleView.setText(title == null ? "غرفة" : title);
        onlineView.setText(getString(R.string.room_online, online));

        RecyclerView seats = findViewById(R.id.seats);
        seats.setLayoutManager(new GridLayoutManager(this, 5));
        seatAdapter = new SeatAdapter();
        seats.setAdapter(seatAdapter);

        RecyclerView chat = findViewById(R.id.chat);
        chat.setLayoutManager(new LinearLayoutManager(this));
        chatAdapter = new ChatAdapter();
        chat.setAdapter(chatAdapter);
        chatAdapter.add(new ChatMessage("", "مرحباً بك في الغرفة — كن لطيفاً مع الجميع", true));

        giftPanel = findViewById(R.id.gifts);
        giftPanel.setLayoutManager(new LinearLayoutManager(this, LinearLayoutManager.HORIZONTAL, false));
        giftAdapter = new GiftAdapter(this::sendGift);
        giftPanel.setAdapter(giftAdapter);

        findViewById(R.id.close).setOnClickListener(v -> finish());

        micBtn = findViewById(R.id.mic);
        micBtn.setOnClickListener(v -> toggleMic());

        findViewById(R.id.gift_btn).setOnClickListener(v ->
                giftPanel.setVisibility(giftPanel.getVisibility() == View.VISIBLE ? View.GONE : View.VISIBLE));

        EditText input = findViewById(R.id.input);
        findViewById(R.id.send).setOnClickListener(v -> {
            String text = input.getText().toString().trim();
            if (text.isEmpty()) return;
            chatAdapter.add(new ChatMessage(Session.nick(), text, false));
            input.setText("");
            repo.barrage(roomId, text, new ApiCallback<Object>() {
                @Override public void onSuccess(Object data) {
                }

                @Override public void onError(int code, String message) {
                }
            });
        });

        loadMembers();
        loadGifts();
    }

    private void loadMembers() {
        repo.members(roomId, new ApiCallback<Page<RoomMember>>() {
            @Override public void onSuccess(Page<RoomMember> data) {
                List<RoomMember> members = data == null ? new ArrayList<>() : data.safe();
                seatAdapter.submitMembers(members);
                onMic = false;
                for (RoomMember m : members) {
                    if (m.uid == Session.uid()) onMic = true;
                }
                micBtn.setSelected(onMic);
            }

            @Override public void onError(int code, String message) {
                seatAdapter.submitMembers(new ArrayList<>());
            }
        });
    }

    private void loadGifts() {
        gifts.list(new ApiCallback<List<Gift>>() {
            @Override public void onSuccess(List<Gift> data) {
                giftAdapter.submit(data);
            }

            @Override public void onError(int code, String message) {
            }
        });
    }

    private void toggleMic() {
        if (onMic) {
            repo.hangOut(roomId, new ApiCallback<Object>() {
                @Override public void onSuccess(Object data) {
                    onMic = false;
                    micBtn.setSelected(false);
                    chatAdapter.add(new ChatMessage("", "غادرت المقعد", true));
                    loadMembers();
                }

                @Override public void onError(int code, String message) {
                    toast(message);
                }
            });
        } else {
            repo.applyMic(roomId, new ApiCallback<Object>() {
                @Override public void onSuccess(Object data) {
                    onMic = true;
                    micBtn.setSelected(true);
                    chatAdapter.add(new ChatMessage("", "أنت الآن على المايك", true));
                    loadMembers();
                }

                @Override public void onError(int code, String message) {
                    toast(message);
                }
            });
        }
    }

    private void sendGift(Gift gift) {
        gifts.send(gift.giftId, 1, Session.uid(), roomId, new ApiCallback<Object>() {
            @Override public void onSuccess(Object data) {
                chatAdapter.add(new ChatMessage("", "أرسلت " + gift.name + " ✨", true));
                giftPanel.setVisibility(View.GONE);
            }

            @Override public void onError(int code, String message) {
                toast(message);
            }
        });
    }

    private void toast(String msg) {
        Toast.makeText(this, msg == null ? "خطأ" : msg, Toast.LENGTH_SHORT).show();
    }
}

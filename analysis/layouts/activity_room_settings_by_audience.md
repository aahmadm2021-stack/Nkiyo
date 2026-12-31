# `activity_room_settings_by_audience.xml`

> شجرة العرض كما هي في الحزمة (نصوص عربية من `values-ar`، مقاسات `dp`، ألوان `@color` محلولة).

- LinearLayout w=match_parent h=match_parent orientation=vertical
  - com.juxiao.androidx.widget.AppToolBar @toolbar
  - androidx.core.widget.NestedScrollView w=match_parent h=match_parent
    - ConstraintLayout w=match_parent h=match_parent
      - com.juxiao.androidx.widget.DrawableTextView @tv_all_notices w=match_parent h=62dp bg=#FFFCFCFC
      - AppCompatTextView "كل الإشعارات" w=wrap_content h=wrap_content size=16dp color=#FF333333 ms=15dp
      - com.kyleduo.switchbutton.SwitchButton @sb_all_notices w=wrap_content h=wrap_content size=16dp color=#FFFFFFFF me=3dp
      - AppCompatTextView "إشعار هدية الحظ" w=wrap_content h=wrap_content size=14dp color=#FF333333 ms=15dp
      - com.kyleduo.switchbutton.SwitchButton @sb_coin_return_notice w=wrap_content h=wrap_content size=16dp color=#FFFFFFFF me=3dp
      - View @view_coin_return_notice_divider w=match_parent h=1dp bg=#FFF5F5F5 mt=62dp
      - AppCompatTextView "إعلان الهدية" w=wrap_content h=wrap_content size=14dp color=#FF333333 ms=15dp
      - com.kyleduo.switchbutton.SwitchButton @sb_gift_announcement w=wrap_content h=wrap_content size=16dp color=#FFFFFFFF me=3dp
      - View @view_gift_announcement_divider w=match_parent h=1dp bg=#FFF5F5F5 mt=62dp
      - AppCompatTextView @tv_room_entry_information "معلومات دخول الغرفة" w=wrap_content h=wrap_content size=14dp color=#FF333333 ms=15dp mt=22dp
      - com.kyleduo.switchbutton.SwitchButton @sb_room_entry_information w=wrap_content h=wrap_content size=16dp color=#FFFFFFFF me=3dp
      - AppCompatTextView @tv_room_entry_information_tips "دخول الغرفة والمؤثرات الخاصة بالدخولة." w=match_parent h=wrap_content size=12dp color=#FF999999 mt=12dp
      - View @view_room_entry_information_divider w=match_parent h=1dp bg=#FFF5F5F5 mt=18dp
      - AppCompatTextView @tv_gift_effect "تأثير الهدية" w=wrap_content h=wrap_content size=14dp color=#FF333333 ms=15dp mt=22dp
      - com.kyleduo.switchbutton.SwitchButton @sb_gift_effect w=wrap_content h=wrap_content size=16dp color=#FFFFFFFF me=3dp
      - AppCompatTextView @tv_gift_effect_tips "بما في ذلك مسار الهدايا وتأثيرات الهدايا." w=match_parent h=wrap_content size=12dp color=#FF999999 mt=12dp
      - View @view_gift_effect_divider w=match_parent h=1dp bg=#FFF5F5F5 mt=18dp
      - AppCompatTextView @tv_public_screen_news "أخبار اللعبة" w=wrap_content h=wrap_content size=14dp color=#FF333333 ms=15dp mt=22dp
      - com.kyleduo.switchbutton.SwitchButton @sb_public_screen_news w=wrap_content h=wrap_content size=16dp color=#FFFFFFFF me=3dp
      - AppCompatTextView @tv_public_screen_news_tips "بما في ذلك وابل إعادة الكونيزات، وإخطار إرجاع الكونيزات في اللعبة." w=match_parent h=wrap_content size=12dp color=#FF999999 mt=12dp
      - com.juxiao.androidx.widget.DrawableTextView @tv_related_to_me_background w=match_parent h=0dp bg=#FFFCFCFC mt=18dp

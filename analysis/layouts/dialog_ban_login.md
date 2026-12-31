# `dialog_ban_login.xml`

> شجرة العرض كما هي في الحزمة (نصوص عربية من `values-ar`، مقاسات `dp`، ألوان `@color` محلولة).

- ConstraintLayout w=match_parent h=wrap_content bg=#shape_white_round_10
  - TextView @title "ملاحظة" w=match_parent h=wrap_content size=21dp color=#ffa5a5a5 mt=15dp gravity=center
  - TextView @message w=match_parent h=wrap_content size=15dp color=#FF1A1A1A mt=10dp mb=20dp pl=15dp pr=15dp
  - TextView @title_type "نوع الحظر:" w=wrap_content h=wrap_content size=15dp color=#FF1A1A1A mt=10dp mb=20dp pl=15dp pr=15dp gravity=center
  - TextView @type w=0dp h=wrap_content size=15dp color=#FF1A1A1A me=15dp mt=10dp mb=20dp
  - TextView @title_details "تفاصيل الحظر :" w=wrap_content h=wrap_content size=15dp color=#FF1A1A1A mt=10dp mb=20dp pl=15dp pr=15dp gravity=center
  - TextView @details w=0dp h=wrap_content size=15dp color=#FF1A1A1A me=15dp mt=10dp mb=20dp
  - TextView @title_reason "السبب:" w=wrap_content h=wrap_content size=15dp color=#FF1A1A1A mt=10dp mb=20dp pl=15dp pr=15dp gravity=center
  - TextView @reason w=0dp h=wrap_content size=15dp color=#FF1A1A1A me=15dp mt=10dp mb=20dp
  - TextView @title_time "وقت الحظر:" w=wrap_content h=wrap_content size=15dp color=#FF1A1A1A mt=10dp mb=20dp pl=15dp pr=15dp gravity=center
  - TextView @time w=0dp h=wrap_content size=15dp color=#FF1A1A1A me=15dp mt=10dp
  - TextView @title_endtime "وقت إلغاء الحظر:" w=wrap_content h=wrap_content size=15dp color=#FF1A1A1A mt=10dp mb=20dp pl=15dp pr=15dp gravity=center
  - TextView @endtime w=0dp h=wrap_content size=15dp color=#FF1A1A1A me=15dp mt=10dp
  - TextView @title_block_id "حظر المعرف:" w=wrap_content h=wrap_content size=15dp color=#FF1A1A1A mt=10dp mb=20dp pl=15dp pr=15dp gravity=center
  - TextView @block_id w=0dp h=wrap_content size=15dp color=#FF1A1A1A me=15dp mt=10dp
  - View @line w=match_parent h=0.5dp bg=#FFEEEEEE mt=20dp
  - TextView @btn_ok "فهمت" w=match_parent h=43dp size=16dp color=#FFD1A070 gravity=center

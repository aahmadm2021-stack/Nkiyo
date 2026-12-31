# `activity_search_room.xml`

> شجرة العرض كما هي في الحزمة (نصوص عربية من `values-ar`، مقاسات `dp`، ألوان `@color` محلولة).

- ConstraintLayout w=match_parent h=match_parent
  - AppCompatImageView @iv_back w=wrap_content h=wrap_content src=#bitmap_icon_arrow_left_black
  - AppCompatEditText @search_edit w=0dp h=48dp size=14dp color=#FF333333 bg=#bg_search_edit mt=32dp pl=15dp pr=15dp hint=ابحث عن الموضوع / الايدي / اللقب
  - AppCompatTextView @tv_cancel "ابحث" w=wrap_content h=48dp size=16dp color=#FF333333 pl=15dp pr=15dp gravity=center
  - Group @group_search_history w=wrap_content h=wrap_content vis=gone
  - AppCompatTextView @tv_search_history_title "تاريخ بحث" w=wrap_content h=wrap_content size=15dp color=#FF999999 ms=12dp mt=5dp
  - AppCompatImageView @iv_search_clear_history w=wrap_content h=wrap_content src=#ic_search_clear me=15dp
  - com.juxiao.androidx.international.widget.tags.RtlTagFlowLayout @flow_search w=match_parent h=wrap_content
  - com.tongdaxing.erban.libcommon.common.widget.StatusLayout w=match_parent h=0dp mt=8dp
    - androidx.recyclerview.widget.RecyclerView @recycler_view w=match_parent h=match_parent

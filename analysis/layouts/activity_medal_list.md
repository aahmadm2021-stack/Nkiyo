# `activity_medal_list.xml`

> شجرة العرض كما هي في الحزمة (نصوص عربية من `values-ar`، مقاسات `dp`، ألوان `@color` محلولة).

- ConstraintLayout w=match_parent h=match_parent bg=#bg_medal
  - com.juxiao.androidx.widget.AppToolBar @toolbar
  - RecycledImageView @avatar w=30dp h=30dp
  - TextView @title "اشارتي" w=0dp h=45dp size=17sp color=#FFFFFFFF ms=8dp gravity=center_vertical
  - Group @group_wear w=wrap_content h=wrap_content vis=gone
  - androidx.recyclerview.widget.RecyclerView @medal_list w=match_parent h=wrap_content mt=30dp
  - com.juxiao.androidx.widget.DrawableTextView @tv_wear "ارتداء اشارة" w=206dp h=42dp size=20dp color=#FF261A1A mt=18dp gravity=center
  - com.juxiao.androidx.widget.DrawableTextView @dt_background w=match_parent h=0dp mt=37dp mb=12dp
  - magicindicator.MagicIndicator @tab_indicator w=0dp h=60dp mt=16dp
  - RtlViewPagerFixed @viewPager w=0dp h=0dp mb=12dp

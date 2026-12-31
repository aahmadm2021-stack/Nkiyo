# `activity_rank_contribute_list.xml`

> شجرة العرض كما هي في الحزمة (نصوص عربية من `values-ar`، مقاسات `dp`، ألوان `@color` محلولة).

- ConstraintLayout w=match_parent h=match_parent bg=#FF000000
  - TopCropImageView @iv_bg w=match_parent h=match_parent
  - RtlViewPagerFixed @view_pager w=match_parent h=match_parent orientation=horizontal
  - LinearLayout @layoutTitleBar w=match_parent h=50dp mt=25dp gravity=center_vertical orientation=horizontal
    - ImageView @imageBack w=wrap_content h=wrap_content src=#bitmap_icon_arrow_left_white ms=10dp
    - magicindicator.MagicIndicator @magic_indicator w=0dp h=50dp ms=12dp me=8dp
    - AppCompatImageView @iv_reward w=50dp h=50dp src=#ic_rank_contribute_reward
  - com.juxiao.androidx.widget.DrawableTextView @tv_reward "مكافأة" w=wrap_content h=wrap_content size=8dp color=#FFFFFFFF me=15dp mt=80dp pl=3dp pt=2dp pr=3dp pb=2dp gravity=center vis=gone
  - Group @group_area w=wrap_content h=wrap_content vis=gone
  - AppCompatTextView @tv_area_name "القائمة العالمية" w=wrap_content h=wrap_content size=16dp color=#FFFFFFFF me=6dp mb=12dp
  - AppCompatImageView @iv_flip w=wrap_content h=wrap_content src=#ic_rank_contribute_close me=16dp

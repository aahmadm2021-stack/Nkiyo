# `item_mine_main_top.xml`

> شجرة العرض كما هي في الحزمة (نصوص عربية من `values-ar`، مقاسات `dp`، ألوان `@color` محلولة).

- ConstraintLayout w=match_parent h=wrap_content
  - AppCompatImageView @iv_setting w=@dimen/dp_39 h=@dimen/dp_39 src=#ic_me_shezhi me=@dimen/dp_5 vis=gone
  - AppCompatImageView @iv_start_edit w=wrap_content h=wrap_content src=#bitmap_ic_me_home_next pt=@dimen/dp_24 pb=@dimen/dp_24
  - WearPreviewView @iv_avatar w=@dimen/dp_96 h=@dimen/dp_96 ms=@dimen/dp_9 mt=@dimen/dp_35
  - AppCompatTextView @tv_gift_name w=@dimen/dp_0 h=wrap_content size=@dimen/dp_20 color=@color/black ms=@dimen/dp_14 me=@dimen/dp_10 mt=@dimen/dp_11 gravity=start
  - RecycledImageView @iv_user_level w=wrap_content h=@dimen/dp_18 ms=@dimen/dp_14 mt=@dimen/dp_2 vis=gone
  - RecycledImageView @iv_exper_level w=wrap_content h=@dimen/dp_18 ms=@dimen/dp_8 mt=@dimen/dp_2 vis=gone
  - RecycledImageView @iv_charm_level w=wrap_content h=@dimen/dp_18 ms=@dimen/dp_8 mt=@dimen/dp_2 vis=gone
  - Barrier @b_level w=wrap_content h=wrap_content
  - AppCompatTextView @tv_id w=wrap_content h=wrap_content size=@dimen/dp_16 color=#ffcaa168 mt=@dimen/dp_4
  - AppCompatTextView @tv_friends w=wrap_content h=wrap_content size=@dimen/dp_12 color=@color/color_ffa9b0b8 mt=@dimen/dp_19
  - AppCompatTextView @tv_attentions w=wrap_content h=wrap_content size=@dimen/dp_12 color=@color/color_ffa9b0b8 ms=@dimen/dp_67 mt=@dimen/dp_19
  - AppCompatTextView @tv_fans w=wrap_content h=wrap_content size=@dimen/dp_12 color=@color/color_ffa9b0b8 ms=@dimen/dp_67 mt=@dimen/dp_19
  - com.juxiao.androidx.widget.DrawableTextView @dt_background w=match_parent h=@dimen/dp_100 mt=@dimen/dp_54
  - AppCompatTextView @tv_invitation "@string/menu_my_recharge_share" w=0dp h=match_parent size=@dimen/dp_12 color=#ffa9b0b8 gravity=center
  - AppCompatTextView @tv_wallet "@string/menu_my_wallet" w=0dp h=match_parent size=@dimen/dp_12 color=#ffacaead gravity=center
  - AppCompatTextView @tv_my_room "@string/menu_create_my_room" w=0dp h=match_parent size=@dimen/dp_12 color=#ffacaead gravity=center vis=gone
  - AppCompatTextView @tv_mall "@string/dress_up_mall" w=0dp h=match_parent size=@dimen/dp_12 color=#ffacaead gravity=center

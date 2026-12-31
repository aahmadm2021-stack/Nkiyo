# `layout_widget_home_item.xml`

> شجرة العرض كما هي في الحزمة (نصوص عربية من `values-ar`، مقاسات `dp`، ألوان `@color` محلولة).

- merge w=match_parent h=wrap_content
  - ConstraintLayout w=match_parent h=wrap_content
    - androidx.cardview.widget.CardView @avatar_bg w=match_parent h=0dp
      - AppCompatImageView @avatar_bg_iv w=match_parent h=match_parent
    - com.juxiao.androidx.widget.DrawableTextView w=0dp h=@dimen/dp_80
    - com.juxiao.androidx.widget.DrawableTextView w=0dp h=@dimen/dp_80
    - LinearLayout w=0dp h=wrap_content mb=@dimen/dp_3 gravity=center_vertical orientation=horizontal
      - RecycledShapeableImageView @iv_national_flag w=@dimen/dp_26 h=@dimen/dp_16 me=@dimen/dp_8 vis=gone
      - com.tongdaxing.erban.libcommon.widget.NickNameView @tv_user_nick w=wrap_content h=wrap_content size=@dimen/dp_16 color=@color/white
    - com.ruffian.library.widget.RLinearLayout @rl_tag w=wrap_content h=wrap_content me=@dimen/dp_12 mb=@dimen/dp_11 pt=2dp pb=2dp gravity=center orientation=horizontal vis=gone
      - RecycledImageView @iv_room_tag w=wrap_content h=@dimen/dp_12
      - AppCompatTextView @countTv w=wrap_content h=wrap_content size=@dimen/dp_12 color=@color/common_color_11 ms=@dimen/dp_3
    - AppCompatTextView @tv_user_title w=@dimen/dp_0 h=wrap_content size=@dimen/dp_14 color=@color/white ms=@dimen/dp_12 me=@dimen/dp_12 mb=@dimen/dp_11
    - RecycledImageView @iv_game_badge w=@dimen/dp_42 h=@dimen/dp_42 me=@dimen/dp_6 mt=@dimen/dp_6 vis=gone
    - Space @space_top w=0dp h=wrap_content mt=@dimen/dp_10
    - AppCompatImageView @iv_level w=@dimen/dp_32 h=@dimen/dp_32 ms=@dimen/dp_12 vis=gone
    - AppCompatImageView @iv_pk w=@dimen/dp_28 h=@dimen/dp_28 src=#ic_pk ms=@dimen/dp_10 vis=gone
    - Barrier @b_top w=wrap_content h=wrap_content
    - RecycledImageView @iv_top_badge w=wrap_content h=@dimen/dp_20 ms=@dimen/dp_12 mt=@dimen/dp_6 vis=gone
    - RecycledImageView @iv_badge w=wrap_content h=@dimen/dp_20 ms=@dimen/dp_12 mt=@dimen/dp_6 vis=gone
    - RecycledImageView @ic_anchor_mission_lv w=@dimen/dp_56 h=@dimen/dp_30 me=@dimen/dp_12
    - RecycledImageView @ic_room_model_lv w=wrap_content h=@dimen/dp_16 me=@dimen/dp_12

# `item_mine_two.xml`

> شجرة العرض كما هي في الحزمة (نصوص عربية من `values-ar`، مقاسات `dp`، ألوان `@color` محلولة).

- ConstraintLayout w=match_parent h=wrap_content pt=@dimen/dp_14 pb=@dimen/dp_14
  - ImageView @iv_mine_icon w=@dimen/dp_31 h=@dimen/dp_30 src=#ic_me_invitation
  - TextView @tv_mine_title w=match_parent h=wrap_content size=@dimen/dp_12 color=@color/color_666666 mt=@dimen/dp_8 gravity=center
  - View @mine_space w=31dp h=@dimen/dp_0
  - ConstraintLayout @mine_hint w=0dp h=wrap_content vis=gone
    - com.juxiao.androidx.widget.DrawableTextView @bg_mine_hint w=0dp h=0dp
    - TextView @tv_mine_hint w=wrap_content h=wrap_content size=@dimen/dp_10 color=@color/white pl=@dimen/dp_6 pt=@dimen/dp_3 pr=@dimen/dp_6 pb=@dimen/dp_3 gravity=center

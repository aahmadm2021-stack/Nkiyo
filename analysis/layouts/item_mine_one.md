# `item_mine_one.xml`

> شجرة العرض كما هي في الحزمة (نصوص عربية من `values-ar`، مقاسات `dp`، ألوان `@color` محلولة).

- ConstraintLayout w=match_parent h=wrap_content pt=14dp pb=14dp
  - ImageView @iv_mine_icon w=40dp h=40dp src=#ic_me_invitation
  - TextView @tv_mine_title w=match_parent h=wrap_content size=12dp color=#FF666666 mt=8dp gravity=center
  - View @mine_space w=40dp h=0dp
  - ConstraintLayout @mine_hint w=0dp h=wrap_content vis=gone
    - com.juxiao.androidx.widget.DrawableTextView @bg_mine_hint w=0dp h=0dp
    - TextView @tv_mine_hint w=wrap_content h=wrap_content size=10dp color=#FFFFFFFF pl=6dp pt=3dp pr=6dp pb=3dp gravity=center

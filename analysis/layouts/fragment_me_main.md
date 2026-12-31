# `fragment_me_main.xml`

> شجرة العرض كما هي في الحزمة (نصوص عربية من `values-ar`، مقاسات `dp`، ألوان `@color` محلولة).

- ObservableScrollView w=match_parent h=match_parent bg=#bg_mine
  - ConstraintLayout w=match_parent h=wrap_content
    - theme.ThemeView @iv_bg w=match_parent h=0dp
    - androidx.legacy.widget.Space @iv_avatar_space w=match_parent h=0dp
    - WearPreviewView @iv_avatar w=100dp h=100dp
    - com.tongdaxing.erban.libcommon.widget.NickNameView @tv_nick_name w=0dp h=wrap_content size=20dp color=#FF000000 mt=10dp gravity=center
    - RecycledImageView @iv_user_level w=26dp h=26dp mt=5dp vis=gone
    - RecycledImageView @iv_exper_level w=26dp h=26dp ms=8dp mt=5dp vis=gone
    - RecycledImageView @iv_charm_level w=26dp h=26dp ms=8dp mt=5dp vis=gone
    - Barrier @b_level w=wrap_content h=wrap_content
    - PrettyIDView @tv_id w=0dp h=wrap_content size=14dp ms=12dp mt=5dp pt=0dp pb=0dp gravity=center
    - ImageView @copy_id w=wrap_content h=wrap_content src=#ic_id_copy ms=7dp me=12dp
    - LinearLayout @gp_friends w=0dp h=wrap_content mt=15dp orientation=vertical
      - TextView @tv_friends_num "0" w=match_parent h=match_parent size=20dp color=#FF333333 gravity=center
      - TextView @tv_friends_title "أصدقاء" w=match_parent h=match_parent size=12dp color=#FF1A1A1A gravity=center
    - LinearLayout @gp_attentions w=0dp h=wrap_content orientation=vertical
      - TextView @tv_attentions_num "0" w=match_parent h=match_parent size=20dp color=#FF333333 gravity=center
      - TextView @tv_attentions_title "متابعون" w=match_parent h=match_parent size=12dp color=#FF1A1A1A gravity=center
    - LinearLayout @gp_fans w=0dp h=wrap_content orientation=vertical
      - TextView @tv_fans_num "0" w=match_parent h=match_parent size=20dp color=#FF333333 gravity=center
      - TextView @tv_fans_title "مشجعون" w=match_parent h=match_parent size=12dp color=#FF1A1A1A gravity=center
    - AppCompatImageView @bg_wallet w=match_parent h=0dp bg=#bg_mine_wallet_1 mt=31dp
    - AppCompatImageView @iv_wallet w=0dp h=0dp src=#bg_mine_wallet_2 ms=2dp mb=3dp
    - androidx.legacy.widget.Space @iv_wallet_space w=0dp h=0dp
    - TextView @tv_wallet "محفظتي" w=wrap_content h=wrap_content size=14dp color=#FFFFFFFF
    - com.juxiao.androidx.widget.DrawableTextView @wallet_check "يفحص" w=wrap_content h=wrap_content size=14dp color=#fffc643c me=13dp pl=14dp pt=9dp pr=14dp pb=9dp
    - androidx.recyclerview.widget.RecyclerView @rv_list_1 w=match_parent h=wrap_content bg=#shape_me_bottom pt=10dp pb=10dp
    - androidx.recyclerview.widget.RecyclerView @rv_list_2 w=match_parent h=wrap_content bg=#shape_white_r_15 mt=12dp mb=36dp pt=23dp pb=23dp

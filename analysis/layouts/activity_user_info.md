# `activity_user_info.xml`

> شجرة العرض كما هي في الحزمة (نصوص عربية من `values-ar`، مقاسات `dp`، ألوان `@color` محلولة).

- ConstraintLayout w=match_parent h=match_parent
  - androidx.coordinatorlayout.widget.CoordinatorLayout @content w=match_parent h=match_parent
    - com.google.android.material.appbar.AppBarLayout @appbar_view w=match_parent h=wrap_content bg=#00000000
      - com.google.android.material.appbar.CollapsingToolbarLayout @collapsing_view w=match_parent h=wrap_content
        - com.kiyo.mobile.ui.me.user.widget.UserInfoHeadView @headView w=match_parent h=wrap_content
        - Toolbar w=match_parent h=wrap_content bg=#00000000
          - FrameLayout w=match_parent h=wrap_content
            - View @toolbarBg w=match_parent h=match_parent bg=#bg_user_info_top
            - com.juxiao.androidx.widget.AppToolBar @toolbar
    - ConstraintLayout w=match_parent h=match_parent
      - magicindicator.MagicIndicator @tab_indicator w=0dp h=wrap_content
      - androidx.viewpager2.widget.ViewPager2 @vp_content w=match_parent h=0dp mt=8dp
  - Group @group_btn_container w=match_parent h=wrap_content vis=gone
  - androidx.cardview.widget.CardView @card_chat w=120dp h=40dp mb=10dp
    - com.juxiao.androidx.widget.DrawableTextView w=match_parent h=match_parent size=14dp color=#FFFFFFFF
    - AppCompatTextView "دردشة" w=wrap_content h=wrap_content color=#FFFFFFFF
  - androidx.cardview.widget.CardView @card_follow w=120dp h=40dp mb=10dp
    - ConstraintLayout w=match_parent h=match_parent
      - AppCompatImageView @iv_follow w=wrap_content h=wrap_content src=#ic_user_info_not_attention
      - AppCompatTextView @tv_follow "متابعون" w=wrap_content h=wrap_content color=#FFB96A1B ms=9dp
  - FloatingScreenView @float_screen_view w=match_parent h=match_parent vis=visible
  - AnimationPlayerView @animate_imageview w=match_parent h=match_parent vis=gone
  - RecycledImageView @ic_ban w=195dp h=195dp
  - View @bg_preview_blank w=match_parent h=0dp
  - com.juxiao.androidx.widget.DrawableTextView @bg_preview w=match_parent h=0dp
  - com.juxiao.androidx.widget.DrawableTextView @btn_cancel "الغاء" w=144dp h=38dp size=16dp color=#FFFFFFFF mb=16dp gravity=center
  - TextView @btn_buy "شراء" w=144dp h=38dp size=16dp color=#FF370D00 bg=#ic_dress_up_preview_buy mb=16dp gravity=center
  - TextView @hint "جارٍ المعاينة" w=match_parent h=wrap_content size=14dp color=#FFFFFFFF mb=25dp gravity=center
  - Group @g_preview w=wrap_content h=wrap_content vis=gone

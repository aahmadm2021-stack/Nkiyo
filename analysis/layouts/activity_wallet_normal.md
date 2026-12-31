# `activity_wallet_normal.xml`

> شجرة العرض كما هي في الحزمة (نصوص عربية من `values-ar`، مقاسات `dp`، ألوان `@color` محلولة).

- ConstraintLayout w=match_parent h=match_parent bg=#FFF9F8F4
  - View w=match_parent h=218dp bg=#bg_fragment_me
  - com.juxiao.androidx.widget.AppToolBar @toolbar
  - TextView @tv_diamond_title "الرصيد:" w=wrap_content h=wrap_content size=16dp color=#FF000000 ms=21dp
  - TextView @tv_diamond_count w=240dp h=40dp size=38dp color=#FF000000 mt=22dp gravity=center_vertical
  - ImageView @ic_coin w=40dp h=40dp src=#ic_charge_item_gold vis=invisible
  - com.juxiao.androidx.widget.DrawableTextView @tv_bill "فاتورة" w=wrap_content h=wrap_content size=14dp pl=10dp pt=4dp pr=10dp pb=4dp gravity=center
  - View @blank w=match_parent h=0dp
  - com.juxiao.androidx.widget.DrawableTextView @bg_wallet_list w=match_parent h=0dp
  - AdBannerViewPager @banner_view w=match_parent h=0dp mt=16dp
  - Group @g_banner w=wrap_content h=wrap_content vis=gone
  - AppCompatTextView @tv_recharge "شحن" w=wrap_content h=wrap_content size=16dp color=#FF333333 ms=20dp mt=15dp
  - androidx.recyclerview.widget.RecyclerView @rv_list w=match_parent h=0dp mt=16dp mb=16dp
  - com.juxiao.androidx.widget.DrawableTextView @tv_h5_pay w=match_parent h=42dp mb=34dp
  - AppCompatTextView @tv_recharge_tip "اي مشكلة حول الشحن" w=0dp h=wrap_content color=#FFA16C2F ms=23dp me=40dp
  - AppCompatTextView @tv_feedback "تعليقات" w=wrap_content h=42dp color=#FFC69D78 me=17dp gravity=center

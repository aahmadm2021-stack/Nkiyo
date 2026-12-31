# `activity_login_main.xml`

> شجرة العرض كما هي في الحزمة (نصوص عربية من `values-ar`، مقاسات `dp`، ألوان `@color` محلولة).

- ConstraintLayout w=match_parent h=match_parent
  - FixedTextureView @videoView w=match_parent h=match_parent
  - com.juxiao.androidx.widget.DrawableTextView @tv_contact_us "اتصل بنا" w=wrap_content h=wrap_content size=12dp color=#FFFFFFFF me=15dp mt=60dp pl=10dp pt=7dp pr=10dp pb=7dp gravity=center
  - RecycledImageView w=197dp h=68dp src=#launch_login_logo_title mt=158dp
  - FrameLayout @iv_login_google w=0dp h=56dp bg=#bg_gg_login_bt mb=24dp
    - RecycledImageView w=28dp h=28dp src=#ic_login_google ms=14dp
    - TextView "Google" w=wrap_content h=wrap_content size=14sp color=#FF333333
  - FrameLayout @iv_login_facebook w=0dp h=56dp bg=#bg_fb_login_bt mb=24dp vis=visible
    - RecycledImageView w=28dp h=28dp src=#ic_login_face_book ms=14dp
    - TextView "Facebook" w=wrap_content h=wrap_content size=14sp color=#FFFFFFFF
  - LinearLayout @ll_or w=wrap_content h=wrap_content mb=24dp gravity=center_vertical
    - View w=80dp h=1dp bg=#FFFFFFFF
    - TextView "OR" w=wrap_content h=wrap_content size=14sp color=#FFFFFFFF
    - View w=80dp h=1dp bg=#FFFFFFFF
  - RecycledImageView @iv_login_phone w=wrap_content h=wrap_content src=#ic_login_phone mb=40dp
  - AppCompatTextView @tv_agreement_start "بالتسجيل ، فإنك توافق على…" w=match_parent h=wrap_content size=10dp color=#FFFFFFFF mb=48dp gravity=center

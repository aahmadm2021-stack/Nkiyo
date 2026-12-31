# `activity_settings.xml`

> شجرة العرض كما هي في الحزمة (نصوص عربية من `values-ar`، مقاسات `dp`، ألوان `@color` محلولة).

- LinearLayout w=match_parent h=match_parent orientation=vertical
  - com.juxiao.androidx.widget.AppToolBar @toolbar
  - AppCompatTextView @tv_language "اللغة" w=match_parent h=60dp size=16dp color=#FF333333 pl=16dp pr=16dp gravity=center_vertical
  - AppCompatTextView @binding_ll "حساب" w=match_parent h=60dp size=16dp color=#FF333333 pl=16dp pr=16dp gravity=center_vertical
  - AppCompatTextView @rly_password "إعادة تعيين كلمة السر" w=match_parent h=60dp size=16dp color=#FF333333 pl=16dp pr=16dp gravity=center_vertical
  - AppCompatTextView @clear_cache_ll "مسح ذاكرة التخزين المؤقت" w=match_parent h=60dp size=16dp color=#FF333333 pl=16dp pr=16dp gravity=center_vertical
  - LinearLayout @about_me_ll w=match_parent h=60dp pl=16dp pr=16dp gravity=center_vertical orientation=horizontal
    - AppCompatTextView "حولنا" w=0dp h=match_parent size=16dp color=#FF333333 gravity=center_vertical
    - AppCompatTextView @version_tv w=wrap_content h=wrap_content size=12sp color=#ffcecece me=8dp
    - AppCompatImageView w=8dp h=wrap_content src=#bitmap_icon_arrow_right
  - AppCompatTextView @user_agreement_ll "اتفاق المستعمل" w=match_parent h=60dp size=16dp color=#FF333333 pl=16dp pr=16dp gravity=center_vertical
  - LinearLayout @user_application_laboratory w=match_parent h=60dp pl=16dp pr=16dp gravity=center_vertical orientation=horizontal vis=gone
    - AppCompatTextView "تبديل السياق" w=0dp h=match_parent size=16dp color=#FF333333 gravity=center_vertical
    - AppCompatTextView @user_application_context w=wrap_content h=wrap_content size=12sp color=#ffcecece me=8dp
    - AppCompatImageView w=8dp h=wrap_content src=#bitmap_icon_arrow_right
  - AppCompatTextView @test_domain "تشخيص الشبكة" w=match_parent h=60dp size=16dp color=#FF333333 pl=16dp pr=16dp gravity=center_vertical
  - AppCompatTextView @logout_tv "تسجيل الخروج" w=match_parent h=50dp size=15dp color=#FFB96A1B bg=#shape_border_bg gravity=center

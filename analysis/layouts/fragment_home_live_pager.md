# `fragment_home_live_pager.xml`

> شجرة العرض كما هي في الحزمة (نصوص عربية من `values-ar`، مقاسات `dp`، ألوان `@color` محلولة).

- ConstraintLayout w=match_parent h=match_parent
  - theme.ThemeView @theme_head w=match_parent h=0dp
  - Guideline @gl_bar w=match_parent h=wrap_content orientation=horizontal
  - AppCompatImageView w=match_parent h=386dp
  - magicindicator.MagicIndicator @mi_home_indicator w=@dimen/dp_0 h=wrap_content ms=@dimen/dp_16 me=@dimen/dp_13
  - androidx.legacy.widget.Space @sp_v w=match_parent h=wrap_content mb=@dimen/dp_8
  - AppCompatImageView @user_scan_iv w=@dimen/dp_26 h=@dimen/dp_26 src=#icon_home_search me=@dimen/dp_10
  - AppCompatImageView @iv_start_live w=@dimen/dp_26 h=@dimen/dp_26 src=#icon_start_live me=@dimen/dp_19
  - androidx.legacy.widget.Space @space w=wrap_content h=wrap_content mt=@dimen/dp_4
  - RtlViewPagerFixed @vp_home_content w=match_parent h=@dimen/dp_0
  - View @blank w=match_parent h=match_parent vis=gone

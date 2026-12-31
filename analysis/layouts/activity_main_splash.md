# `activity_main_splash.xml`

> شجرة العرض كما هي في الحزمة (نصوص عربية من `values-ar`، مقاسات `dp`، ألوان `@color` محلولة).

- FrameLayout w=match_parent h=match_parent
  - RecycledImageView @iv_activity w=match_parent h=match_parent orientation=vertical vis=gone
  - com.opensource.svgaplayer.SVGAImageView @svga_activity w=match_parent h=match_parent vis=gone
  - com.juxiao.androidx.widget.DrawableTextView @tv_skip w=wrap_content h=wrap_content color=#FFFFFFFF me=12dp mt=56dp pl=11dp pt=7dp pr=11dp pb=7dp gravity=center vis=gone

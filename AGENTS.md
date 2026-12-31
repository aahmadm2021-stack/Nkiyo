# AGENTS.md

## What this repo is
A behavioral/visual rebuild of the decompiled Android app `com.kiyo.mobile` (Kiyo 1.2.8.2) as a mobile-first Arabic (RTL) web app plus a zero-dependency mock backend that mirrors the real API paths.

## Run
```bash
node server/server.js        # serves app/ and /api/* on :12000 (PORT to override)
```
No build step, no npm install, no test framework. Node 18+ only.

## Layout
- `app/index.html` — phone frame + inline SVG icon sprite (`#i-<name>` symbols). Add new icons here.
- `app/css/app.css` — all styles; design tokens at `:root` (gold `#FED700`, pink `#FA5E70`, purple `#2F0D78`, radii `--r-7/12/16`).
- `app/js/app.js` — entry, registers screens into `routes`, hash routing (`#/room/:id`, `#/profile/:uid`).
- `app/js/nav.js` — `go/back/reset`, `tabbar()`, `bindTabs()`.
- `app/js/ui.js` — `icon()`, `avatar()`, `toast()`, `sheet()`, `giftFx()`, `coinRain()`, `coins()`, `giftIcon()`.
- `app/js/api.js` — thin fetch wrapper over `/api/*`.
- `app/js/screens/*.js` — one module per screen exporting `{ html(params), mount(root, params) }`.
- `server/server.js` — route table keyed `'GET /api/...'`; `server/data.js` holds seeds and in-memory state.

## Conventions / gotchas
- **No emoji in UI.** The rendering environment may lack a color-emoji font; use the SVG sprite (`icon('gift')`) instead.
- Screen modules are ES modules loaded directly by the browser: keep relative imports and no bundler syntax.
- `mount()` is called with `this` bound to the screen module (room screen re-invokes `this.mount` after fetching data).
- Static assets are served with `Cache-Control: no-store`; when changing JS/CSS during review, reload with a cache-busting query (`/?v=N#/home`) because ES module URLs are otherwise reused.
- Room cache lives in `app/js/screens/room.js` (`currentRoom`); `home.js` caches `basic`/`rooms`.
- Mock API envelope: `{ code: 0, success: true, data }`; errors `{ code, success: false, message }`.
- All user-facing copy is Arabic and the document is `dir="rtl"`; use logical CSS properties (`inset-inline-start`, `padding-inline`) so RTL stays correct.

## XML layout engine (`app/js/xmlscreen.js`) + verification
- Layouts come from the real APK: `app/data/layouts/*.json` (795 files, one per `res/layout/*.xml`). Never invent geometry; if a value is missing in the JSON, leave it unresolved rather than guessing.
- Re-acquire the source of truth when needed (the APK is not committed):
  `curl -L -o /tmp/kiyo.apk "https://d.apkpure.com/b/APK/com.kiyo.mobile?version=latest"` (~78 MB), then
  `python3 tools/verify_layouts.py --apk /tmp/kiyo.apk --limit 10` (needs `pip install androguard`; no Java in this image).
- `verify_layouts.py` decodes AXML + `resources.arsc` (dimen = mantissa in bits 8+, radix in bits 4-7, negatives encoded as `0x1000000 + value`) and compares tag/id/w/h/constraints/margins/padding/visibility/ratio. Last run: 795 compared, 759 exact, 36 differing only in `?attr/...` reference form.
- Engine rules that matter: children are absolutely positioned inside the parent's *padding box*, so `ref()` must subtract the container padding (`pad0`) or padding is counted twice; `RelativeLayout` children with `match_parent` width and a single horizontal rule are measured against the remaining space on that rule's side; flow children with `match_parent` width/height and margins use `calc(100% - margins)`.
- Positioning is LTR-based (`left`), even though the document is RTL. A full logical-anchor mirroring pass was measured (5 layouts better, 22 worse) and reverted — do not re-apply it without re-measuring all 645 layouts.
- QA harness: `#/qa?autoqa=1` with `QA_OUT=/tmp/qa.json node tools/qa_cdp.js <url> 1100`; each problem line now lists offending element ids, e.g. `تجاوز أفقي: 1 (tv_view_all)`. Current baseline: 510/645 clean; compare runs with a diff over the JSON to prove 0 regressions.

## Screen specs (`app/data/screens/*.json`) + widgets
- A spec is `{ layout, api, bind, repeat, widgets, actions }`. `bind`/`repeat.map` write server values onto real XML ids; `repeat.grid` sets a `GridLayoutManager`-like column count (not in XML — document the evidence when you set it).
- **Never bind a field the API does not return**: `applyField('text')` now ignores `null`/`undefined` so the real XML string survives. A bind whose path is missing is a spec bug, not a reason to blank the label.
- `app/js/widgets.js` holds the behaviour of custom Android views that the layout XML cannot express, keyed by id in `spec.widgets` (screen level) or `spec.repeat.*.widgets` (per list item):
  - `prettyId` — `PrettyIDView`. No level → text `ID:<prettyId>` in `piv_noLevelColor` `#FF1A1A1A` (from `resources.arsc`). Level 1..12 → background `assets/res/pretty_id_level_<n>.png` (nine-patches extracted from the APK by `tools/extract_ninepatch.py`).
  - `avatar` — `WearPreviewView`/`ImageView`; falls back to `assets/res/nim_avatar_default.webp`, drawn as a circle.
- `#/me` uses both: `rv_list_1`/`rv_list_2` are 4-column grids, `tv_id` is the ID widget, `iv_avatar` the avatar widget.
- `#/discover` (`fragment_find_infomation`) is intentionally empty below its two headers: its banners and indicator dots are `visibility="gone"` in the XML and the real app only shows them after banner data arrives.

## Engine change discipline
- Measured-and-rejected experiments are recorded in `analysis/10_الجزء_الثامن.md`: a general sibling `end→end` anchor branch (2 layouts better / 17 worse) and `offsetLeft`-based `ref()` boxes (5 better / 26 worse). Keep such rules narrow (e.g. the accepted branch only fires for `wrap_content` nodes with a single sibling end anchor and no start anchor).

## Entry flow + `activity_main` shell (part 9)
- Entry is `#/splash`. `SplashActivity` semantics live in `app/js/screens/live.js`: the splash mounts, then `go('home')` after 2.2s (the real app goes to main when a login token exists). `splash.json`'s `tv_skip` also goes to `home`.
- `activity_main` is `main_fragment` above a `TabView` sized `match_parent × 77/375`. Only the four tab screens (`home`, `discover`, `messages`, `me`) render the bar (`tabbar()` in `nav.js`, real `icon_main_*` assets); room/purse/wallet/profile do not.
- `.live-bar` (back + «قياسات») is a debug tool, hidden unless the URL has `?debug=1`. `.live-stage` scrolls vertically so tall fragments stay reachable.
- Wrap containers: children are absolutely positioned, so `wrap_content` parents used to collapse to 0 and lift everything after them to the top of the screen. `xmlscreen.js` now sets `el._node` on every element, runs `hugWrapHeights()` (deepest-first, only for containers under 2px tall), keeps a previously measured `wrap_content` height instead of resetting it to `auto`, and resolves `.x-cl` deepest-first. Measured effect: home appbar 0→224, banner `[24,8,398,122]`, indicator `y=224`, `vp_content` `y=274`.
- QA after these engine changes: 510/645 clean, 2 better, 1 worse (`ucrop_activity_photobox`, one overlap). Accepted trade-off; re-measure before touching the hug rule.
- Known open gaps (see `analysis/11_الجزء_التاسع.md`): real banner images are absent from the mock API.

## Home screen structure: shell + pages (part 11)
The real home is **two nested layouts**, not one:
- `fragment_home_live_pager` (the screen): `theme_head` (ThemeView, 375:173, `app:themeId="1"`), an unnamed 386dp `AppCompatImageView` (theme background, no `src` — server/theme), `gl_bar` Guideline with **no position** (so the top bar sits at y=0; only the device status bar offsets it), `mi_home_indicator` (top tabs, marginStart 16 / marginEnd 13), `user_scan_iv` (`icon_home_search.webp`, 26), `iv_start_live` (`icon_start_live.webp`, 26), and `vp_home_content` (`RtlViewPagerFixed`).
- `fragment_home_popular_pager` (a *page* inside it): banner, the two rank cards, a **second** `mi_home_indicator` (the category chips, same id as the outer one — ids are per mounted root so `byId` is fine), and `vp_content` (ViewPager2 → we fill it with `layout_widget_home_item`).
- `fragment_home_attention` (the "follow" page) is only `<include layout="layout_base_list"/>` = `SwipeRefreshLayout` + `RecyclerView rv_base_list`.

Spec mechanics added for this: `spec.pages = {indicator, host, default, map:{tab:screenSpec}}` (`wirePages` in `bind.js` swaps the whole mounted layout), `spec.nested = {hostId: screenSpec}`, and `spec.tabs = {indicator, list, cat:true}` for in-page list refills (chips → `/api/home/v4/videoRoom?tab=hot&cat=<id>`).

Indicator states: selected = XML colour `#383950` + bold + orange 18×4 line; unselected = `#999999` regular (MagicIndicator's `onPageSelected` colour transition, measured from the reference screenshot). `iv_arrow` is `gone` in XML and must be shown only for the tab flagged `arrow: true` (the country tab, like "Brazil ▾" in the original). The active label's colour must be saved (`cell.dataset.fg`) before overriding, or clearing the inline colour falls back to the stage's white.

Chip items come from `home_sub_magic_indicator_item` (pill 28dp, padding 17, optional 18×18 `iv_start`, 14sp) — a *different* item layout from the top tabs' `home_magic_indicator_item`. Category name/colour/icon are server data; the mock serves colours plus `/api/cat/<id>.svg`.

Not reproducible from the APK (documented in `analysis/13_مقارنة_المعاينة_بالأصل.md`): banner and room cover photos, golden room frames, user avatars, the theme background (`assets/mine/bg_mine.svga` is an SVGA animation, needs a full SVGA player), the Super Admin badge and level-31 icons (server URLs in `iv_user_level`/`iv_experience_level`), and the Latam ad banner. Keep those spots empty or with the declared gradient stand-in instead of inventing images.

## Custom home widgets: rank cards + magic indicator (part 10)
- `RankTopThreeCard` (`com.kiyo.mobile.ui.home.widget.RankTopThreeCard`, a `ConstraintLayout`) inflates `layout_rank_top_three_card_view.xml`, whose root is `merge`: the card itself is the constraint parent. `renderLayout` cannot express that (its root children go to flow mode and the card grew to 284px). Use **`mountMergeKids(host, mergeNode, opts)`** from `xmlscreen.js` instead: it keeps the host's own `_node` (so the host's ratio/constraints still resolve), adopts the merge children, and calls `resolveBoxes(host, node)` directly.
  - `opts.box: { h }` pins the host height so the later wrap measurement cannot collapse it.
  - `opts.centerSiblings` enables two narrow resolver branches: `start`+`end` on the *same* sibling → centre horizontally, `top`+`bottom` on the same sibling → centre vertically (the crowns over the avatars). Generalising those branches was measured: 4 layouts worse, 2 better — keep them opt-in.
  - `opts.mirror` resolves the subtree as RTL (`left` is flipped on write, un-flipped inside `ref()`), matching `ivBg.setScaleX(-1f)` in the real constructor plus `constraintStart` semantics.
- Assets: `assets/res/icon_{wr,cr}_{bg,crown_1..3}.webp` extracted from `mipmap-xxhdpi-v4`. Titles from `values-ar`: `wealth_rank` «قائمة الثروة», `charm_rank` «قائمة جاذبية».
- `RankTopThreeCard.m(List<String>)` only receives avatar URLs; the mock server serves them from `GET /api/avatar/<seed>.svg` (deterministic gradient + initial) because the APK ships no user photos.
- `MagicIndicator` has no `ms_*` attrs in the XML: tabs come from `home_magic_indicator_item.xml` (42dp, 8dp horizontal padding = the inter-tab gap, 24sp bold `#FF383950`, 18×4 orange `view_ind` that is `invisible` in XML and shown only for the selected tab). The `magicIndicator` widget measures each label with `textWidth()` (exported from `xmlscreen.js`) and mounts the item layout per tab with `mountMergeKids`.
- Measured home header: banner `[59,8,398,122]`, cards `[51,142,201,70]` / `[259,142,201,70]`, indicator `[51,224,381,46]`, `vp_content` `[35,278,430,364]`, 346 nodes.
- Engine additions worth knowing: `match_parent` height with both anchors on the parent now fills the parent box; `hugWrapWidths()` (+ "widest child" fallback) gives `wrap_content` containers a width when their children are absolute. QA after part 10: **513/645 clean** (was 510), 6 better, 1 worse (`ucrop_activity_photobox`).
- Indicator tabs are wired through the spec: `"tabs": {"indicator": "mi_home_indicator", "list": "vp_content"}` → `wireTabs()` in `bind.js` calls `handlers.onTab(tab)` (live.js → `Api.homeRooms(tab)`), re-fills the list with the same `repeat` rule and calls `setIndicatorActive()`. The first list must come from the **first tab**, not from `homeBasic.rooms` (that one holds all rooms): `live.js` exposes it as `tabRooms`, and `home.json` repeats over `tabRooms`.
echo written
(__openhands_status=$?; printf '\n%s%s%s\n' '__OH_COMMAND_FINISHED_d34dfe4a2db24b34b56be55707c01636_' "$__openhands_status" '__' > /dev/tty; exit "$__openhands_status")
## Room + wallet: programmatic views (part 12)
- `fragment_audio_room_detail` is almost all custom views (`AudioMicroView` seats, `AudioBottomView` toolbar, `MessageView`), so the raw XML renders only the background. Three additions make it a real screen:
  - `spec.inflate = { hostId: layoutName | { layout, mirror } }` (`bind.js`) — inflates a layout inside a custom-view host. A `merge` root is rendered as a `ConstraintLayout` box (Android `merge` children join the host, so constraints must resolve against a box of the host's size).
  - `mirror: true` sets `data-mirror` on the inflated root: the bottom bar is a single horizontal chain, where a full RTL flip gives the app's icon order (message -> mic -> gift centre -> chat/pk).
  - `room.json`: `repeat.micro_container` = 3-column grid of `multi_normal_micro_item` over `room.seats` (12), `widgets.iv_room_bg` = `banner` (server gradient cover), `widgets.space_top` = `size` h=96 (the app sizes that Space in code for the header).
- `seat` widget (`widgets.js`): the adapter configures each seat at runtime — hides `iv_avatar_background/up_image/lock_image/svga_wear/...`, shows `group_info`, pins `iv_avatar` 57x57 centred, moves `group_info` to `top:62px` with a centred nick. Without it every seat renders 0x0 because `iv_avatar` is `top=parent, bottom=space` and `space` is 0 tall.
- `size` widget writes `el._node.h/w` (not only `style`), because `resolveBoxes` recomputes `wrap_content` and would discard an inline height.
- `applyWidgets` numeric args are literals now (`typeof v === 'number'`); before, `{h: 96}` was treated as a data path and resolved to `undefined`.
- Wallet: `RechargeView` is also built in code (no item layout exists in the APK), so `rechargeGrid` widget renders `packages` from `GET /api/purse/query` into `rv_list` (3-column grid, `dir=ltr` on the diamond amount, CSS `.x-dia` instead of an emoji, `ر.س` instead of the missing currency glyph) and emits a bubbling `x-recharge` event that `live.js` turns into `Api.recharge(gold)` + a fresh purse read.
- RTL rule added to `placeAll`: `alignParentEnd` with **no** start anchor, sibling chain or left/right anchor now resolves to the physical left (`x = marginEnd`) in RTL containers. A full-subtree mirror was measured again: 150 bad vs 141 (and 22 layouts worse vs 5 better in an earlier part), so the global flip stays off.
- `messages.json` row: avatar right, nick left of it, date at the top-left, preview below the nick, unread badge on the avatar — matches the original app once the end-anchor rule is on.
- QA after part 12: **795 elements, 141 bad** (horizontal overflow 91, zero width 44, negative coords 15, overlap 6).

## Discover screen, RTL mirroring measurements (part 13)
- `fragment_find_infomation` (شاشة «اكتشاف») now renders its **non-empty** branch, like the APK once data arrives: `b_discoveries_1/2` and `b_exercise_1/2` (`BannerViewPager`) get server banners and the `timeline` swaps the SVGA loading state for them at 1100ms. `ic_discoveries_default` + `n_discoveries`/`n_exercise` stay hidden: in the empty branch both no-data blocks are anchored to the same gone section box and would overlap in Android too, so the mock serves banners instead.
- Engine fix: `BannerViewPager` with `0dp` height **and** `layout_constraintDimensionRatio` used to fall into `__fill` (`h = H - y - mb`) and grew to 586px. `kn.__fill` now requires `!kn.ratio`, so the ratio wins (406×155 for `375:131`).
- Centering inside a vertical `LinearLayout` (block layout, not flex): `alignSelf` is ignored, so `layout_gravity=center` children also get `marginInline:auto` — otherwise `display:block` images hug the RTL inline-start edge.
- Mirror is inherited by nested containers now: `container.dataset.mirror === '1' || container.closest('[data-mirror="1"]')`, and `placeChains` flips each member when the container is mirrored. `mountMergeKids(..., {mirror:true})` subtrees (room bottom bar, rank cards) get correct chains from this.
- Full-root mirroring stays **off**: measured 639/795 clean vs 653 with the current logical-coordinate rules, and it breaks the tuned `messages` row (nick lands on the avatar). `?mirror=1` turns it on for A/B work; document any screen that needs a flipped subtree with `data-mirror`.
- Screenshot tooling: `.phone` is `min(430px,100vw)` centred in `.stage`, so a 428px window clips ~37px of the app on the right. Capture at `--window-size=500,900` (or wider) to see the whole frame.
- QA after part 13: **795 layouts, 5007 elements, 653 clean** (was 633), 142 noted, horizontal overflow 90 (was 116), zero width 42, negative coords 19, overlap 6.

## Decompiled Android tree + backend contract (part 14)
- `android/` holds the real deliverable now: `apktool/` (manifest, 809 layouts/2879 res files, assets, 41,287 smali files for dex1..5), `java/sources/` (23,785 jadx files), `project/` (Gradle consuming both trees in place), `tools/decompile.sh` (jadx 1.5.7 + apktool 3.0.3 from `/workspace/tools`, portable Temurin JDK, no root).
- `kiyo.apk` is a **base split** (`requiredSplitTypes="base__abi,base__density"`, no `lib/`): `libkiyoandroid.so` (getAk/getAkIv/getDk → AES key, IV, sign salt) is missing, so `com.juxiao.jni` cannot run. Ask for `config.arm64_v8a.apk` when crypto must stay compatible.
- Signing lives in `ParamsInterceptor`: `ed` = Base64(AES/CBC/PKCS5(signSrc, ak, akIv)) into body/query, `t` = millis, `sn` = MD5(sorted k=v with 〈〉→<> + dk).substring(7) in headers; responses carrying `ed` are AES-decrypted by the client.
- Endpoints: no Retrofit annotations survive (R8 renames `retrofit2.http.*` to `yi.*`); the real surface is `UriConfig.<HOST>.concat("path")` → 351 paths in `tools/extract_backend.py` output (`backend/endpoints.json`). Method is resolved from `doPostRequest`/`getRequest` call sites (167 resolved, rest `GET|POST`).
- Domain bootstrap: `GET http://tools.hulekeji.com:30561/domain/get?app=com.kiyo.mobile&psw=TFevqhJpQ&version=1` → `{code,message,data:{domain:[[...]]}}`, backup IPs 162.62.218.205 / 49.51.142.20 / 162.62.219.35.
- Exposed secrets to rotate: `facebook_app_secret` ecd4252c8155cad3a674a31783c93d7c, `google_api_key` AIzaSyCblgzQXJ_lev5wjnahjZ0J7IztKfAinXU, Firebase project kiyo-bd32a.

## Replacement backend (part 15)
- `backend/server/` = runnable Node18+ server, zero deps: `node backend/server/server.js` (PORT=12000), tests `node backend/server/test/smoke.cjs` (16/16).
- Implementation strategy: `lib/handlers.js` maps 64 contract paths to real logic (login/ticket session, user, rooms with seats, gifts with wallet debit, fans, blacklist, mic, im member lists, official moderation). Everything else falls through `fallback()` which still answers the correct envelope shape; `/__admin/coverage` reports implemented vs generic (64/351).
- Auth model mirrors the client: `ticket` query/header → session in `data/db.json`; login returns `AccountInfo` shape verified from `AuthCoreImpl` (access_token/refresh_token/netEaseToken/uid/...).
- Verified request params so far: `/acc/phone/auth/login` = phone("cc-number"), smsCode, authUserId, idToken; `/user/v3|v7/get` = queryUid + ticket; `/user/update` = nick/avatar/userDesc/gender/country/voiceUrl/voiceDura. Extracted by `tools/extract_params.py` (only 44/351 resolvable — the rest build params dynamically).
- Gift ids are real: `assets/giftCount/{10,66,99,188,520,1314}.svga`; effect path served at `/res/giftCount/<id>.svga`.
- Signature: lenient by default; `SIGN_STRICT=1 KIYO_DK=...` enforces `sn = md5(sorted k=v (〈〉→<>) + dk)[7:]` and 5-minute `t` skew; `ED_WRAP=1` + `KIYO_AK/AK_IV` wraps responses in `ed`.

## Native Android app (part 16)
- `android-native/` = **editable** Gradle project (Java + XML, no Compose), package `com.kiyo.mobile`, minSdk 24 / compileSdk 35 / AGP 8.7.3 / Gradle 8.9.
- 36 Java files: `core/` (ApiClient with sn/t signing + `ed` unwrap, Signer, Session ticket store, Endpoints), `data/model` (Gson DTOs matching contract), `data/repo` (Auth/User/Home/Room/Gift), `ui/` (login, main+4 fragments, room with 5 adapters, wallet, vip, settings), `ui/widget/AvatarView` draws avatars/covers locally (no image lib).
- Server base URL is a Gradle property (`apiBaseUrl`) → BuildConfig.API_BASE_URL; signing keys via `signingSalt`/`aesKey`/`aesIv`.
- `tools/check_project.py` = pre-build validator (XML well-formed, every R.*/@style/@dimen/@color ref, package-vs-dir, manifest classes, imports). Currently: 36 java / 17 layouts / 148 resources → "سليم". Use it after every edit instead of relying on a full SDK build.
- No Android SDK/JDK-gradle available in this sandbox, so compile is NOT verified — only static checks + javalang parse (36/36 clean). Never claim a green Gradle build.
- `android-native/README_AR.md` documents: build, run, and the 6 extension points (base URL, paths, envelope, DTO names, auth, signing) plus DB swap, Vercel+Supabase deployment, adding a screen, troubleshooting.

## Portability of the server (part 17)
- `backend/server/server.js` now exports `{ listener, server, store }` and only listens when `require.main === module`.
- `backend/server/api/[...path].js` + `backend/server/vercel.json` = Vercel deploy with Root Directory = `backend/server`.
- `STORE=supabase` + `backend/supabase/schema.sql` (kiyo_state JSONB + 12 normalized tables + RLS + bucket). `lib/store-supabase.js` = load-on-boot + 2s write-behind flush, zero changes to handlers.
- `lib/store.js` gained `snapshot()` / `hydrate()` and the `STORE=supabase` hook; smoke tests still 16/16.

## Pruning for LiveKit (part 18)
- `android/tools/prune_plan.py`: scenarios minimal/medium/medium+compose/aggressive; computes transitive closure (a file dies if it references a dead class), emits `android-livekit/prune-globs.txt` + `prune-files.txt`; `--verify` re-applies the filters and must report 0 dangling refs (currently true).
- Reality check: deleting libs cascades hard. medium+compose keeps 13,642/23,785 (57.4%), 4,594 direct + 5,530 cascaded; biggest single causes: Yalantis CropImageView 543, juxiao DrawableTextView 302, fastjson2 JSONReader 252, protobuf ByteString 220, Firebase RemoteSettings 215, chad BaseQuickAdapter 209, and the app's own CoreManager 200 (killed by a removed dep). `android/tools/cascade_causes.py` -> RESTORE_CAUSES.md (3,975 causes ranked).
- `android-livekit/`: Gradle project consuming `../../android/java/sources` with `java.setExcludes(prune-globs + prune-files)`, res/assets from apktool, deps applied from `android/project/app/deps-apk.gradle.kts` + livekit-android 2.3.0 + kotlin 2.0.21.
- Voice abstraction: `voice/VoiceEngine.java` + `NoopVoiceEngine` + `LiveKitVoice.kt` + `VoiceEngines` factory keyed on `BuildConfig.LIVEKIT_URL`.
- Server: `lib/livekit.js` creates/verifies LiveKit JWT (HS256, video grants) with zero deps; `/rtc/token` (+ alias `/agora/token`) issues tokens from `LIVEKIT_API_KEY/SECRET/URL`; smoke suite now 17/17 including signature accept/reject.

## Measurement correction (part 19) — supersedes part 18 numbers
- Root cause of the inflated part-18 figures: the reference scanner read **comments and string literals**, and jadx writes FQNs there (`// from class: com.faceunity…`). Fixed with `android/tools/_scan.py` (`strip_noise()` removes block/line comments + string/char literals). All tools (compile_report, prune_plan, maven_deps, cascade_causes) should import it.
- Even after stripping, deleting a vendor lib genuinely cascades a lot (R8 repackaging ties app code to lib classes), e.g. faceunity-only ≈ 6,462 files. **Do not prune app code**; the correct model is: keep all app code, drop only in-tree copies of Maven-provided libs, add those libs as dependencies.
- Final model `maven-copies` (applied): 23,785 → **17,337 kept (72.9%)**, 6,448 excluded (21 globs of Maven copies), **0 cascade, 0 dangling** (verified).
- `android/tools/maven_deps.py` maps missing groups → real coordinates (fastjson2, protobuf-javalite, tinker, ucrop, lottie, glide, rxjava2, realm-annotations, utilcodex, svga, BaseRecyclerViewAdapterHelper, exoplayer 2.19.1, jackson, mmkv, bugly, switchbutton, sqlcipher, billing, play-services-basement) → `android-livekit/deps-maven.gradle.kts`; 607 of 1,634 missing classes resolved by Maven, 1,027 remain (70 vendor groups) in `MAVEN_REPORT.md`.
- `android-livekit/app/build.gradle.kts` applies: deps-apk (87 pinned AndroidX) + deps-maven (22 libs) + prune-globs excludes; res/assets from apktool; LiveKit voice layer.

## Web review layer (part 20)
- `app/gallery.html` + `app/js/gallery.js`: searchable grid of all 795 decompiled layouts; renders lazily through the existing `js/xmlscreen.js` (`loadLayout` → `renderLayout` → `relayout`). Links go to `layout.html?name=…`.
- `app/layout.html`: 1:1 device view (360×740) of any layout by name.
- Gotcha: these standalone pages MUST `<link rel="stylesheet" href="css/app.css">`; without it the renderer emits unstyled nodes and every layout looks blank. That was the "blank screens" bug.
- Most `activity_*` are `FragmentContainerView` shells → blank in the gallery is correct, the content lives in `fragment_*`.
- `android-native/HANDOFF_FROM_WEB.md`: 20 verified screens mapped to their original `res/layout/<name>.xml` + asset/string counts (generated from `app/data/layouts/*.json`).
- `analysis/01_محتويات_المستودع.md` documents what the upstream repo actually shipped: a decompilation *package* (290 app classes, 2,821 resources, 295 screen dumps, bytecode summaries) — not source, and only ~1.2% of the classes we now have from the full `kiyo.apk` decompile (23,785 Java / 358 MB smali / 799 layouts).

## Interactive runner (part 21)
- `tools/nav_graph.py` → `app/data/nav.json`: id→screen edges. The decompiled Java is obfuscated and uses ViewBinding, so `new Intent(` appears **0 times** and `findViewById` once — static nav extraction is impossible. Edges are inferred by token overlap (Jaccard ≥ 0.34) between element ids and layout names, plus a curated map for the main flows. Result: 885 edges over 377 of 637 screens.
- `app/run.html`: phone frame + status bar + HUD (رجوع / الشاشات / إعادة). Renders any layout, click on `[data-id]` navigates, unknown ids show a toast naming the id (this is the bug list to fix). Tab ids (`mainHomeTab`…) map to the 4 main fragments. Picker searches all 637 screens by name or owning class.
- Missing edges are expected, not a renderer fault: report them by id and add them to `CURATED`/a per-id map.

## Complete app build (part 22) — `app/app.html`
- One state-driven SPA (`app2.js`, `app.css`), Arabic RTL, Kiyo palette (gold #FED700 on #0B0910).
- 11 screens: splash, login, home (متابَعون/هوت), discover, messages, me, room, wallet, rank, mall, settings, profile.
- Data comes from `GET /api/bootstrap` (added to `server/server.js`): rooms, users, gifts, conversations, wallet, countries.
- Deep links for QA: `?screen=home|room&id=5001|profile&uid=10002`.
- Verified by headless Chromium (`chromium --headless --window-size=800,900 --screenshot`) — **note: `--window-size` is ignored in this build**, so the page lays out at ~780px and a 430px-wide screenshot crops the middle. Always screenshot at 800x900 and look at the centered 430px phone.
- Bug fixed: `<input>` inherited a viewport-height box and painted its own background over the screen. Inputs need explicit `height` + `background:transparent`.
- Flags use `/api/flag/<CC>.svg` images (emoji flags render as boxes).

## Screen fidelity (part 23) — first two screens are 1:1 with source
- Splash = `res/drawable/bg_splash_anniversary.xml`: `#F9F8F4` fill, `splash_anniversary` 250dp wide at top 193dp (centered), `splash_logo` (intrinsic 214x115dp) at top 621dp. No logo card, no brand text — those were invented and removed.
- Login = `res/layout/activity_login_main.xml`: full-screen `login_welcome.mp4` (now at `app/assets/media/`), `tv_contact_us` top-end 60dp/15dp radius 16dp black50, `launch_login_logo_title` 197x68dp at 158dp, Google pill (`bg_gg_login_bt` #fff radius 28dp, 56dp tall, max 290dp, icon 28dp at 14dp), Facebook pill (`#1A77F2`), `ll_or` (80dp lines, 20dp gaps), `ic_login_phone` 48dp aligned end, agreement 10sp at bottom 48dp.
- Method that works: dump the XML element tree (tag/id/text/src/bg + width/height/margins), convert dp→`cqw` (1dp = 0.2778cqw on a 360dp screen) with `container-type:size`, and copy the referenced drawables/webp into `app/assets/res/`.
- Headless chromium cannot decode H.264, so `login_welcome.mp4` renders black in screenshots but plays in real browsers.

## Localization + compliance (part 24)
- The APK ships 10 languages + 2 Chinese variants; `LanguageActivity.J2()` fixes the order:
  en, ar, vi, in, es, pt, th, tr, fa, cn, tw (codes from `h6.b.*`).
- `tools/extract_i18n.py` dumps every `<string>` per locale into `app/i18n/<code>.json`
  (2870 keys each, fallback to `values/`), served statically.
- Runtime: `setLang(code)` loads the dict, sets `<html dir>` (rtl for ar/fa) and `lang`;
  `t('key')` reads it. Boot honours `?lang=xx` and `localStorage['kiyo.lang']`.
- Language screen mirrors `item_language_list.xml` (60dp rows, 15dp margins, bold 15sp #2D3A47,
  #ECEEEF divider, `icon_language_choice` tick).
- Compliance: both login links open `CommonWebViewActivity` with
  `BaseUrl.getUserAgreementUrl()` = `https://res.kiyolive.com/front/agreement/index.html`.
  Implemented as `/api/web?url=…` (allowlist res/api.kiyolive.com, injects `<base>`) inside
  an iframe screen — no invented policy text.

## Viewport regression (part 25)
- `#phone` must never use `aspect-ratio`: with `max-width:430px` it forces a 955px tall frame that
  overflows phones whose viewport (after browser chrome) is ~700-800px, clipping the login buttons.
- Use `top:0;left:0;right:0;height:100dvh` + `margin:0 auto`. `dvh` tracks the collapsing URL bar.
- Bottom-anchored blocks need `padding-bottom:calc(<x> + env(safe-area-inset-bottom,0px))`.

## Contact dialog + agreement titles (part 26)
- `LoginActivity.t2()` builds the "Contact us" dialog from `tip_tips` +
  `contact_us_tip` + `contact_us_content_ar` + `contact_us_content_en`, with the numbers
  taken from `ClientConfigure.customServiceAr/En` (server `client/configure`).
  Those numbers are NOT in the APK; the endpoint answers empty without app auth, so they
  live in `server/client-configure.json` and are served through `/api/bootstrap`.
- Both agreement links call `CommonWebViewActivity.start(ctx, getUserAgreementUrl())`, i.e.
  the same page; only the header title differs (terms vs privacy).

## i18n wiring (part 27)
- Labels must be evaluated at render time: `TABS` became `TABS()` because module-level
  `t()` runs before `await setLang()`.
- 25 screen labels now use resource keys (main_home, find_title_discoveries, message, main_me,
  room_my_follow, country_hot, find_title_discoveries_type_all, room_party, ayp_live, music,
  game, friend, menu_level, my_gift_list, menu_my_wallet, wealth_rank, charm_rank,
  wallet_balance_title, dress_up_mall, menu_setting, menu_language, setting_logout,
  dialog_msg_notice, edit_user_info, buy/already_owned/buy_success).
- Settings screen rebuilt from `activity_settings.xml`: menu_language, account_tip section,
  reset_password, setting_clears, setting_about_us + version_tv (1.2.8.2), user_greement,
  setting_logout. The invented toggles (sounds/vibration/private) were dropped.

## Phone login screen (part 28)
- Source: `res/layout/activity_verify_login.xml` + `VerificationLoginAuthActivity`.
- Geometry: toolbar 44dp (AppToolBar f.a(context,44), title 18dp centered #252525, back 12dp
  margin / 3dp padding); phone box 60dp tall, radius 30dp, #F9F9F9, margin 33dp, 110dp below
  toolbar; flag 27x18dp at 11dp; code text pad 7/12dp #333333; divider 1x10dp #CECECE;
  input 14sp hint #A8A8A8; verify box 18dp below, send 76x32dp radius 16dp #FFEFD3/#A16C2F;
  contact us 11dp #333333 end-aligned 10dp below; next button 48dp, margins 57dp,
  bottom 175dp, max 260dp, radius 25dp, gradient #FFC876->#D1A070 at 100% (enabled) / 30% (disabled).
- `b2()`: next enabled only when phone and code are both non-empty.
- `zc.c` countdown writes "<n>s" then restores the original button label (60s).
- Server: `POST /api/acc/sms/send`, `POST /api/acc/phone/auth/login` (UriProvider paths).

## Auth flow screens (part 29)
- `activity_pwd_login.xml` → `pwdLogin`: phone pill (110dp) + password pill (18dp below, radius 30,
  padding 20) + links row (`sms_login` start, `forget_password` | `contact_us` end, 11dp) + next button.
- `activity_forget_psw.xml` → `forget`: phone, code+send, new password, confirm password, `confirm` button.
- `activity_binder_phone_number.xml` → `bindPhone`: phone, code+send, 45dp button 80dp below.
- `activity_complete_info.xml` → `completeInfo`: nick field 57dp/radius 29 at 47dp margins, real
  `ic_register_*` icons, confirm 48dp radius 24 at 88dp below.
- `activity_layout_select_country.xml` → `selectCountry`: 56dp search row (32dp pill + `search`),
  country rows (flag 27x18 + name + dial code).
- CountryInfo mapping: `countryCode` = dial code, `countryIcon`/`flagUrl` = `/api/flag/<ISO>.svg`,
  `countryNameStr` = Arabic name; `nameEn` for the English UI.
- `server/server.js` draws real flags per ISO in `FLAGS` (fallback = colour bands).
- Endpoints used: `/api/acc/phone/login`, `/api/acc/phone/auth/login`, `/api/acc/sms/send`,
  `/api/acc/phone/reset/pwd`, `/api/user/bind/phone`.

## المراجعة الكاملة (part 30)
- `app/review.html`: فهرس كل الشاشات مع مصدرها وحالتها (مطابق للمصدر / يحتاج تدقيق / تقديري).
- شريط التبويبات أُعيد بناؤه من `layout_widget_tab.xml` + `layout_widget_tab_item.xml`:
  خلفية بيضاء (ThemeView بلا صورة)، أيقونات `icon_main_{home,info,message,person}_{normal,select}.webp`
  من الـ APK، عنوان 10dp، وأسماء من strings: `main_home` / `main_find` / `main_msg` / `main_me`.
- التبويبات الأربعة الحقيقية: صفحة رئيسية، اكتشاف، رسالة، انا.

## الرئيسية من المصدر (part 31)
- `fragment_home_live_pager.xml`: خلفية رأس 375:173، شريط مؤشر (start 16 / end 13)،
  `user_scan_iv` 26dp (end 10)، `iv_start_live` 26dp (end 19)، pager تحت المؤشر.
- `fragment_home_popular_pager.xml`: بانر 347:106 (هوامش 16، أعلى 8، زوايا 6)،
  بطاقتا رانك 172:60 (ثراء start 16، جاذبية start 7 / end 4، أعلى 12)، فراغ 12، ثم القائمة.
- `layout_widget_home_item.xml`: بطاقة 159:180 بهامش 6، زوايا 7، تدرّج 80dp أعلى/أسفل،
  شارة مستوى 32dp (start 12، أعلى 10)، PK 28dp (start 10)، الاسم 16dp + علم 26x16 (أسفل 34)،
  العنوان 14dp (أسفل 11، نهاية عند العدّاد)، العدّاد 12dp (end 12، أسفل 11، زوايا 12).
- تبويبات الرأس من `LivePagerFragment.I5`: `attention` (متابع)، `hot_room` (هوت)، اسم الدولة.

## تبويبات المصدر (part 32)
- `fragment_me_main.xml`: خلفية 375:409، فراغ 387:103، أفاتار 100dp، اسم 20dp، ID 14dp،
  إحصاءات 20/12dp، بطاقة محفظة 353:96 (هامش 12، أعلى 31، أيقونة 34%، زر radius 32)،
  شبكتان 4 أعمدة (`item_mine_one.xml`: أيقونة 40dp + نص 12dp).
- قوائم «أنا» من `MinePresenter` 293-325: الدعوة/غرفة/وكالة/متجر/VIP/درجة/اشارة/راتب المضيف،
  ثم تاريخ/القائمة السوداء/تعليقات/الاعدادات.
- `fragment_find_infomation.xml` (اكتشاف): عنوان 20dp #383950، بانر 343:131،
  عنوان قسم «النشاط» 20dp + «أكثر>>» 14dp، بانر 343:106، شارة 12dp بتدرّج #FF8F31→#FFE416.
- `fragment_nim_recent_contacts.xml` (رسائل): عنوان «مركز رسالة» 20dp، أيقونتا `ic_yjqc`/`ic_sz` 25dp،
  القائمة أسفل العنوان بـ12dp.
- لا تُضف أقساماً غير موجودة في الـ XML (حُذف قسم «الهدايا» المخترع).

## الإعدادات (part 33)
- `activity_settings.xml`: صفوف 60dp بحشو 16dp ونص 16dp #333333،
  الإصدار 12sp #CECECE بجانب «حولنا»، تسجيل الخروج 50dp.
- الترتيب من الـ XML: اللغة، حساب، إعادة تعيين كلمة السر، مسح الذاكرة، حولنا،
  اتفاق المستعمل، تشخيص الشبكة، تسجيل الخروج.
- أُضيف `whitebar()` = AppToolBar أبيض (عنوان 18dp #252525).

### الغرفة والبحث عنها
- `room` — `activity_room.xml` + `multi_normal_micro_item.xml` (خلية مربّعة 1:1، أفاتار 57dp، إطار 76dp،
  الاسم 10dp، شارة مضيف/ضيف) + `layout_room_audio_bottom_view.xml` (ثمانية أزرار 38dp وزر هدية 46dp
  وشارة رسائل 16dp/10dp) + `list_item_gift.xml` (صورة 1:1، اسم 10dp، ذهب 11dp).
- `searchRoom` — `activity_search_room.xml`: حقل 48dp بحواف 24dp، عنوان التاريخ 15dp #999999،
  وسوم، وقائمة نتائج 56dp.
- `roomSetting` — `activity_room_setting.xml`: صفوف 60dp، مفاتيح 44×26، فواصل half dp،
  نص التلميح 12dp #999999.
- أغلفة الغرف في بيانات الخادم تدرّجات CSS لا صور، لذا تُستخدم في `style="background:…"` مباشرة.

## خط أنابيب الشاشات المولّدة من XML (`tools/`)
- `render_layout.py` يحوّل `res/layout/*.xml` إلى HTML: يقرأ dimens/strings/colors/drawables،
  ويحلّ ConstraintLayout وRelativeLayout إلى إحداثيات مطلقة (محورين منفصلين: رأسي ثم أفقي،
  مرور متكرر حتى تُحلّ المراجع)، ثم يعكس x لأن الواجهة RTL.
- قواعد أساسية: `match_parent` ⇒ `align-self:stretch` (لا `width:100%` مع هوامش)،
  `0dp` مع قيدين ⇒ تمدّد بين الحافتين، `0dp` من `@dimen/dp_0` يُعامل كصفر.
- قوالب الـdrawable تُفكّ: `<nine-patch>`/`<bitmap>`/`<layer-list>` بعنصر واحد ⇒ الملف الداخلي،
  والـ9-patch يُقصّ إطاره بـPIL إلى `app/assets/res/*.png`.
- الصور بلا أبعاد صريحة تُقاس من الملف (px/3 لـxxhdpi) وإلا تختفي.
- النصوص المولّدة من الخادم تُملأ من `SAMPLE` حسب الـid (nick/time/count/…)،
  وتُحذف نصوص العناصر النائبة التي تبدأ بـ`[` أو تحتوي محارف أيقونات (U+E000–U+F8FF).
- الشاشات `dialog_*` تُعرض داخل خلفية معتمة بعرض 300px، والارتفاع يُعاد حسابه من أقصى قاع عنصر.
- `gen_screens.py` يكتب `app/gen.js`؛ `app2.js` يدمجه في `SCREENS` ويقبل الكائنات الثابتة
  (`typeof view === 'function' ? view(...) : view`).

## موارد الخادم (CDN)
- مضيف الموارد الحقيقي هو `https://res.kiyolive.com/` (من `UriConfig.JAVA_WEB_CDN_URL`)،
  و`https://kiyo.res.wooyavip.com/` مضيف موقع الشركة التعريفي فقط (nginx + html)،
  و`kiyo.game.wooyavip.com` خادم WebSocket يرد 426، و`api.kiyolive.com` هو الـAPI.
- `android/apktool/assets/local_resource.json` يسرد 81 مورداً يجلبه التطبيق وقت التشغيل
  (56 صورة + 25 رسم SVGA). `tools/fetch_remote_resources.py` ينزّلها إلى
  `app/assets/remote/{img,svga}/` ويكتب `index.json` بالبصمات.
- `app/resources.html` يعرضها (معاينة الصور + تشغيل SVGA عبر `js/svga.js`)،
  و`#svga=<resourceId>` يشغّل مورداً محدداً.

## النسخة الاحتياطية من الخوادم (mirror/)
- `tools/mirror_cdn.py`: يسحب كل رابط `res.kiyolive.com` مذكور في الكود + يزحف موقع
  `kiyo.res.wooyavip.com` ولعبة `hule.games.kiyolive.com` (depth 2) ⇒ `mirror/index.json`.
- `tools/mirror_game.py`: يفكّ بناء Cocos 2.4 (settings → bundleVers → config) وينزّل
  `assets/<b>/import/<pack[:2]>/<pack>.<hash>.json` و`assets/<b>/native/<uu>/<uuid>.<hash>.<ext>`.
  الـuuid المضغوط 22 حرفاً يُفكّ إلى 36 (خوارزمية base64→hex في السكربت).
- `app/game/` نسخة قابلة للتشغيل من الخادم المحلي على `/game/index.html` (تعمل بلا إنترنت
  حتى شاشة اللوبي؛ ما بعدها يحتاج ويب سوكت).

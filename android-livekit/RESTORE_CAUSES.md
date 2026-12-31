# أسباب الحذف المتسلسل — قائمة إصلاح

حُذفت **5,530** ملفاً متسلسلاً لأنها تعتمد على كود محذوف،
بسبب **3,975** صنفاً. الإصلاح لا يعني إعادة كتابة كل شيء:
معالجة الأسباب الكبيرة تُعيد مئات الملفات دفعة واحدة.

| # | السبب (صنف) | ملفات متأثرة | اقتراح |
|---:|---|---:|---|
| 1 | `com.yalantis.ucrop.view.CropImageView` | 543 | استبدل UCrop بمقصّ صور بسيط (أو احذف شاشة القص) |
| 2 | `com.juxiao.androidx.widget.DrawableTextView` | 302 | أصناف مساعدة: انسخها يدوياً (DrawableTextView/LogUtil) — صغيرة |
| 3 | `com.alibaba.fastjson2.JSONReader` | 252 | أضف المكتبة أو عطّل الاستخدام |
| 4 | `com.google.protobuf.ByteString` | 220 | أضف المكتبة أو عطّل الاستخدام |
| 5 | `com.google.firebase.sessions.settings.RemoteSettings` | 215 | أضف المكتبة أو عطّل الاستخدام |
| 6 | `com.juxiao.library_utils.log.LogUtil` | 212 | أصناف مساعدة: انسخها يدوياً (DrawableTextView/LogUtil) — صغيرة |
| 7 | `com.chad.library.adapter.base.BaseQuickAdapter` | 209 | أضف المكتبة أو عطّل الاستخدام |
| 8 | `com.tongdaxing.xchat_framework.coremanager.CoreManager` | 200 | صنف من التطبيق نفسه — يُستعاد بتحويل مرجعه |
| 9 | `com.google.protobuf.ExtensionRegistryLite` | 190 | أضف المكتبة أو عطّل الاستخدام |
| 10 | `com.google.android.exoplayer2.util.Util` | 181 | أضف المكتبة أو عطّل الاستخدام |
| 11 | `com.alibaba.fastjson2.JSONB` | 178 | أضف المكتبة أو عطّل الاستخدام |
| 12 | `com.alibaba.fastjson2.JSONWriter` | 178 | أضف المكتبة أو عطّل الاستخدام |
| 13 | `com.tongdaxing.xchat_core.manager.room.AvRoomDataManager` | 158 | صنف من التطبيق نفسه — يُستعاد بتحويل مرجعه |
| 14 | `com.google.android.gms.common.api.Api` | 157 | أضف المكتبة أو عطّل الاستخدام |
| 15 | `com.alibaba.fastjson2.reader.ObjectReader` | 140 | أضف المكتبة أو عطّل الاستخدام |
| 16 | `com.alibaba.fastjson2.reader.FieldReader` | 137 | أضف المكتبة أو عطّل الاستخدام |
| 17 | `com.google.protobuf.CodedInputStream` | 130 | أضف المكتبة أو عطّل الاستخدام |
| 18 | `com.google.android.gms.common.api.GoogleApiClient` | 130 | أضف المكتبة أو عطّل الاستخدام |
| 19 | `com.alibaba.fastjson2.schema.JSONSchema` | 128 | أضف المكتبة أو عطّل الاستخدام |
| 20 | `com.google.protobuf.GeneratedMessageLite` | 128 | أضف المكتبة أو عطّل الاستخدام |
| 21 | `com.google.protobuf.InvalidProtocolBufferException` | 127 | أضف المكتبة أو عطّل الاستخدام |
| 22 | `com.google.protobuf.MessageLiteOrBuilder` | 123 | أضف المكتبة أو عطّل الاستخدام |
| 23 | `com.alibaba.fastjson2.writer.ObjectWriter` | 120 | أضف المكتبة أو عطّل الاستخدام |
| 24 | `com.opensource.svgaplayer.SVGAImageView` | 119 | أضف المكتبة أو عطّل الاستخدام |
| 25 | `com.chad.library.adapter.base.BaseViewHolder` | 118 | أضف المكتبة أو عطّل الاستخدام |
| 26 | `com.alibaba.fastjson2.util.TypeUtils` | 117 | أضف المكتبة أو عطّل الاستخدام |
| 27 | `com.netease.nimlib.amazonaws.util.StringUtils` | 116 | أضف المكتبة أو عطّل الاستخدام |
| 28 | `com.tongdaxing.xchat_framework.util.util.TimeUtils` | 114 | صنف من التطبيق نفسه — يُستعاد بتحويل مرجعه |
| 29 | `com.google.protobuf.Parser` | 114 | أضف المكتبة أو عطّل الاستخدام |
| 30 | `com.tongdaxing.erban.libcommon.net.rxnet.callback.HttpRequestCallBack` | 106 | صنف من التطبيق نفسه — يُستعاد بتحويل مرجعه |
| 31 | `com.alibaba.fastjson2.writer.FieldWriter` | 106 | أضف المكتبة أو عطّل الاستخدام |
| 32 | `com.tongdaxing.xchat_framework.coremanager.IAppInfoCore` | 105 | صنف من التطبيق نفسه — يُستعاد بتحويل مرجعه |
| 33 | `com.netease.nimlib.amazonaws.services.s3.internal.Constants` | 102 | أضف المكتبة أو عطّل الاستخدام |
| 34 | `com.google.android.exoplayer2.util.ParsableByteArray` | 101 | أضف المكتبة أو عطّل الاستخدام |
| 35 | `com.tongdaxing.xchat_core.bean.room.RoomInfo` | 97 | صنف من التطبيق نفسه — يُستعاد بتحويل مرجعه |
| 36 | `com.tongdaxing.xchat_core.manager.log.RoomEvent` | 92 | صنف من التطبيق نفسه — يُستعاد بتحويل مرجعه |
| 37 | `com.google.protobuf.Internal` | 92 | أضف المكتبة أو عطّل الاستخدام |
| 38 | `com.google.protobuf.AbstractMessageLite` | 92 | أضف المكتبة أو عطّل الاستخدام |
| 39 | `com.google.android.exoplayer2.Format` | 89 | أضف المكتبة أو عطّل الاستخدام |
| 40 | `com.kiyo.mobile.base.activity.BaseMvpActivity` | 88 | أضف المكتبة أو عطّل الاستخدام |

## أمثلة على الملفات المتأثرة

- `com.yalantis.ucrop.view.CropImageView` → `com/kiyo/mobile/room/avroom/widget/coinRain/CoinRainBannerView.java`, `androidx/constraintlayout/widget/a.java`, `com/google/android/material/progressindicator/LinearIndeterminateContiguousAnimatorDelegate.java`, `q2/n.java`, `com/kiyo/mobile/ui/me/wallet/dialog/MonthFirstChargeSuccessDialog.java`
- `com.juxiao.androidx.widget.DrawableTextView` → `com/tongdaxing/erban/databinding/LayoutWidgetMultiAudioMicroBinding.java`, `com/kiyo/mobile/room/avroom/fragment/audio/AudioRoomDetailFragment.java`, `com/tongdaxing/erban/databinding/ItemRvFriendBlackListBinding.java`, `com/tongdaxing/erban/databinding/FragmentRankContributeGameListGroupItemRecordHeaderBinding.java`, `com/tongdaxing/erban/databinding/DialogLayoutSendFeeRoomGiftBinding.java`
- `com.alibaba.fastjson2.JSONReader` → `com/alibaba/fastjson2/reader/FieldReaderInt16Param.java`, `com/alibaba/fastjson2/support/spring/data/mongodb/GeoJsonPointReader.java`, `com/alibaba/fastjson2/reader/FieldReaderInt8Method.java`, `com/alibaba/fastjson2/reader/ObjectReaderImplBitSet.java`, `com/alibaba/fastjson2/reader/FieldReaderInt16ValueFunc.java`
- `com.google.protobuf.ByteString` → `com/google/protobuf/UnknownFieldSetLite.java`, `com/google/protobuf/AbstractParser.java`, `com/google/protobuf/CodedInputStreamReader.java`, `com/google/type/DateTime.java`, `com/google/api/Property.java`
- `com.google.firebase.sessions.settings.RemoteSettings` → `com/appsflyer/CreateOneLinkHttpTask.java`, `com/google/android/exoplayer2/extractor/ts/TsPayloadReader.java`, `com/netease/nimlib/amazonaws/services/kms/model/transform/DescribeCustomKeyStoresRequestMarshaller.java`, `com/netease/nimlib/amazonaws/services/cognitoidentity/model/transform/UntagResourceRequestMarshaller.java`, `com/netease/nimlib/amazonaws/util/RuntimeHttpUtils.java`
- `com.juxiao.library_utils.log.LogUtil` → `com/juxiao/library_utils/glide/Jpeg2WebpOssHttpGlideUrlLoader.java`, `com/kiyo/mobile/room/avroom/widget/micro/VideoMultiMicroView.java`, `com/kiyo/mobile/room/avroom/fragment/audio/AudioRoomDetailFragment.java`, `com/jph/takephoto/app/TakePhotoMvpFragment.java`, `com/tongdaxing/xchat_core/mvi/viewmodels/UserRelationViewModel.java`
- `com.chad.library.adapter.base.BaseQuickAdapter` → `kotlinx/coroutines/flow/FlowKt__DelayKt$sample$2$values$1.java`, `com/chad/library/adapter/base/MultipleItemRvAdapter.java`, `com/tongdaxing/xchat_core/wrapper/GenericQuickAdapter.java`, `com/kiyo/mobile/room/avroom/adapter/multi/MultiRoomInviteAdapter.java`, `com/kiyo/mobile/ui/me/user/fragment/UserInfoMedalListFragment.java`
- `com.tongdaxing.xchat_framework.coremanager.CoreManager` → `com/kiyo/mobile/room/avroom/widget/micro/VideoMultiMicroView.java`, `com/kiyo/mobile/room/avroom/fragment/audio/AudioRoomDetailFragment.java`, `com/kiyo/mobile/presenter/gift/SendGiftPresenter.java`, `com/kiyo/mobile/ui/ThemePreViewActivity.java`, `com/kiyo/mobile/ui/me/shopping/activity/DressUpMallActivity.java`

# كتالوج نقاط النهاية (API) — مستخرج من الكود المفكوك

عدد النقاط: **351** — المصدر: `android/java/sources` (jadx 1.5.7) و`apktool`.

| إجمالي | GET أو POST | WebSocket | CDN |
|---|---|---|---|
| 351 | 351 | 0 | 0 |

## room (66)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-199 | POST | `/room/attention/attentions` | `roomAttention` | tongdaxing/xchat_core/UriProvider:1110 |
| EP-200 | POST | `/room/attention/checkAttentions` | `checkAttention` | tongdaxing/xchat_core/UriProvider:114 |
| EP-201 | POST | `/room/attention/delAttentions` | `deleteAttention` | tongdaxing/xchat_core/UriProvider:174 |
| EP-202 | GET | `/room/attention/v3/getRoomAttentionByUid` | `getRoomAttentionById` | tongdaxing/xchat_core/UriProvider:630 |
| EP-203 | GET | `/room/beauty/sticker/list` | `getRoomBeautyStickerList` | tongdaxing/xchat_core/UriProvider:638 |
| EP-204 | GET|POST | `/room/bg/custom` | `uploadCustom` | tongdaxing/xchat_core/UriProvider:1238 |
| EP-205 | GET | `/room/bg/custom/information` | `getCustomInfo` | tongdaxing/xchat_core/UriProvider:374 |
| EP-206 | GET | `/room/bg/list` | `getRoomBackList` | tongdaxing/xchat_core/UriProvider:634 |
| EP-207 | GET|POST | `/room/black/report` | `checkLiveWarnState` | tongdaxing/xchat_core/UriProvider:122 |
| EP-208 | GET|POST | `/room/connectMic/agree` | `agreeMicroApply` | tongdaxing/xchat_core/UriProvider:22 |
| EP-209 | GET|POST | `/room/connectMic/apply` | `applyLianMicro` | tongdaxing/xchat_core/UriProvider:26 |
| EP-210 | GET|POST | `/room/connectMic/cancel` | `cancelLianMicroApply` | tongdaxing/xchat_core/UriProvider:66 |
| EP-211 | GET | `/room/connectMic/getMyMicStatus` | `getLianMicroStatus` | tongdaxing/xchat_core/UriProvider:506 |
| EP-212 | GET|POST | `/room/connectMic/hangOut` | `postHangOutConnectMic` | tongdaxing/xchat_core/UriProvider:1010 |
| EP-213 | GET | `/room/connectMic/list` | `getMicApplyList` | tongdaxing/xchat_core/UriProvider:534 |
| EP-214 | GET|POST | `/room/connectMic/reject` | `rejectMicroApply` | tongdaxing/xchat_core/UriProvider:1078 |
| EP-215 | GET|POST | `/room/endLive` | `getLiveRoomFinish` | tongdaxing/xchat_core/UriProvider:510 |
| EP-216 | GET|POST | `/room/enter/fail/report` | `getEnterRoomFailReport` | tongdaxing/xchat_core/UriProvider:378 |
| EP-217 | GET|POST | `/room/front/check` | `roomFrontCheck` | tongdaxing/xchat_core/UriProvider:1114 |
| EP-218 | GET|POST | `/room/get` | `getRoomInfo` | tongdaxing/xchat_core/UriProvider:646 |
| EP-219 | GET | `/room/getClosedInfo` | `getClosedInfo` | tongdaxing/xchat_core/UriProvider:350 |
| EP-220 | POST | `/room/kickIllegal` | `upLoadExceptionUser` | tongdaxing/xchat_core/UriProvider:1214 |
| EP-221 | GET|POST | `/room/lucky/bag/create` | `createRoomLuckyBag` | tongdaxing/xchat_core/UriProvider:166 |
| EP-222 | GET | `/room/lucky/bag/detail` | `getRoomLuckyDetailList` | tongdaxing/xchat_core/UriProvider:650 |
| EP-223 | GET | `/room/lucky/bag/get` | `initRoomLuckyBag` | tongdaxing/xchat_core/UriProvider:854 |
| EP-224 | GET|POST | `/room/lucky/bag/grab` | `grabRoomLuckyBag` | tongdaxing/xchat_core/UriProvider:826 |
| EP-225 | GET|POST | `/room/mic/change/background/status` | `multiVideoSwitchForegroundState` | tongdaxing/xchat_core/UriProvider:954 |
| EP-226 | GET|POST | `/room/mic/change/media` | `changedMicroMedia` | tongdaxing/xchat_core/UriProvider:110 |
| EP-227 | GET|POST | `/room/mic/in/room` | `javaInRoom` | tongdaxing/xchat_core/UriProvider:894 |
| EP-228 | GET|POST | `/room/mic/lockmic` | `operateMicroPhone` | tongdaxing/xchat_core/UriProvider:986 |
| EP-229 | GET|POST | `/room/mic/lockpos` | `getlockMicroPhone` | tongdaxing/xchat_core/UriProvider:778 |
| EP-230 | GET | `/room/movie/delete` | `delRoomMovie` | tongdaxing/xchat_core/UriProvider:170 |
| EP-231 | GET | `/room/movie/get/player/info` | `getRoomMoviePlayerInfo` | tongdaxing/xchat_core/UriProvider:686 |
| EP-232 | GET | `/room/movie/list` | `getRoomMovieList` | tongdaxing/xchat_core/UriProvider:682 |
| EP-233 | GET|POST | `/room/movie/process` | `processRoomMovie` | tongdaxing/xchat_core/UriProvider:1030 |
| EP-234 | GET|POST | `/room/movie/seek/to` | `seekRoomMovie` | tongdaxing/xchat_core/UriProvider:1150 |
| EP-235 | GET|POST | `/room/movie/upload` | `uploadRoomMovie` | tongdaxing/xchat_core/UriProvider:1250 |
| EP-236 | GET|POST | `/room/movie/violation` | `violationRoomMovie` | tongdaxing/xchat_core/UriProvider:1278 |
| EP-237 | GET|POST | `/room/pk/cancel` | `roomPkMatchCancel` | tongdaxing/xchat_core/UriProvider:1126 |
| EP-238 | GET|POST | `/room/pk/finish` | `roomPkInitiativeStop` | tongdaxing/xchat_core/UriProvider:1122 |
| EP-239 | GET|POST | `/room/pk/invite` | `pkInvite` | tongdaxing/xchat_core/UriProvider:994 |
| EP-240 | GET | `/room/pk/invite/agency/list` | `getInviteAgencyList` | tongdaxing/xchat_core/UriProvider:482 |
| EP-241 | GET|POST | `/room/pk/invite/agree` | `pkInviteAgree` | tongdaxing/xchat_core/UriProvider:998 |
| EP-242 | GET | `/room/pk/invite/follow/list` | `getInviteFollowList` | tongdaxing/xchat_core/UriProvider:486 |
| EP-243 | GET | `/room/pk/invite/recommend/list` | `getPkRecommendList` | tongdaxing/xchat_core/UriProvider:562 |
| EP-244 | GET|POST | `/room/pk/invite/reject` | `pkReject` | tongdaxing/xchat_core/UriProvider:1002 |
| EP-245 | GET | `/room/pk/invite/search` | `getSearchList` | tongdaxing/xchat_core/UriProvider:690 |
| EP-246 | GET|POST | `/room/pk/ready` | `roomPkMatchReady` | tongdaxing/xchat_core/UriProvider:1130 |
| EP-247 | GET | `/room/pk/senders/rank` | `pkContributeList` | tongdaxing/xchat_core/UriProvider:990 |
| EP-248 | GET|POST | `/room/pk/start` | `roomPkMatchStart` | tongdaxing/xchat_core/UriProvider:1134 |
| EP-249 | GET|POST | `/room/pk/voice/cancel` | `audioPKCancelMatching` | tongdaxing/xchat_core/UriProvider:30 |
| EP-250 | GET | `/room/pk/voice/friend` | `getAudioPkFriendsList` | tongdaxing/xchat_core/UriProvider:290 |
| EP-251 | GET | `/room/pk/voice/handle` | `audioPkAnswerInviteMatch` | tongdaxing/xchat_core/UriProvider:38 |
| EP-252 | GET|POST | `/room/pk/voice/invite` | `audioPkInviteMatch` | tongdaxing/xchat_core/UriProvider:46 |
| EP-253 | GET|POST | `/room/pk/voice/matching` | `audioPKStartMatching` | tongdaxing/xchat_core/UriProvider:34 |
| EP-254 | GET|POST | `/room/pk/voice/pickMatching` | `audioPkPickMatching` | tongdaxing/xchat_core/UriProvider:50 |
| EP-255 | GET|POST | `/room/pk/voice/push/room` | `audioPkInitRoomPkData` | tongdaxing/xchat_core/UriProvider:42 |
| EP-256 | GET|POST | `/room/pk/voice/rank` | `getAudioPKRankData` | tongdaxing/xchat_core/UriProvider:286 |
| EP-257 | GET | `/room/queryIllegal` | `getRoomIllegal` | tongdaxing/xchat_core/UriProvider:642 |
| EP-258 | GET|POST | `/room/rocket/draw` | `dutyRocketBlast` | tongdaxing/xchat_core/UriProvider:194 |
| EP-259 | GET|POST | `/room/rocket/reEnter` | `roomRocketReEnter` | tongdaxing/xchat_core/UriProvider:1138 |
| EP-260 | GET|POST | `/room/setRoomConnectMic` | `setRoomConnectMic` | tongdaxing/xchat_core/UriProvider:1174 |
| EP-261 | GET|POST | `/room/update` | `updateRoomInfo` | tongdaxing/xchat_core/UriProvider:1226 |
| EP-262 | GET|POST | `/room/updateByAdmin` | `updateByAdimin` | tongdaxing/xchat_core/UriProvider:1218 |
| EP-263 | GET | `/room/userRole` | `getUserRoomRole` | tongdaxing/xchat_core/UriProvider:746 |
| EP-264 | GET | `/room/video/channel/list` | `getVideoChannel` | tongdaxing/xchat_core/UriProvider:750 |

## user (42)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-300 | GET | `/user/bind/status` | `getUserBindAccountStatus` | tongdaxing/xchat_core/UriProvider:722 |
| EP-301 | POST | `/user/blacklist/add` | `addUserBlackList` | tongdaxing/xchat_core/UriProvider:18 |
| EP-302 | GET | `/user/blacklist/checkBothSides` | `getCheckBlacklist` | tongdaxing/xchat_core/UriProvider:342 |
| EP-303 | POST | `/user/blacklist/del` | `removeUserBlacklist` | tongdaxing/xchat_core/UriProvider:1082 |
| EP-304 | GET | `/user/blacklist/list` | `getUserBlacklist` | tongdaxing/xchat_core/UriProvider:726 |
| EP-305 | GET|POST | `/user/checkPwd` | `checkPwd` | tongdaxing/xchat_core/UriProvider:130 |
| EP-306 | GET | `/user/checkUserFansAndBlack` | `getCheckUserFansAndBlack` | tongdaxing/xchat_core/UriProvider:346 |
| EP-307 | GET | `/user/checkUserInRoom` | `checkUserInRoom` | tongdaxing/xchat_core/UriProvider:142 |
| EP-308 | GET|POST | `/user/checkUserOperation` | `checkUserOperation` | tongdaxing/xchat_core/UriProvider:146 |
| EP-309 | GET|POST | `/user/confirm` | `doAuthVerifyCode` | tongdaxing/xchat_core/UriProvider:190 |
| EP-310 | GET | `/user/cp/cpGift` | `getCoupleGift` | tongdaxing/xchat_core/UriProvider:370 |
| EP-311 | GET|POST | `/user/cp/del` | `deleteCouple` | tongdaxing/xchat_core/UriProvider:178 |
| EP-312 | GET | `/user/cp/my` | `fetchMyCoupleList` | tongdaxing/xchat_core/UriProvider:222 |
| EP-313 | GET|POST | `/user/cp/top` | `topCouple` | tongdaxing/xchat_core/UriProvider:1210 |
| EP-314 | GET | `/user/get/newUserGiftCart` | `getNewUserWelfare` | tongdaxing/xchat_core/UriProvider:550 |
| EP-315 | GET | `/user/getQNToken` | `getQiNiuRequestToken` | tongdaxing/xchat_core/UriProvider:594 |
| EP-316 | GET | `/user/giftPurse/drawGiftList` | `getPoundEggRewords` | tongdaxing/xchat_core/UriProvider:590 |
| EP-317 | GET | `/user/giftPurse/getRank` | `getPoundEggRank` | tongdaxing/xchat_core/UriProvider:582 |
| EP-318 | GET | `/user/giftPurse/record` | `getPoundEggRewordRecord` | tongdaxing/xchat_core/UriProvider:586 |
| EP-319 | GET | `/user/giftPurse/ruleDescription` | `getPlantBeanRuleList` | tongdaxing/xchat_core/UriProvider:566 |
| EP-320 | GET | `/user/giftPurse/v1/getDrawConf` | `getPoundCfg` | tongdaxing/xchat_core/UriProvider:574 |
| EP-321 | GET|POST | `/user/giftPurse/v2/doFreeDraw` | `poundEggFree` | tongdaxing/xchat_core/UriProvider:1022 |
| EP-322 | GET|POST | `/user/giftPurse/v2/draw` | `poundEgg` | tongdaxing/xchat_core/UriProvider:1018 |
| EP-323 | GET|POST | `/user/giftPurse/v2/freeDrawTimes` | `getPoundEggFreeTimes` | tongdaxing/xchat_core/UriProvider:578 |
| EP-324 | GET | `/user/isBindPhone` | `isPhones` | tongdaxing/xchat_core/UriProvider:886 |
| EP-325 | GET | `/user/isReceiveBindPhoneReward` | `isReceiveBindPhoneReward` | tongdaxing/xchat_core/UriProvider:890 |
| EP-326 | GET | `/user/msg/restrict` | `userMsgRestrict` | tongdaxing/xchat_core/UriProvider:1254 |
| EP-327 | GET|POST | `/user/phone/auth/replace` | `binderPhoneByFirebaseAuth` | tongdaxing/xchat_core/UriProvider:54 |
| EP-328 | GET|POST | `/user/phone/auth/setPwd` | `userSetPwdByFirebaseAuth` | tongdaxing/xchat_core/UriProvider:1262 |
| EP-329 | GET|POST | `/user/replace` | `binderPhoneByNetEaseAuth` | tongdaxing/xchat_core/UriProvider:58 |
| EP-330 | GET|POST | `/user/report/save` | `reportUserUrl` | tongdaxing/xchat_core/UriProvider:1094 |
| EP-331 | GET|POST | `/user/setting/v1/get` | `getFocusMsgSwitch` | tongdaxing/xchat_core/UriProvider:402 |
| EP-332 | GET|POST | `/user/setting/v1/save` | `saveFocusMsgSwitch` | tongdaxing/xchat_core/UriProvider:1146 |
| EP-333 | POST | `/user/smsState/upload` | `userSmsStateUpload` | tongdaxing/xchat_core/UriProvider:1270 |
| EP-334 | GET|POST | `/user/third/bind` | `thirdBind` | tongdaxing/xchat_core/UriProvider:1202 |
| EP-335 | GET|POST | `/user/turingShield` | `` | tongdaxing/xchat_core/api/ServerApi:18 |
| EP-336 | POST | `/user/update` | `updateUserInfo` | tongdaxing/xchat_core/UriProvider:1234 |
| EP-337 | POST | `/user/update/current/language` | `updateCurrentLanguage` | tongdaxing/xchat_core/UriProvider:1222 |
| EP-338 | GET | `/user/v2/checkPwd` | `checkPwdV2` | tongdaxing/xchat_core/UriProvider:134 |
| EP-339 | GET|POST | `/user/v2/setPwd` | `userSetPwdByNetEaseAuth` | tongdaxing/xchat_core/UriProvider:1266 |
| EP-340 | GET | `/user/v3/get` | `getUserInfo` | tongdaxing/xchat_core/UriProvider:734 |
| EP-341 | GET | `/user/v7/get` | `getUserInfoWithVisit` | tongdaxing/xchat_core/UriProvider:738 |

## front (16)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-018 | GET|POST | `/front/AnchorAuthentication/gonghuiSecondary.html?secondary=true` | `getJoinAgencyUrl` | tongdaxing/xchat_core/constant/BaseUrl:104 |
| EP-019 | GET|POST | `/front/AnchorAuthentication/index.html` | `getAnchorAuthenticationUrl` | tongdaxing/xchat_core/constant/BaseUrl:36 |
| EP-020 | GET|POST | `/front/agreement/index.html` | `getUserAgreementUrl` | tongdaxing/xchat_core/constant/BaseUrl:152 |
| EP-021 | GET|POST | `/front/invite/index.html` | `getInvitationContentUrl` | tongdaxing/xchat_core/constant/BaseUrl:96 |
| EP-022 | GET|POST | `/front/invite/rule.html?lang=` | `getInvitationRuleUrl` | tongdaxing/xchat_core/constant/BaseUrl:100 |
| EP-023 | GET|POST | `/front/level/index.html` | `getMyLevelUrl` | tongdaxing/xchat_core/constant/BaseUrl:124 |
| EP-024 | GET|POST | `/front/luckChair/index.html` | `getGameSeatUrl` | tongdaxing/xchat_core/constant/BaseUrl:80 |
| EP-025 | GET|POST | `/front/luckFruit/index.html` | `getGameLuckFruitUrl` | tongdaxing/xchat_core/constant/BaseUrl:64 |
| EP-026 | GET|POST | `/front/luckWheel/index.html` | `getGameLuckWheelUrl` | tongdaxing/xchat_core/constant/BaseUrl:68 |
| EP-027 | GET|POST | `/front/luckdrawRank/index.html` | `getGameTurntableRankUrl` | tongdaxing/xchat_core/constant/BaseUrl:84 |
| EP-028 | GET|POST | `/front/luckdrawRank/ruleIndex.html` | `getGameTurntableRuleUrl` | tongdaxing/xchat_core/constant/BaseUrl:88 |
| EP-029 | GET|POST | `/front/medalRule/index.html` | `getBadgeRuleUrl` | tongdaxing/xchat_core/constant/BaseUrl:52 |
| EP-030 | GET|POST | `/front/real_name/index.html` | `getRealName` | tongdaxing/xchat_core/constant/BaseUrl:132 |
| EP-031 | GET|POST | `/front/roulette/index.html` | `getGameRouletteUrl` | tongdaxing/xchat_core/constant/BaseUrl:72 |
| EP-032 | GET|POST | `/front/slyder/index.html` | `getGameCrazyDrawUrl` | tongdaxing/xchat_core/constant/BaseUrl:60 |
| EP-033 | GET|POST | `/front/taskCenter/index.html` | `getMissionCenterUrl` | tongdaxing/xchat_core/constant/BaseUrl:120 |

## roomMode (12)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-269 | GET | `/roomMode/cpInfo` | `getRoomModeCpInfo` | tongdaxing/xchat_core/UriProvider:670 |
| EP-270 | GET | `/roomMode/info` | `getRoomModelInfo` | tongdaxing/xchat_core/UriProvider:678 |
| EP-271 | GET | `/roomMode/light/control` | `selectRoomModelLightMode` | tongdaxing/xchat_core/UriProvider:1158 |
| EP-272 | GET | `/roomMode/musicList` | `getRoomModeMusicList` | tongdaxing/xchat_core/UriProvider:674 |
| EP-273 | POST | `/roomMode/playMusic` | `setRoomModePlayMusic` | tongdaxing/xchat_core/UriProvider:1178 |
| EP-274 | GET | `/roomMode/purchase` | `purchaseRoomModel` | tongdaxing/xchat_core/UriProvider:1034 |
| EP-275 | GET | `/roomMode/select` | `selectRoomModel` | tongdaxing/xchat_core/UriProvider:1154 |
| EP-276 | GET|POST | `/roomMode/startPairing` | `startPairing` | tongdaxing/xchat_core/UriProvider:1186 |
| EP-277 | GET | `/roomMode/startPairingTime` | `getPairingTime` | tongdaxing/xchat_core/UriProvider:558 |
| EP-278 | GET | `/roomMode/stopPairing` | `stopPairing` | tongdaxing/xchat_core/UriProvider:1194 |
| EP-279 | GET | `/roomMode/unlockGift` | `getBirthdayUnlockGift` | tongdaxing/xchat_core/UriProvider:326 |
| EP-280 | GET | `/roomMode/upBirthdayMic` | `getBirthdayProgress` | tongdaxing/xchat_core/UriProvider:322 |

## im (11)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-137 | GET|POST | `/im/java/barrage/send` | `getBarrageSend` | tongdaxing/xchat_core/UriProvider:306 |
| EP-138 | POST | `/im/java/fetchChatRoomMuteList` | `fetchChatRoomMuteList` | tongdaxing/xchat_core/UriProvider:218 |
| EP-139 | GET|POST | `/im/java/fetchRoomBlackList` | `fetchRoomBlackList` | tongdaxing/xchat_core/UriProvider:226 |
| EP-140 | GET|POST | `/im/java/fetchRoomManagers` | `fetchRoomManagers` | tongdaxing/xchat_core/UriProvider:230 |
| EP-141 | GET|POST | `/im/java/fetchRoomMembers` | `fetchRoomMembers` | tongdaxing/xchat_core/UriProvider:234 |
| EP-142 | GET|POST | `/im/java/fetchRoomMembersWithVip` | `fetchRoomMembersWithVip` | tongdaxing/xchat_core/UriProvider:238 |
| EP-143 | POST | `/im/java/markChatRoomBlackList` | `addRoomBlackList` | tongdaxing/xchat_core/UriProvider:10 |
| EP-144 | POST | `/im/java/markChatRoomManager` | `markChatRoomManager` | tongdaxing/xchat_core/UriProvider:910 |
| EP-145 | POST | `/im/java/markChatRoomMute` | `markChatRoomMute` | tongdaxing/xchat_core/UriProvider:914 |
| EP-146 | GET|POST | `/im/java/retractMessage` | `retractMessage` | tongdaxing/xchat_core/UriProvider:1102 |
| EP-147 | GET|POST | `/im/notify/user` | `inviteUpMicroNotifyUser` | tongdaxing/xchat_core/UriProvider:878 |

## client (10)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-067 | GET | `/client/configure` | `getConfigUrl` | tongdaxing/xchat_core/UriProvider:354 |
| EP-068 | GET | `/client/configureAfterLogin` | `getConfigureAfterLoginUrl` | tongdaxing/xchat_core/UriProvider:358 |
| EP-069 | GET | `/client/country` | `getCountryList` | tongdaxing/xchat_core/UriProvider:362 |
| EP-070 | GET|POST | `/client/get/loginindexconf` | `getLoginindexconf` | tongdaxing/xchat_core/UriProvider:518 |
| EP-071 | GET|POST | `/client/images/check` | `checkImages` | tongdaxing/xchat_core/UriProvider:118 |
| EP-072 | GET | `/client/init` | `getInit` | tongdaxing/xchat_core/UriProvider:474 |
| EP-073 | GET|POST | `/client/log/query` | `clientLogQuery` | tongdaxing/xchat_core/UriProvider:154 |
| EP-074 | GET|POST | `/client/log/upload` | `uploadLogFile` | tongdaxing/xchat_core/UriProvider:1246 |
| EP-075 | GET | `/client/resource/all` | `getResourceAll` | tongdaxing/xchat_core/UriProvider:626 |
| EP-076 | GET|POST | `/client/security/saveInfo` | `reportSafetyCheckResult` | tongdaxing/xchat_core/UriProvider:1090 |

## acc (9)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-039 | POST | `/acc/auth/check/login` | `getAccPhoneLoginByFirebaseAuth` | tongdaxing/xchat_core/UriProvider:262 |
| EP-040 | GET|POST | `/acc/auth/pwd/reset` | `modifyPwdByFirebaseAuth` | tongdaxing/xchat_core/UriProvider:922 |
| EP-041 | POST | `/acc/logout` | `getAccLogoutUrl` | tongdaxing/xchat_core/UriProvider:254 |
| EP-042 | POST | `/acc/phone/auth/login` | `getAccPhoneLoginByDebugTestAuth` | tongdaxing/xchat_core/UriProvider:258 |
| EP-043 | POST | `/acc/phone/login` | `getAccPhoneLoginUrl` | tongdaxing/xchat_core/UriProvider:266 |
| EP-044 | GET|POST | `/acc/pwd/reset` | `modifyPwdByNetEaseAuth` | tongdaxing/xchat_core/UriProvider:926 |
| EP-045 | GET|POST | `/acc/sms` | `` | tongdaxing/xchat_core/api/ServerApi:5 |
| EP-046 | GET|POST | `/acc/sms/filter` | `filterSmsState` | tongdaxing/xchat_core/UriProvider:242 |
| EP-047 | POST | `/acc/third/login` | `thirdLogin` | tongdaxing/xchat_core/UriProvider:1206 |

## fans (9)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-081 | GET|POST | `/fans/attention/followers` | `` | tongdaxing/xchat_core/api/ServerApi:11 |
| EP-082 | GET|POST | `/fans/attention/friends` | `getFriendsList` | tongdaxing/xchat_core/UriProvider:418 |
| EP-083 | GET | `/fans/fansListWithVip` | `getFansListWithVip` | tongdaxing/xchat_core/UriProvider:386 |
| EP-084 | GET|POST | `/fans/fanslist` | `getFansList` | tongdaxing/xchat_core/UriProvider:382 |
| EP-085 | GET | `/fans/followListWithVip` | `getFollowListWithVip` | tongdaxing/xchat_core/UriProvider:406 |
| EP-086 | GET | `/fans/following` | `getAllFans` | tongdaxing/xchat_core/UriProvider:278 |
| EP-087 | GET | `/fans/friendListWithVip` | `getFriendListWithVip` | tongdaxing/xchat_core/UriProvider:414 |
| EP-088 | GET | `/fans/islike` | `isLike` | tongdaxing/xchat_core/UriProvider:882 |
| EP-089 | POST | `/fans/like` | `praise` | tongdaxing/xchat_core/UriProvider:1026 |

## build_v (8)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-010 | GET|POST | `/build_v/index.html#/bombNew` | `getLuckyPoundHalfRuleUrl` | tongdaxing/xchat_core/constant/BaseUrl:112 |
| EP-011 | GET|POST | `/build_v/index.html#/firstRechage` | `getFirstChargeUrl` | tongdaxing/xchat_core/constant/BaseUrl:56 |
| EP-012 | GET|POST | `/build_v/index.html#/gameSeason` | `getGameSeasonUrl` | tongdaxing/xchat_core/constant/BaseUrl:76 |
| EP-013 | GET|POST | `/build_v/index.html#/hallFame` | `getHallFameUrl` | tongdaxing/xchat_core/constant/BaseUrl:92 |
| EP-014 | GET|POST | `/build_v/index.html#/pkRules` | `getAudioPkRuleUrl` | tongdaxing/xchat_core/constant/BaseUrl:48 |
| EP-015 | GET|POST | `/build_v/index.html#/roomLv` | `getRoomLevelRewardUrl` | tongdaxing/xchat_core/constant/BaseUrl:140 |
| EP-016 | GET|POST | `/build_v/index.html#/starTask` | `getAnchorStarTaskUrl` | tongdaxing/xchat_core/constant/BaseUrl:44 |
| EP-017 | GET|POST | `/build_v/index.html#/themeRoomRule?ruleType=` | `getRoomModelRuleUrl` | tongdaxing/xchat_core/constant/BaseUrl:144 |

## multiple (8)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-177 | GET|POST | `/multiple/room/mic/agree` | `multiVideoAgreeUpMic` | tongdaxing/xchat_core/UriProvider:934 |
| EP-178 | GET|POST | `/multiple/room/mic/apply` | `multiVideoApplyUpMic` | tongdaxing/xchat_core/UriProvider:938 |
| EP-179 | GET | `/multiple/room/mic/apply/list` | `getMultiConnectMicroApplyList` | tongdaxing/xchat_core/UriProvider:542 |
| EP-180 | GET|POST | `/multiple/room/mic/cancel` | `multiVideoCancelUpMic` | tongdaxing/xchat_core/UriProvider:942 |
| EP-181 | GET | `/multiple/room/mic/getMyMicStatus` | `multiVideoGetMyMicStatus` | tongdaxing/xchat_core/UriProvider:946 |
| EP-182 | GET|POST | `/multiple/room/mic/reject` | `multiVideoRejectUpMic` | tongdaxing/xchat_core/UriProvider:950 |
| EP-183 | GET | `/multiple/room/mic/setCanConnectMic` | `roomMicSetCanConnectMic` | tongdaxing/xchat_core/UriProvider:1118 |
| EP-184 | GET | `/multiple/room/senders/rank` | `multiContributeList` | tongdaxing/xchat_core/UriProvider:930 |

## home (7)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-129 | GET | `/home/basicInfo` | `getHomeTopInfo` | tongdaxing/xchat_core/UriProvider:466 |
| EP-130 | GET | `/home/country/videoRoom` | `getCountryVideoRoom` | tongdaxing/xchat_core/UriProvider:366 |
| EP-131 | GET | `/home/get/continents` | `getVideoRoomContinents` | tongdaxing/xchat_core/UriProvider:754 |
| EP-132 | GET|POST | `/home/getRank` | `getRank` | tongdaxing/xchat_core/UriProvider:598 |
| EP-133 | GET | `/home/room/tag/list` | `getHomeRoomTagList` | tongdaxing/xchat_core/UriProvider:462 |
| EP-134 | GET | `/home/tagVideoRoom` | `getTagVideoRoom` | tongdaxing/xchat_core/UriProvider:710 |
| EP-135 | GET | `/home/v4/videoRoom` | `getHomeVideoRoom` | tongdaxing/xchat_core/UriProvider:470 |

## official (7)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-187 | GET|POST | `/official/app/block` | `officialBlockUser` | tongdaxing/xchat_core/UriProvider:970 |
| EP-188 | GET|POST | `/official/app/blockAnchor` | `officialBlockAnchor` | tongdaxing/xchat_core/UriProvider:958 |
| EP-189 | GET|POST | `/official/app/blockPublicChat` | `officialBlockPublicChat` | tongdaxing/xchat_core/UriProvider:962 |
| EP-190 | GET|POST | `/official/app/blockUpMic` | `officialBlockUpMic` | tongdaxing/xchat_core/UriProvider:966 |
| EP-191 | GET|POST | `/official/app/kickAnchor` | `officialKickAnchor` | tongdaxing/xchat_core/UriProvider:974 |
| EP-192 | GET|POST | `/official/app/resetInfo` | `officialResetInfo` | tongdaxing/xchat_core/UriProvider:978 |
| EP-193 | GET|POST | `/official/app/warn` | `officialWarn` | tongdaxing/xchat_core/UriProvider:982 |

## gift (6)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-103 | GET | `/gift/inHallOfFame` | `getGiftInHallOfFame` | tongdaxing/xchat_core/UriProvider:438 |
| EP-104 | GET | `/gift/listMystic` | `getPackageGiftList` | tongdaxing/xchat_core/UriProvider:554 |
| EP-105 | GET|POST | `/gift/listV3` | `getGiftList` | tongdaxing/xchat_core/UriProvider:442 |
| EP-106 | GET|POST | `/gift/sendV3` | `sendGiftV3` | tongdaxing/xchat_core/UriProvider:1162 |
| EP-107 | GET|POST | `/gift/sendV4` | `sendGiftV4` | tongdaxing/xchat_core/UriProvider:1166 |
| EP-108 | GET|POST | `/gift/sendWholeMicroV4` | `sendWholeGiftV4` | tongdaxing/xchat_core/UriProvider:1170 |

## stat (6)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-283 | GET | `/stat/user/ctrb/list` | `getRankingXCList` | tongdaxing/xchat_core/UriProvider:614 |
| EP-284 | GET | `/stat/user/getSupporter` | `getSupporterList` | tongdaxing/xchat_core/UriProvider:706 |
| EP-285 | GET | `/stat/user/rank` | `getRankingList` | tongdaxing/xchat_core/UriProvider:610 |
| EP-286 | GET | `/stat/user/voice/rank` | `getAudioRoomContributeList` | tongdaxing/xchat_core/UriProvider:294 |
| EP-287 | GET|POST | `/stat/watch/history/clean` | `clearWatchHistoryList` | tongdaxing/xchat_core/UriProvider:150 |
| EP-288 | GET | `/stat/watch/history/get` | `getWatchHistoryList` | tongdaxing/xchat_core/UriProvider:770 |

## turn (6)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-294 | GET|POST | `/turn/add` | `joinTurntable` | tongdaxing/xchat_core/UriProvider:902 |
| EP-295 | GET | `/turn/details` | `getTurntableInfo` | tongdaxing/xchat_core/UriProvider:714 |
| EP-296 | GET|POST | `/turn/establish` | `addTurntable` | tongdaxing/xchat_core/UriProvider:14 |
| EP-297 | GET | `/turn/initial/information` | `getTurntableInit` | tongdaxing/xchat_core/UriProvider:718 |
| EP-298 | GET|POST | `/turn/start` | `startTurntable` | tongdaxing/xchat_core/UriProvider:1190 |
| EP-299 | GET|POST | `/turn/stop` | `closeTurntable` | tongdaxing/xchat_core/UriProvider:158 |

## build (5)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-001 | GET|POST | `/build/index.html#/bomb` | `getLuckyPoundRuleUrl` | tongdaxing/xchat_core/constant/BaseUrl:116 |
| EP-002 | GET|POST | `/build/index.html#/luckyGames` | `getLotteryLuckyUrl` | tongdaxing/xchat_core/constant/BaseUrl:108 |
| EP-003 | GET|POST | `/build/index.html#/rankRewardNew` | `getRankListRuleUrl` | tongdaxing/xchat_core/constant/BaseUrl:128 |
| EP-004 | GET|POST | `/build/index.html#/upgradeReward` | `getUserUpgradeRewardUrl` | tongdaxing/xchat_core/constant/BaseUrl:156 |
| EP-005 | GET|POST | `/build/index.html#/vip` | `getVipPrivilegeUrl` | tongdaxing/xchat_core/constant/BaseUrl:160 |

## giftCar (5)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-111 | GET|POST | `/giftCar/give` | `giftCarGive` | tongdaxing/xchat_core/UriProvider:786 |
| EP-112 | GET|POST | `/giftCar/list` | `carList` | tongdaxing/xchat_core/UriProvider:70 |
| EP-113 | GET | `/giftCar/listAll` | `getGiftCarListAll` | tongdaxing/xchat_core/UriProvider:434 |
| EP-114 | GET|POST | `/giftCar/purse` | `purseCar` | tongdaxing/xchat_core/UriProvider:1042 |
| EP-115 | GET|POST | `/giftCar/use` | `changeCarState` | tongdaxing/xchat_core/UriProvider:78 |

## headwear (5)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-124 | GET|POST | `/headwear/give` | `giftHeadWearGive` | tongdaxing/xchat_core/UriProvider:798 |
| EP-125 | GET|POST | `/headwear/list` | `headWearList` | tongdaxing/xchat_core/UriProvider:830 |
| EP-126 | GET | `/headwear/listAll` | `getHeadwearListAll` | tongdaxing/xchat_core/UriProvider:458 |
| EP-127 | GET|POST | `/headwear/purse` | `purseHeadWear` | tongdaxing/xchat_core/UriProvider:1054 |
| EP-128 | GET|POST | `/headwear/use` | `changeHeadWearState` | tongdaxing/xchat_core/UriProvider:90 |

## medal (5)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-166 | GET | `/medal/details` | `getMedalDetail` | tongdaxing/xchat_core/UriProvider:526 |
| EP-167 | GET | `/medal/have/list` | `getHaveMedalList` | tongdaxing/xchat_core/UriProvider:454 |
| EP-168 | GET | `/medal/list` | `getMedalList` | tongdaxing/xchat_core/UriProvider:530 |
| EP-169 | GET | `/medal/list/wear` | `getWearMedals` | tongdaxing/xchat_core/UriProvider:774 |
| EP-170 | GET|POST | `/medal/wear` | `requestMedalWear` | tongdaxing/xchat_core/UriProvider:1098 |

## HomeDecoration (4)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-035 | GET|POST | `/HomeDecoration/give` | `giftHomeDecorationGive` | tongdaxing/xchat_core/UriProvider:802 |
| EP-036 | GET|POST | `/HomeDecoration/list` | `homeDecorationList` | tongdaxing/xchat_core/UriProvider:838 |
| EP-037 | GET|POST | `/HomeDecoration/purse` | `purseHomeDecoration` | tongdaxing/xchat_core/UriProvider:1058 |
| EP-038 | GET|POST | `/HomeDecoration/use` | `changeHomeDecorationState` | tongdaxing/xchat_core/UriProvider:94 |

## banner (4)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-054 | GET | `/banner/getActivityBanner` | `getActivityBanner` | tongdaxing/xchat_core/UriProvider:270 |
| EP-055 | GET | `/banner/getActivityBannerMerge` | `getActivityBannerMerge` | tongdaxing/xchat_core/UriProvider:274 |
| EP-056 | GET | `/banner/getChargeBanner` | `getChargeBanner` | tongdaxing/xchat_core/UriProvider:334 |
| EP-057 | GET | `/banner/getPopUpBanner` | `getPopUpBanner` | tongdaxing/xchat_core/UriProvider:570 |

## bubble (4)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-062 | GET|POST | `/bubble/give` | `giftBubbleGive` | tongdaxing/xchat_core/UriProvider:782 |
| EP-063 | GET|POST | `/bubble/list` | `bubbleList` | tongdaxing/xchat_core/UriProvider:62 |
| EP-064 | GET|POST | `/bubble/purse` | `purseBubble` | tongdaxing/xchat_core/UriProvider:1038 |
| EP-065 | GET|POST | `/bubble/use` | `changeBubbleState` | tongdaxing/xchat_core/UriProvider:74 |

## build2 (4)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-006 | GET|POST | `/build2/index.html#/anchorRecord` | `getAnchorRecordUrl` | tongdaxing/xchat_core/constant/BaseUrl:40 |
| EP-007 | GET|POST | `/build2/index.html#/unionIndex` | `getAgencyCenterUrl` | tongdaxing/xchat_core/constant/BaseUrl:28 |
| EP-008 | GET|POST | `/build2/index.html#/unionList` | `getAgencyListUrl` | tongdaxing/xchat_core/constant/BaseUrl:32 |
| EP-009 | GET|POST | `/build2/index.html#/videoRoomCertification` | `getRealNameUrl` | tongdaxing/xchat_core/constant/BaseUrl:136 |

## entryEffect (4)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-077 | GET|POST | `/entryEffect/give` | `giftEntryEffectGive` | tongdaxing/xchat_core/UriProvider:790 |
| EP-078 | GET|POST | `/entryEffect/list` | `entryEffectList` | tongdaxing/xchat_core/UriProvider:198 |
| EP-079 | GET|POST | `/entryEffect/purse` | `purseEntryEffect` | tongdaxing/xchat_core/UriProvider:1046 |
| EP-080 | GET|POST | `/entryEffect/use` | `changeEntryEffectState` | tongdaxing/xchat_core/UriProvider:82 |

## fee (4)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-090 | GET|POST | `/fee/room/change/status` | `feeRoomChangeStatus` | tongdaxing/xchat_core/UriProvider:202 |
| EP-091 | GET | `/fee/room/enter/record` | `feeRoomEnterRecord` | tongdaxing/xchat_core/UriProvider:206 |
| EP-092 | GET | `/fee/room/gifts` | `feeRoomGifts` | tongdaxing/xchat_core/UriProvider:210 |
| EP-093 | GET | `/fee/room/have/record` | `feeRoomHaveRecord` | tongdaxing/xchat_core/UriProvider:214 |

## floatScreen (4)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-098 | GET|POST | `/floatScreen/give` | `giftFloatScreenGive` | tongdaxing/xchat_core/UriProvider:794 |
| EP-099 | GET|POST | `/floatScreen/list` | `floatScreenList` | tongdaxing/xchat_core/UriProvider:246 |
| EP-100 | GET|POST | `/floatScreen/purse` | `purseFloatScreen` | tongdaxing/xchat_core/UriProvider:1050 |
| EP-101 | GET|POST | `/floatScreen/use` | `changeFloatScreenState` | tongdaxing/xchat_core/UriProvider:86 |

## infoCard (4)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-149 | GET|POST | `/infoCard/give` | `giftInfoCardGive` | tongdaxing/xchat_core/UriProvider:806 |
| EP-150 | GET|POST | `/infoCard/list` | `infoCardList` | tongdaxing/xchat_core/UriProvider:842 |
| EP-151 | GET|POST | `/infoCard/purse` | `purseInfoCard` | tongdaxing/xchat_core/UriProvider:1062 |
| EP-152 | GET|POST | `/infoCard/use` | `changeInfoCardState` | tongdaxing/xchat_core/UriProvider:98 |

## invitation (4)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-153 | GET | `/invitation/bonus/list` | `getBonusLists` | tongdaxing/xchat_core/UriProvider:330 |
| EP-154 | GET|POST | `/invitation/check/code` | `invitationCodeCheck` | tongdaxing/xchat_core/UriProvider:874 |
| EP-155 | GET | `/invitation/invitation/list` | `getInvitationLists` | tongdaxing/xchat_core/UriProvider:478 |
| EP-156 | GET | `/invitation/my/list` | `getRechargeShareInfo` | tongdaxing/xchat_core/UriProvider:618 |

## laborUnion (4)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-157 | GET | `/laborUnion/center/anchor/info` | `getLaborCenterAnchorInfo` | tongdaxing/xchat_core/UriProvider:490 |
| EP-158 | GET | `/laborUnion/center/get` | `getLaborUnionCount` | tongdaxing/xchat_core/UriProvider:498 |
| EP-159 | GET | `/laborUnion/center/info` | `getLaborCenterInfo` | tongdaxing/xchat_core/UriProvider:494 |
| EP-160 | GET|POST | `/laborUnion/center/join` | `joinAgency` | tongdaxing/xchat_core/UriProvider:898 |

## micWave (4)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-171 | GET|POST | `/micWave/give` | `giftMicWaveGive` | tongdaxing/xchat_core/UriProvider:810 |
| EP-172 | GET|POST | `/micWave/list` | `micWaveList` | tongdaxing/xchat_core/UriProvider:918 |
| EP-173 | GET|POST | `/micWave/purse` | `purseMicWave` | tongdaxing/xchat_core/UriProvider:1066 |
| EP-174 | GET|POST | `/micWave/use` | `changeMicWaveState` | tongdaxing/xchat_core/UriProvider:102 |

## photo (4)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-194 | POST | `/photo/delPhoto` | `deletePhoto` | tongdaxing/xchat_core/UriProvider:182 |
| EP-195 | POST | `/photo/replace` | `replacePhoto` | tongdaxing/xchat_core/UriProvider:1086 |
| EP-196 | POST | `/photo/update/sort` | `sortPhoto` | tongdaxing/xchat_core/UriProvider:1182 |
| EP-197 | POST | `/photo/upload` | `addPhoto` | tongdaxing/xchat_core/UriProvider:6 |

## roomMission (4)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-265 | GET | `/roomMission/missionView` | `getRoomMission` | tongdaxing/xchat_core/UriProvider:654 |
| EP-266 | GET | `/roomMission/rank` | `getRoomMissionRank` | tongdaxing/xchat_core/UriProvider:662 |
| EP-267 | GET | `/roomMission/reward` | `getRoomMissionReward` | tongdaxing/xchat_core/UriProvider:666 |
| EP-268 | GET | `/roomMission/roomInfo` | `getRoomMissionInfo` | tongdaxing/xchat_core/UriProvider:658 |

## theme (4)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-290 | GET|POST | `/theme/give` | `giftThemeGive` | tongdaxing/xchat_core/UriProvider:814 |
| EP-291 | GET|POST | `/theme/list` | `themeList` | tongdaxing/xchat_core/UriProvider:1198 |
| EP-292 | GET|POST | `/theme/purse` | `purseTheme` | tongdaxing/xchat_core/UriProvider:1070 |
| EP-293 | GET|POST | `/theme/use` | `changeThemeState` | tongdaxing/xchat_core/UriProvider:106 |

## billrecord (3)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-059 | GET|POST | `/billrecord/getV2` | `getBillsRecordV2` | tongdaxing/xchat_core/UriProvider:314 |
| EP-060 | GET | `/billrecord/menu` | `getBillRecordMenu` | tongdaxing/xchat_core/UriProvider:310 |
| EP-061 | GET | `/billrecord/record` | `getBillsRecords` | tongdaxing/xchat_core/UriProvider:318 |

## firstCharge (3)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-095 | GET | `/firstCharge/info` | `getFirstChargeInfo` | tongdaxing/xchat_core/UriProvider:390 |
| EP-096 | GET | `/firstCharge/monthly/gearStatus` | `getFirstChargeMonthlyStatus` | tongdaxing/xchat_core/UriProvider:394 |
| EP-097 | GET | `/firstCharge/status` | `getFirstChargeStatus` | tongdaxing/xchat_core/UriProvider:398 |

## google (3)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-120 | GET|POST | `/google/check/order` | `checkOrder` | tongdaxing/xchat_core/UriProvider:126 |
| EP-121 | GET|POST | `/google/generate/order` | `generateOrder` | tongdaxing/xchat_core/UriProvider:250 |
| EP-122 | GET|POST | `/google/order/status` | `googleOrderStatus` | tongdaxing/xchat_core/UriProvider:822 |

## visitor (3)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-349 | GET | `/visitor/deleteRecord` | `deleteVisitedRecord` | tongdaxing/xchat_core/UriProvider:186 |
| EP-350 | GET | `/visitor/myVisitor` | `getMyVisitorList` | tongdaxing/xchat_core/UriProvider:546 |
| EP-351 | GET | `/visitor/visited` | `getVisitedList` | tongdaxing/xchat_core/UriProvider:762 |

## allrank (2)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-050 | GET | `/allrank/geth5` | `getRankList` | tongdaxing/xchat_core/UriProvider:606 |
| EP-051 | GET | `/allrank/region/list` | `getRankAreaList` | tongdaxing/xchat_core/UriProvider:602 |

## giftBroadCast (2)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-109 | GET | `/giftBroadCast/list` | `getGiftBroadCastList` | tongdaxing/xchat_core/UriProvider:426 |
| EP-110 | GET | `/giftBroadCast/personalRecord` | `getGiftBroadCastPersonalRecord` | tongdaxing/xchat_core/UriProvider:430 |

## giftwall (2)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-116 | GET | `/giftwall/get` | `giftWall` | tongdaxing/xchat_core/UriProvider:818 |
| EP-117 | GET|POST | `/giftwall/hide` | `postGiftWallHide` | tongdaxing/xchat_core/UriProvider:1006 |

## goldRain (2)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-118 | GET | `/goldRain/hit` | `hitGoldRain` | tongdaxing/xchat_core/UriProvider:834 |
| EP-119 | GET | `/goldRain/info` | `getGoldRainInfo` | tongdaxing/xchat_core/UriProvider:446 |

## letter (2)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-161 | GET | `/letter/getLetter` | `getLetterList` | tongdaxing/xchat_core/UriProvider:502 |
| EP-162 | GET|POST | `/letter/receiveReward` | `receiveLetterReward` | tongdaxing/xchat_core/UriProvider:1074 |

## mcoin (2)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-164 | GET|POST | `/mcoin/v1/gainDailyMcoin` | `postSignInMission` | tongdaxing/xchat_core/UriProvider:1014 |
| EP-165 | GET | `/mcoin/v1/getCheckInMissions` | `getSignInMissions` | tongdaxing/xchat_core/UriProvider:702 |

## oauth (2)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-185 | GET | `/oauth/ticket` | `getAuthTicket` | tongdaxing/xchat_core/UriProvider:298 |
| EP-186 | POST | `/oauth/token` | `getLoginResourceUrl` | tongdaxing/xchat_core/UriProvider:514 |

## userroom (2)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-342 | GET|POST | `/userroom/get` | `getUserRoomInfo` | tongdaxing/xchat_core/UriProvider:742 |
| EP-343 | POST | `/userroom/out` | `userRoomOut` | tongdaxing/xchat_core/UriProvider:1258 |

## vip (2)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-347 | GET | `/vip/getVipGrade` | `getVipGrade` | tongdaxing/xchat_core/UriProvider:758 |
| EP-348 | POST | `/vip/purse` | `vipPurse` | tongdaxing/xchat_core/UriProvider:1282 |

## activity (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-048 | GET | `/activity/query` | `getRedBagDialogType` | tongdaxing/xchat_core/UriProvider:622 |

## agora (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-049 | GET | `/agora/refreshAgoraKey` | `roomAgoraToken` | tongdaxing/xchat_core/UriProvider:1106 |

## anchor (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-052 | GET | `/anchor/tag/list` | `getAnchorTagList` | tongdaxing/xchat_core/UriProvider:282 |

## banned (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-053 | GET | `/banned/checkBanned` | `getBannedType` | tongdaxing/xchat_core/UriProvider:302 |

## barrage (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-058 | GET | `/barrage/getFreeBarrage` | `getFreeBarrages` | tongdaxing/xchat_core/UriProvider:410 |

## chargeprod (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-066 | GET | `/chargeprod/list` | `getChargeList` | tongdaxing/xchat_core/UriProvider:338 |

## feedback (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-094 | GET|POST | `/feedback` | `commitFeedback` | tongdaxing/xchat_core/UriProvider:162 |

## gameSeason (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-102 | GET | `/gameSeason/info` | `getGameSeasonInfo` | tongdaxing/xchat_core/UriProvider:422 |

## googleTranslate (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-123 | GET | `/googleTranslate/translate` | `getGoogleTranslate` | tongdaxing/xchat_core/UriProvider:450 |

## huawei (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-136 | GET|POST | `/huawei/confirm` | `uploadHuaWeiOrderInfo` | tongdaxing/xchat_core/UriProvider:1242 |

## imroom (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-148 | POST | `/imroom/v1/kickMember` | `kickMember` | tongdaxing/xchat_core/UriProvider:906 |

## level (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-163 | GET | `/level/exeperience/get` | `getUserExperInfo` | tongdaxing/xchat_core/UriProvider:730 |

## mm (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-175 | GET|POST | `/mm/luckdraw/index.html` | `getLotteryActivityPage` | tongdaxing/xchat_core/UriProvider:522 |

## modularization (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-176 | GET | `/modularization/game/list` | `getModularizationGameConfig` | tongdaxing/xchat_core/UriProvider:538 |

## payermax (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-034 | GET|POST | `/payermax/index.html#/pay` | `getThirdRechargeUrl` | tongdaxing/xchat_core/constant/BaseUrl:148 |

## purse (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-198 | GET | `/purse/query` | `getWalletInfos` | tongdaxing/xchat_core/UriProvider:766 |

## search (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-281 | GET | `/search/roomV2` | `roomSearch` | tongdaxing/xchat_core/UriProvider:1142 |

## sensitiveWord (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-282 | GET | `/sensitiveWord/regex` | `getSensitiveWord` | tongdaxing/xchat_core/UriProvider:694 |

## statistics (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-289 | GET | `/statistics/sticker` | `updateStickerTime` | tongdaxing/xchat_core/UriProvider:1230 |

## usershare (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-344 | POST | `/usershare/save` | `getShareRedPacket` | tongdaxing/xchat_core/UriProvider:698 |

## version (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-345 | GET | `/version/checkUpdateV2` | `checkUpdate` | tongdaxing/xchat_core/UriProvider:138 |

## videoRoomAuth (1)

| ID | الطريقة | المسار | الدالة في الكود | المصدر |
|---|---|---|---|---|
| EP-346 | GET|POST | `/videoRoomAuth/getStatus` | `videoRoomAuthStatus` | tongdaxing/xchat_core/UriProvider:1274 |

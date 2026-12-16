# 铁程 0.18「逐光远行」

**杨子木** 开发的 Android 铁路地图与行程规划应用。出发前查车次、算换乘，路上对照运行图看列车在哪儿交会，到站后用站名拼一张明信片。

**[下载安卓版 · 35.9 MB](https://github.com/yangzixuan736-commits/tiecheng-rail-atlas/releases/download/v0.18/Tiecheng-0.18.apk)**　·　[下载源码](https://github.com/yangzixuan736-commits/tiecheng-rail-atlas/releases/download/v0.18/Tiecheng-0.18-source.zip)　·　[校验文件](https://github.com/yangzixuan736-commits/tiecheng-rail-atlas/releases/download/v0.18/SHA256SUMS.txt)　·　[历次更新](https://github.com/yangzixuan736-commits/tiecheng-rail-atlas/releases)

适用于 Android 8.0 及以上。铁程是个人开源项目，与铁路 12306 无隶属关系。查票和购票可跳转 [铁路 12306](https://www.12306.cn/)。

| 站到站查询 | 列车运行图 | 三维车库 | 北京南站分层示意 |
| :--: | :--: | :--: | :--: |
| ![北京南到上海虹桥的查询首页](docs/images/home.png) | ![京沪高铁双向计划运行图](docs/images/diagram.png) | ![CR400BF 与 CR400AF 并排展示](docs/images/garage.png) | ![北京南站教学模型](docs/images/hub.png) |

*上图取自开源版手机尺寸的浏览器演示。车次、日期和收藏记录用于展示功能。*

## 这次更新能做什么

- **换乘前算一算。** 例如 10:13 到站，10:45 开车，10:40 停检。前车晚点 10 分钟，再走 15 分钟到检票口，就只剩 2 分钟。打开「换乘余量」可以手动试算，保存两段行程后可看大字倒计时和分步指引。
- **把几天的旅行排在一起。** 首页切到「工作台」，按天调整顺序，检查冲突，记录备选车次、费用和报销。自动规划筛选本地时刻中当天抵达的直达动车，跨夜行程可以手动加入。
- **看列车怎么跑。** 在「铁路探索」选择京沪高铁等 26 条参考线路之一，选区间、看双向运行图，点车次核对停站。运行图按计划绘制。四座枢纽的分层模型用于认识站房空间，进站请按现场标识走。
- **认车，也给旅途留个纪念。** 在三维车库把 CR400AF 和 CR400BF 转到同一角度，比较头灯和车头。打开站名拼字，用一面坡、路口铺、平顶山、安庆拼出「一路平安」。
- **按自己的习惯用。** 可切换站到站、门到门和工作台，调整随行工具顺序。支持户外大字、单手菜单和三套新主题。站房照片支持分批缓存。

## 安装与升级

1. 安卓手机直接下载 [Tiecheng-0.18.apk](https://github.com/yangzixuan736-commits/tiecheng-rail-atlas/releases/download/v0.18/Tiecheng-0.18.apk)，无需下载源码或导入补充包。
2. 已装官方仓库的 0.17 开源版时，建议先从「我的」备份重要行程和收藏，再覆盖安装。两版包名均为 `cn.tiecheng.atlas`，签名证书一致。若提示签名冲突，请保留原应用并先检查安装来源，卸载会清除本机数据。
3. 可在「铁程更新」选择下载的 APK 做校验，或在电脑上比对 SHA-256。

```text
5fd039e74aabdddc93cdc96098ebd9f37c75922236b455395aaf2efb8da9904a  Tiecheng-0.18.apk
```

## 时刻与地图

开源版使用可公开分发的精简地图、站名索引、地铁、车型及票价资料。内置 [Chinese Railway GTFS 2026-12-15](tools/national10/README.md) 的 12,101 个车次、3,267 个站名和 111,683 条停站记录。每日覆盖不同，2026-12-28 起资料明显减少。可用「资料雷达」检查近期覆盖，在「时刻更新」获取新计划。

计划、查询记录和手动输入分开显示。没有记录不能据此判断停运。票价、余票、正晚点和检票安排请在铁路 12306 或车站核对。

## Kimi 与隐私

- 查内置时刻、看地图和管理本地行程无需 Kimi。使用 Kimi 时由你填写自己的 Moonshot 中国区 API 密钥，仅供当前会话使用，可随时清除。调用可能产生费用。
- 旅行规划先在本机筛选候选，确认后再交给 Kimi。图片识别会发送当前预览图，请先遮挡姓名、证件号、订单号、二维码和无关人脸。
- 天气查询会向 Open-Meteo 提交站点坐标。时刻更新、站房照片、查票和外部导航会按所用功能访问相应服务。定位、通知和录音等权限按需授权。
- 「我的」可为日记、附件和旅行计划等创建加密备份。请妥善保存口令，行程、摄影收藏和足迹另有备份入口。普通导出文件可能含明文行程，请谨慎分享。备份不含 Kimi 密钥。

## 从源码构建

安装 JDK 17、Gradle 8.9 和 Android SDK Platform 35，设置 `ANDROID_HOME`。在仓库根目录运行以下命令。

```sh
gradle :app:assembleDebug
```

调试包在 `app/build/outputs/apk/debug/app-debug.apk`。本地调试签名与发布签名不同。仓库不含发布私钥，构建不需要 AI 密钥。

使用 Node.js 18 及以上可运行以下离线测试。[时刻数据构建说明](tools/national10/README.md) 包含源文件、版本与校验值。

```sh
node tools/national10/test.cjs
node tools/test-fleet.cjs
```

## 许可与反馈

原创代码由杨子木以 [MIT](LICENSE) 许可发布。铁路地理数据来自 © OpenStreetMap contributors，适用 ODbL 1.0。底图来自 Natural Earth，时刻来自 Jeremy Gao 的 Chinese Railway GTFS，适用 CC BY 4.0。照片和其他素材见[来源、作者和许可](THIRD_PARTY_NOTICES.md)。

欢迎在 [Issues](https://github.com/yangzixuan736-commits/tiecheng-rail-atlas/issues) 反馈使用问题。请注明应用版本、安卓版本和复现步骤，截图请遮挡个人资料，切勿提交密钥。

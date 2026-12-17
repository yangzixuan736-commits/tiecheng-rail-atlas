# 铁程 0.18「逐光远行」

**杨子木** 开发的 Android 铁路地图与行程规划应用。出发前查车次、算换乘，路上对照运行图看列车在哪儿交会，到站后用站名拼一张明信片。

**[下载正式版 0.18 · 35.9 MB](https://github.com/yangzixuan736-commits/tiecheng-rail-atlas/releases/download/v0.18/Tiecheng-0.18.apk)**　·　[正式版源码](https://github.com/yangzixuan736-commits/tiecheng-rail-atlas/releases/download/v0.18/Tiecheng-0.18-source.zip)　·　[校验文件](https://github.com/yangzixuan736-commits/tiecheng-rail-atlas/releases/download/v0.18/SHA256SUMS.txt)　·　[历次更新](https://github.com/yangzixuan736-commits/tiecheng-rail-atlas/releases)

适用于 Android 8.0 及以上。铁程是个人开源项目，与铁路 12306 无隶属关系。查票和购票可跳转 [铁路 12306](https://www.12306.cn/)。

## B01 预发布 · 离线行程与本机联调

这次把查车、换乘和提醒接到同一次行程上。时刻覆盖不足时可以看到原因，跨夜换乘按日期计算。出发管家支持记录起售和候补的个人核对时间。新版加密备份可迁移提醒与候补关联，恢复前逐项确认，默认不开启通知。

| 适用场景 | 下载 | 说明 |
| --- | --- | --- |
| 体验新版行程功能 | [默认离线调试包](https://github.com/yangzixuan736-commits/tiecheng-rail-atlas/releases/download/v0.18-b01/Tiecheng-0.18-B01-offline-debug.apk) | 无需搭建后端，查内置时刻、地图和乘车卡均可离线使用 |
| 开发者验证 API | [本机联调调试包](https://github.com/yangzixuan736-commits/tiecheng-rail-atlas/releases/download/v0.18-b01/Tiecheng-0.18-B01-local-debug.apk) | 需自行启动本机服务，仅在「我的 → 云服务」手动检查状态 |
| 查看代码或校验下载 | [B01 源码 ZIP](https://github.com/yangzixuan736-commits/tiecheng-rail-atlas/archive/refs/tags/v0.18-b01.zip) · [SHA-256](https://github.com/yangzixuan736-commits/tiecheng-rail-atlas/releases/download/v0.18-b01/SHA256SUMS.txt) | [完整预发布说明](https://github.com/yangzixuan736-commits/tiecheng-rail-atlas/releases/tag/v0.18-b01) |

**安装前请注意**　两个包均为可调试的测试构建，仍使用 `cn.tiecheng.atlas` 和 0.18（19）。建议使用独立测试设备和测试数据。签名不同会阻止覆盖安装，卸载会清除本地行程，请先备份。后台提醒、锁屏送达和耗电仍待真机验证，具体购票和候补结果以铁路 12306 为准。

| 站到站查询 | 列车运行图 | 三维车库 | 北京南站分层示意 |
| :--: | :--: | :--: | :--: |
| ![北京南到上海虹桥的查询首页](docs/images/home.png) | ![京沪高铁双向计划运行图](docs/images/diagram.png) | ![CR400BF 与 CR400AF 并排展示](docs/images/garage.png) | ![北京南站教学模型](docs/images/hub.png) |

*上图取自开源版手机尺寸的浏览器演示。车次、日期和收藏记录用于展示功能。*

## 0.18 正式版功能

- **换乘前算一算。** 例如 10:13 到站，10:45 开车，10:40 停检。前车晚点 10 分钟，再走 15 分钟到检票口，就只剩 2 分钟。打开「换乘余量」可以手动试算，保存两段行程后可看大字倒计时和分步指引。
- **把几天的旅行排在一起。** 首页切到「工作台」，按天调整顺序，检查冲突，记录备选车次、费用和报销。自动规划筛选本地时刻中当天抵达的直达动车，跨夜行程可以手动加入。
- **看列车怎么跑。** 在「铁路探索」选择京沪高铁等 26 条参考线路之一，选区间、看双向运行图，点车次核对停站。运行图按计划绘制。四座枢纽的分层模型用于认识站房空间，进站请按现场标识走。
- **认车，也给旅途留个纪念。** 在三维车库把 CR400AF 和 CR400BF 转到同一角度，比较头灯和车头。打开站名拼字，用一面坡、路口铺、平顶山、安庆拼出「一路平安」。
- **按自己的习惯用。** 可切换站到站、门到门和工作台，调整随行工具顺序。支持户外大字、单手菜单和三套新主题。站房照片支持分批缓存。

## 正式版安装与升级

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

在仓库根目录依次执行下面的检查。当前工程只有 `:app` 模块，使用 Android Gradle Plugin 8.7.3，未附 Gradle Wrapper。调试构建无需 Kimi 密钥、生产账户或发布证书。

### 1. 离线回归

使用 Node.js 18 及以上版本，无需安装 npm 包、下载时刻或连接 Android 设备。每条命令应退出 0，失败时先检查原始数据和代码。

```sh
node tools/national10/test.cjs
node tools/test-fleet.cjs
node tools/test-damaged-data.cjs
```

前两项检查[固定时刻样本](tools/national10/README.md)和车型参数。第三项在临时目录用同一份时刻测试做对照。完整副本应通过，移除 G1 后应因车次总数少一条而失败。只有按预期检出差异，第三项才通过。原始数据和断言保持不变。

### 2. 构建调试包

准备 JDK 17、[Gradle 8.9](https://gradle.org/releases/)、Android SDK Platform 35、Build Tools 34.0.0 和 Platform-Tools。设置 `JAVA_HOME`、`ANDROID_HOME`，将 JDK 和 Gradle 的 `bin` 加入 `PATH`。如需补装 SDK 组件，可使用 Android Studio 的 SDK Manager 或 `sdkmanager "platforms;android-35" "build-tools;34.0.0" "platform-tools"`。

```sh
java -version
gradle --version
gradle --no-daemon :app:assembleDebug
```

首次构建需要从工程声明的仓库获取依赖。在同一工具链、SDK 和 Gradle 用户缓存下，可强制离线重跑。若提示缺少依赖，先完成一次联网构建。

```sh
gradle --offline --no-daemon --rerun-tasks :app:assembleDebug
```

### 3. 检查 APK 和断网首启

调试包位于 `app/build/outputs/apk/debug/app-debug.apk`。使用 Python 3.10 及以上和 SDK 中的 `aapt` 核对实际包名、版本、调试标记、入口 Activity、DEX 中的本地页面地址、页面依赖及随包资源，并输出文件大小与 SHA-256。Windows 下可用 `python` 代替 `python3`。

```sh
python3 tools/check-debug-apk.py
```

本机调试证书由 Android 构建工具管理。不同证书会改变 APK 摘要。**调试包与正式版同包名、签名不同，请使用空白模拟器或独立测试机，保留已安装的正式版及其行程。**

1. 用 `adb devices` 确认测试设备，开启飞行模式并关闭 Wi-Fi 和移动数据。在没有网络的情况下安装并首次启动调试包。
2. 检查首页的离线提示。用站到站查询选择北京南到上海虹桥，选择内置资料覆盖的可选上车日，关闭自动查价，检查本机结果。固定样本日期超出可选范围时，单独记录该限制。
3. 打开「查未来 14 天的区间覆盖」，按系统返回，应关闭弹窗并保留日期、站对和查询结果。记录系统与 WebView 版本，留意底部导航是否被系统栏遮挡。

[持续集成配置](.github/workflows/android-debug.yml)将离线数据和调试包检查分成两个独立任务。只有构建任务缓存 Gradle 依赖模块，缓存键包含工具链版本、SDK 元数据、工作流和构建配置。工作流不上传 APK。

## 可选的本地云服务联调

B01 提供 [本机服务与启动说明](backend/README.md) 和 [v1 接口契约](backend/openapi.json)。手机端从「我的 → 云服务」进入，默认关闭。即使没有账号、服务地址和网络，也可继续使用本地时刻、地图与行程。只有显式启用联调配置的调试包能检查本机服务状态。

服务目前只提供存活、就绪和能力查询。云端账号、行程同步、托管 AI、会员权益和订单均未开放。原有自带 Kimi 密钥的功能继续独立工作。本机调试可查看[连接未就绪](docs/images/b01/unready.png)和[检查成功](docs/images/b01/connected.png)两张模拟界面。

## 许可与反馈

原创代码由杨子木以 [MIT](LICENSE) 许可发布。铁路地理数据来自 © OpenStreetMap contributors，适用 ODbL 1.0。底图来自 Natural Earth，时刻来自 Jeremy Gao 的 Chinese Railway GTFS，适用 CC BY 4.0。照片和其他素材见[来源、作者和许可](THIRD_PARTY_NOTICES.md)。

欢迎在 [Issues](https://github.com/yangzixuan736-commits/tiecheng-rail-atlas/issues) 反馈使用问题。请注明应用版本、安卓版本和复现步骤，截图请遮挡个人资料，切勿提交密钥。

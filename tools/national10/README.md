# 铁程全国铁路时刻数据

## 数据与署名

[中国铁路时刻表 GTFS · gtfs-20261215-092506](https://github.com/wensimehrp/chinese-railway-gtfs/releases/tag/gtfs-20261214-231133) 由 wensimehrp（Jeremy Gao）发布，依据 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授权。上游运行资料由 [RailGo-Parser](https://github.com/RailGoApps/Railgo-Parser) 获取。站点坐标来自 [© OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，适用 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。本应用沿用原数据许可和署名，应用代码的许可不替代数据许可。上游作者未为本应用背书。

本次归档的 GTFS 版本日期为 2026-12-14，北京时间 2026-12-15 07:11 发布。取用 feed_info、calendar_dates、trips、stop_times、stops 五张表。时刻索引不含径路形状或翻译。0.11 另存一份匹配此版本的模拟轨迹。主要改动如下。

- 将 3,292 个车站标识按同名归入 3,267 个显示站名，建立停站索引。上游徐州东的 UUH/ 规范为 UUH。同名有多个电报码时优先展示出现次数最多的电报码。地图经纬度只用于示意，上游对缺失坐标可能采用插值。
- 根据 calendar_dates 标明的始发日运行，不把某天的计划沿用到任意日期。使用上车站的出发时刻计算实际乘车日。出行圈、会合和周末页列出同日上下车区段。0.11 的换乘规划、接站和沙盘另支持跨日。保留始发站的发车、终点站的到达时间。对于跨午夜停靠且到达时分被错误标成发车日的情况，仅在更正后与前站顺序一致且停站不足 180 分钟时更正到达日。
- 原样保留车次字头和内部代码。压缩为时刻表、运行日和车站索引。该归档共 12,194 个车次，111,422 条停站记录，含 4,390 个 G 字头。2026-12-16 收录始发车次 10,579 个，其中 G 字头 3,961 个，G/D/C 合计 8,419 个。
- 归档始发日从 2026-11-26 至 2027-02-27。2026-12-28 起明显不完整，当天只收录 1,336 个始发车次，G 字头 71 个，末尾三天每天仅两班。没有匹配记录不能据此判断停运。以后发布的资料可能补录或更正。上游不含票价、余票、临时调整或检票口。实际出行请以铁路 12306 和车站公告为准。

## 复现

使用 Python 3.10 及以上和 Node.js 18 及以上。在开源项目根目录运行以下命令，先从上述发布页下载 output_gtfs.zip 放在本机。仓库只需保存转换结果，无需提交下载的原始包。

~~~sh
python tools/national10/build.py output_gtfs.zip
python tools/national10/replaytracks11.py output_gtfs.zip
node tools/national10/test.cjs
~~~

默认检查 GitHub 对原包公布的 SHA-256 值 f6be0b45439e5cd483e19b87985c9bef0088ba20f00b9e00623e530b5134cfa5。构建脚本只生成 app/src/main/assets/gtfs10.js。转换逻辑和运行时查询共用 national10.js。该数据文件是本次所使用字段的完整可读数组，包含按站点 ID 提取的经纬度。

更新其他版本时，核实上游许可和下载文件校验值，然后传入 --tag、--updated（北京时间发布日期，YYYY-MM-DD）、--sha256（64 位十六进制）。测试里的统计值和样本属于上述固定版本，切换版本后需用对应版本复核样本。


模拟轨迹生成脚本校验原包摘要与 gtfs10.js 一致后，对站间形状简化并生成 replaytracks11.js。运行时仅在内置时刻与轨迹匹配时引用。更新后的计划可以显示为站间直线示意。

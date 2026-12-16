# 铁程全国铁路时刻数据

## 数据与署名

[中国铁路时刻表 GTFS · gtfs-20261215-092506](https://github.com/wensimehrp/chinese-railway-gtfs/releases/tag/gtfs-20261215-092506) 由 wensimehrp（Jeremy Gao）发布，依据 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授权。上游运行资料由 [RailGo-Parser](https://github.com/RailGoApps/Railgo-Parser) 获取。站点坐标来自 [© OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，适用 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。本应用沿用原数据许可和署名，应用代码的许可不替代数据许可。上游作者未为本应用背书。

本次归档使用 2026-12-15 版 GTFS，铁程在 2026-12-16 整理入库。读取 feed_info、calendar_dates、trips、stop_times、stops 五张表，另从原包提取并简化模拟轨迹。

- 将 3,292 个车站标识按同名归入 3,267 个显示站名。上游徐州东的电报码 UUH/ 规范为 UUH。同名有多个电报码时优先展示使用次数最多的电报码。部分坐标可能来自插值。
- 按 calendar_dates 记录的始发日筛选列车，按上车站的出发时间判断乘车日期。跨午夜时，只有到达日可从前站顺序和不足 180 分钟的停站时长推断时才作修正。
- 内置 12,101 个车次，共 111,683 条停站记录。按 2026-12-16 始发日统计有 10,243 个车次，其中 G 字头 3,829 个，G/D/C 合计 8,093 个。
- 始发日范围为 2026-11-30 至 2027-03-06。2026-12-28 起资料明显不完整，当天只收录 2,799 个始发车次。未收录不代表停运。票价、余票、临时调整、检票口请查铁路 12306 和车站公告。

## 复现

使用 Python 3.10 及以上和 Node.js 18 及以上。在开源项目根目录运行以下命令，先从上述发布页下载 output_gtfs.zip 放在本机。原始包留在本地，仓库只保存转换结果。

~~~sh
python tools/national10/build.py output_gtfs.zip
python tools/national10/replaytracks11.py output_gtfs.zip
node tools/national10/test.cjs
~~~

默认检查 GitHub 对原包公布的 SHA-256 值 2bf50b04a29749e5b8e28b30d9e3f086b925c5735490f1f5464705a25b003bb7。构建脚本只生成 app/src/main/assets/gtfs10.js。转换逻辑和运行时查询共用 national10.js。该数据文件是本次所使用字段的完整可读数组，包含按站点 ID 提取的经纬度。

更新其他版本时，核实上游许可和下载文件校验值，然后传入 --tag、--updated（铁程整理日期，YYYY-MM-DD）、--sha256（64 位十六进制）。测试里的统计值和样本属于上述固定版本，切换版本后需用对应版本复核样本。


模拟轨迹生成脚本校验原包摘要与 gtfs10.js 一致后，对站间形状简化并生成 replaytracks11.js。运行时仅在内置时刻与轨迹匹配时引用。更新后的计划可以显示为站间直线示意。

# 数据与素材许可

原创程序和界面由杨子木以 MIT 许可发布。以下数据与素材保留各自的归属和许可。

## 地图

铁路线路、地理坐标与车站来自 © OpenStreetMap contributors。通过 HDX 的 CHN、HKG、MAC、TWN 铁路快照分区、量化、抽稀并生成总览图。加工后的铁路数据库在本仓库中按 ODbL 1.0 提供，见 network.js、layers.js，以及 daybook.js、stationbook.js、services.js 中对应的 OSM 数据。京沪高铁走向使用 OSM relation 356778。

[OSM 版权](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) · [HDX](https://data.humdata.org/dataset/hotosm_chn_railways) · [京沪高铁](https://www.openstreetmap.org/relation/356778)

地图轮廓从 Natural Earth 1:50m Admin 1 和 Admin 0 数据选择并转换。Natural Earth 将底图数据置于公有领域。[Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/)

铁路地球使用 Natural Earth 1:50m 数据生成概化陆地轮廓，铁路轨迹来自上述 OpenStreetMap 数据。历史时间轴以代表性事件及沿途节点示意线路演变，工程介绍和青藏铁路海拔趋势附有资料提示。图中地标等距排列，不代表实际间距。

京广高铁轨迹由 HDX 中国铁路快照中的 OSM 轨道整理而成，见 `daybook.js` 的 `jingguangTrack08`。已收录保定东至正定机场、高邑西至邢台东、安阳东至明港东、武汉至广州南四段。缺少轨迹的区段留空。上述 OSM 衍生数据库适用 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)，署名 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)。

## 地图和旅途工具

- 全国计划来自 [wensimehrp (Jeremy Gao) · Chinese Railway GTFS](https://github.com/wensimehrp/chinese-railway-gtfs/releases/tag/gtfs-20261215-092506)，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用。上游时刻通过 RailGo-Parser 获取。提取五张表、压缩字段、整理跨午夜停靠并建立运行日和车站索引。坐标含 OSM 数据和推算点，详见 [来源、许可和复现说明](tools/national10/README.md)。
- 出行圈、双人会合、周末旅行及热力图使用上述站点与底图资料。虚线连接端点。车次和票价可按用户选择向铁路 12306 查询，结果只作参考。
- 京沪高铁车窗导览见 `views09.js`。16 个观察点依据铁路沿线地名和工程常识编排，以车站或邻近区段为参照，经过时间按停靠时刻和上述 OSM 轨迹长度插算。介绍中的延伸阅读为用户主动打开的外部检索入口。
- 建设资料见 `projects10.js`。2026-12-15 轨道快照来自 © OpenStreetMap 贡献者，按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。对 8,214 个带名线段分组、简化和量化，保留原始 way 编号。地区检索参考公有领域 Natural Earth。文献涵盖国家发展改革委、国家铁路局、中国中铁及新华网等资料，日期和链接见各卡片。历史文件、示意线和社区标注不表示当前实时工程状态。
- 晚点与末班地铁工具使用用户录入的时间及下文所列车次和京沪城轨公开资料。少走路方案按已收录的站点坐标和线路站序计算。电梯、出入口开放情况与无障碍路径需由用户向运营方确认。
- 离线旅行包、摄影地图与足迹地图沿用相应底图和站点资料的来源及许可。旅行包内引用的第三方地图、照片及交通数据仍适用各自许可，导出文件不改变其授权条件。

## 交通资料

本站展示精选站名、电报码和按查询日记录的少量公开时刻事实，来源为中国铁路 12306。具体记录的日期和来源见应用内车次卡。车型参数选自公开车型资料，条目附参考链接。铁路机构及第三方的标记和资料按原归属使用。

[12306](https://www.12306.cn/) · [动车组列车车型资料](https://www.china-emu.cn/Trains/ALL/)

京沪高铁内置时刻为 2026 年 12 月 8 日至 27 日的 G1、G2、G11、G12、G13、G14，以及 12 月 28 日的 G13、G14，共 122 条日期记录。另可由用户主动查询含当天在内 15 天内的单车次时刻，确认区间后存在本机。铁路 12306 的时刻、余票、运行调整及购票结果以其官方渠道为准。

出发、换乘和到达指引中的楼层资料参考维基百科的[北京南站](https://zh.wikipedia.org/wiki/北京南站)、[上海虹桥站](https://zh.wikipedia.org/wiki/上海虹桥站)和[广州南站](https://zh.wikipedia.org/wiki/广州南站)条目。站房立体模型参考站房照片提炼建筑特征。楼层、出入口、服务设施及模型均供辨认，检票口和开放状态需查看现场提示。

## 列车博物馆

`museum08.js` 用程序绘制列车、客室和驾驶室，并演示开关门与运行过程。模型比例、客室剖面和牵引编组为教学示意。参数采用代表车型，列车设计速度与实际运行速度可能不同。

- 动车组参数参考中国动车组的 [CR400AF](https://www.china-emu.cn/Trains/Model/CR400AF-1/)、[CR400BF](https://www.china-emu.cn/Trains/Model/CR400BF-1/)、[CRH380A](https://www.china-emu.cn/Trains/Model/CRH380A/) 和 [CR300AF](https://www.china-emu.cn/Trains/Model/CR300AF-1/) 资料。
- 经典机车和客车的延伸阅读见维基百科的[前进型蒸汽机车](https://zh.wikipedia.org/wiki/前进型蒸汽机车)、[东风4B型柴油机车](https://zh.wikipedia.org/wiki/东风4B型柴油机车)、[韶山8型电力机车](https://zh.wikipedia.org/wiki/韶山8型电力机车)和[中国铁路25B型客车](https://zh.wikipedia.org/wiki/中国铁路25B型客车)条目。

## 可选联网服务

- 沿途天气数据由 [Open-Meteo](https://open-meteo.com/) 提供，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 署名。应用按北京时间筛选出行日预报，将天气代码转换成中文提示并将温度四舍五入。接口使用另受 [Open-Meteo 服务条款](https://open-meteo.com/en/terms) 约束。
- 出行建议和图片识别可使用 [Moonshot AI 开放平台](https://platform.moonshot.cn/)。用户自备会话密钥。车票与列车照片在本机预览，用户点击「发送给 Kimi 识别」确认后才上传预览图。请事先去除个人信息。服务收费和数据处理以服务商条款为准。

## 实拍图片

`lens09.js` 的车型和站房辨认题复用下列图库中的 19 张列车实拍及 87 张站房图，原图和作者随题展示。拼图仅使用其中 8 张标注为 CC0 的列车照片，在界面中临时分格显示。线路题采用代表性站序，供识别练习，不作为时刻表使用。摄影册中用户自行添加的照片、备注和地点存放在本机，不属于仓库附带的素材，也不随本项目许可授权。分享前请确认拍摄与传播权限。

以下图片来自 Wikimedia Commons。应用使用缩放并转码为 WebP 的版本，识车对照视图另有裁切和部位标记。处理后的图片沿用各自列出的许可。原图页面保留完整作者和版本记录。

- 700T · THSR 700T at platform of Banciao Station 20080318.jpg · mailer_diablo · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) · [原图](https://commons.wikimedia.org/wiki/File:THSR_700T_at_platform_of_Banciao_Station_20080318.jpg)
- CR200J · CR200J in Chengdu East Railway Station.jpg · ChasingAir · [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) · [原图](https://commons.wikimedia.org/wiki/File:CR200J_in_Chengdu_East_Railway_Station.jpg)
- CR300AF · CR300AF Bussines Cars.jpg · DF7365 · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) · [原图](https://commons.wikimedia.org/wiki/File:CR300AF_Bussines_Cars.jpg)
- CR300BF · 20250629 CR300BF-5024@D3549.jpg · TrainGuyHK102 · [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) · [原图](https://commons.wikimedia.org/wiki/File:20250629_CR300BF-5024@D3549.jpg)
- CR400AF · 20241014 CR400AF-A-1004@G1302.jpg · TrainGuyHK102 · [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) · [原图](https://commons.wikimedia.org/wiki/File:20241014_CR400AF-A-1004@G1302.jpg)
- CR400BF · 20241102 CR400BF-5021@G6353.jpg · TrainGuyHK102 · [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) · [原图](https://commons.wikimedia.org/wiki/File:20241102_CR400BF-5021@G6353.jpg)
- CR450AF · CR450AF-0201 at Jinanxi Railway Station in night (Jul 2026).jpg · 牟 · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) · [原图](https://commons.wikimedia.org/wiki/File:CR450AF-0201_at_Jinanxi_Railway_Station_in_night_(Jul_2026).jpg)
- CR450BF · CR450BF-0501 at Jinanxi Railway Station (26 Jul 2026).jpg · F1.2 · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) · [原图](https://commons.wikimedia.org/wiki/File:CR450BF-0501_at_Jinanxi_Railway_Station_(26_Jul_2026).jpg)
- CRH1A · 20250201 CRH1A-1099@D3662.jpg · TrainGuyHK102 · [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) · [原图](https://commons.wikimedia.org/wiki/File:20250201_CRH1A-1099@D3662.jpg)
- CRH1E · 20241214 CRH1E-1229@D3122.jpg · TrainGuyHK102 · [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) · [原图](https://commons.wikimedia.org/wiki/File:20241214_CRH1E-1229@D3122.jpg)
- CRH2A · 20240728 CRH2A-2828 coupled with CRH2A-2483 at Jinan Railway Station.jpg · Windmemories · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) · [原图](https://commons.wikimedia.org/wiki/File:20240728_CRH2A-2828_coupled_with_CRH2A-2483_at_Jinan_Railway_Station.jpg)
- CRH2E · CRH2E-2463@BJX (20190624193548).jpg · N509FZ · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) · [原图](https://commons.wikimedia.org/wiki/File:CRH2E-2463@BJX_(20190624193548).jpg)
- CRH380A · CRH380A-2923 gare de Wuyishan 04.jpg · Agent Komodo · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) · [原图](https://commons.wikimedia.org/wiki/File:CRH380A-2923_gare_de_Wuyishan_04.jpg)
- CRH380B · 20251222 CRH380B-3755@G3442.jpg · TrainGuyHK102 · [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) · [原图](https://commons.wikimedia.org/wiki/File:20251222_CRH380B-3755@G3442.jpg)
- CRH380CL · CRH380CL-5623 at Nanjingnan Railway Station 20250712.jpg · 4084470 0.smil · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) · [原图](https://commons.wikimedia.org/wiki/File:CRH380CL-5623_at_Nanjingnan_Railway_Station_20250712.jpg)
- CRH380D · CRH380D-1529 at Shanghai Railway Station 20250906.jpg · 4084470 0.smil · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) · [原图](https://commons.wikimedia.org/wiki/File:CRH380D-1529_at_Shanghai_Railway_Station_20250906.jpg)
- CRH3C · CRH3C at Guiyang Railway Station (Jan 2026).jpg · 21000077 · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) · [原图](https://commons.wikimedia.org/wiki/File:CRH3C_at_Guiyang_Railway_Station_(Jan_2026).jpg)
- CRH5A · CRH5A-5108 at Baotou Railway Station (Feb 2026).jpg · zjz · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) · [原图](https://commons.wikimedia.org/wiki/File:CRH5A-5108_at_Baotou_Railway_Station_(Feb_2026).jpg)
- CRH6A · CRH6A-A-0487.jpg · MspreilsCN · [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) · [原图](https://commons.wikimedia.org/wiki/File:CRH6A-A-0487.jpg)
- HXD3D · HXD3D 0055 at Liucun (20210504110602).jpg · N509FZ · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) · [原图](https://commons.wikimedia.org/wiki/File:HXD3D_0055_at_Liucun_(20210504110602).jpg)

## 新版界面与站点资料

首页背景 `night-rail.png` 为 AI 生成的界面插画，未用作车站、车型实拍或地理资料。

## 城市轨道交通资料

开源版 `metrodata.js` 数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。该数据文件本身是可直接读取的衍生数据库，不受代码的 MIT 许可证覆盖。

- 线路以 2026 年 12 月 12 日的 OpenStreetMap 路线关系与停靠节点为基础，使用 [Overpass 镜像](https://maps.mail.ru/osm/tools/overpass/api/interpreter) 分区提取。乌鲁木齐 1 号线的 21 个车站用项目原有的 2026 年 10 月 10 日 OSM 中国铁路数据来定位，另行按站序排列。
- 提取时筛选具名站点、合并方向相反和重复的线路记录，保留分支和部分不同交路，并对同名线路加上起讫站。站名以中文为主，部分繁体地名转换为简体。线路颜色优先使用 OSM 的线路色，缺失时采用应用配色。经纬度为 WGS84，线路对象的 `id` 字段对应 OSM 关系编号（如有）。
- 共有 64 个城市或地区入口、439 条线路条目、9,191 个站序点。跨市线路可能在多个入口列出，换乘站会随所属线路重复计数。条目包含轻轨、市域轨道、磁浮等，数量不能用于推算全国地铁运营城市、独立线路或车站总数。
- 站序只供离线查询，线路节点间的连线表示停靠顺序。部分站点、跨线运行、快慢车、临时封站及新开区段可能缺失或与现场不同。换乘通道、实际停靠和运营安排以当地交通运营方公告为准。

`metrotime08.js` 单独记录了 2026 年 12 月 15 日查阅的[北京地铁首末车时间](https://www.bjsubway.com/station/smcsj/)和[上海地铁首末班车时刻表](https://service.shmetro.com/hcskb/index.htm)中的部分发车时刻。原始参考表包含 43 个线别的 122 条车站与方向记录，应用按所选线路、分支及站名筛选显示。该表未覆盖全部站点、区间车或节假日调整。广州可前往[广州地铁官网](https://www.gzmtr.com/)按起终站查询末班车换乘。运营公告请以各地运营方发布的信息为准。

## 车站周边公交

公交站点及线路编号 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，取自 Geofabrik 公开下载的[分区数据](https://download.geofabrik.de/asia/china.html)与[台湾地区数据](https://download.geofabrik.de/asia/taiwan.html)。公交衍生数据库 `busdata.js` 按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 共享，可在保留署名、许可并遵循相同方式共享等许可条款的前提下再分发。每个条目保留指向原始 OSM 节点的链接。

- 采用 2026 年 12 月 9 日的 34 个分区站点图层。在已有坐标的火车站周围查找直线距离 2 公里内、有名称的公交站和客运站。每个火车站最多列出最近的 12 个不同站名。同名站牌按最短距离合并，方向可能不同。
- 线路号来自 2026 年 12 月 11 日的部分 OSM 公交及无轨电车线路关系。仅收录站牌节点明确出现在对应线路成员中的编号。取数限于可读取的分区文件末段，部分省份和站点缺少线路号。相同名称的站牌合并线路，因此可能包含不同上下客方向。
- 开放地图可能存在位置偏差、站名变更、线路缺漏及运营状态过期。距离按 WGS84 经纬度计算，实际步行距离会受出入口和道路影响。请核对现场站牌或当地公交运营方发布的信息。

## 铁路车站图片

2026 年 12 月 12 日整理，12 月 16 日补充离线缩略图。共收录 2,081 个铁路车站的图片来源链接，其中 478 站附有可离线查看的缩略图，覆盖京沪高铁 23 个车站。另有 1,603 站附按需下载地址，图片文件未打入应用包。开源版规划索引精选 66 站，与图片索引覆盖范围不同。

图源包括 [维基共享资源](https://commons.wikimedia.org/)、[Wikidata P18](https://www.wikidata.org/wiki/Property:P18) 以及中文和英文维基百科列出的开放图片。索引优先按站名结合位置、车站代码或铁路车站说明匹配。按需图片由程序匹配，未逐一人工核图，部分图片展示站台、列车或站内设施。车站改建后外观和入口可能改变，乘车请以现场指引为准。

按需图片采用维基共享资源提供的 500 或 330 像素缩略图。每张图片的原始文件页面、作者及许可信息和缩略图地址见 `stationphotos.js` 中对应站名下的 `url`、`credit`、`licenseUrl`（如有）和 `thumb`。按需下载由用户发起，缩略图缓存在本机，图片版权和许可独立于代码的 MIT 许可。

下表列出此前内置的 90 张图片，采用维基共享资源原站提供的 500 像素缩略图，未进行二次修图。点击站名查看作品原始标题、作者、拍摄时间与许可记录。

| 车站及照片 | 作者 | 图片许可 |
|---|---|---|
| [万象站 · 候车大厅](https://commons.wikimedia.org/wiki/File:Laos-China-Railway_Station_in_Vientiane.jpg) | Dominik Landwehr | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [上海站 · 南广场](https://commons.wikimedia.org/wiki/File:Shanghai_Railway_Station_South_Square.jpg) | Baycrest | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5) |
| [上海南站 · 站房实拍](https://commons.wikimedia.org/wiki/File:SHNout.jpg) | Jucember | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [上海松江站 · 南区站房](https://commons.wikimedia.org/wiki/File:Facade_%28South_Area%29%2C_Shanghai_Songjiang_Railway_Station_20260516.jpg) | Tim Wu | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [上海虹桥站 · 车站北侧](https://commons.wikimedia.org/wiki/File:Shanghai_Hongqiao_Railway_Station_north_side.JPG) | bergmann | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [上海西站 · 站房实拍](https://commons.wikimedia.org/wiki/File:West_Shanghai_railway_station_20100905.jpg) | bergmann | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [丹阳北站 · 站房实拍](https://commons.wikimedia.org/wiki/File:201705_Danyangbei_Station.jpg) | MNXANL | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [乌鲁木齐站 · 站房实拍](https://commons.wikimedia.org/wiki/File:20231217_Urumqi_Railway_Station_01.jpg) | Windmemories | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [兰州站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Lanzhou_station_01.jpg) | Chen Zhao | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| [北京站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Beijing_Railway_Station_from_East_Footbridge_%2820210521183213%29.jpg) | N509FZ | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [北京东站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Beijing_East_Railway_Station2.jpg) | 钉钉 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [北京丰台站 · 站房实拍](https://commons.wikimedia.org/wiki/File:South_facade_of_Beijing_Fengtai_Railway_Station_%2820251222091435%29.jpg) | N509FZ | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [北京北站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Beijing_North_Railway_Station_2.jpg) | whatleydude | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| [北京南站 · 站房全景](https://commons.wikimedia.org/wiki/File:Beijing_South_Station_%28cropped%29.jpg) | Max Farrell | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [北京朝阳站 · 站房实拍](https://commons.wikimedia.org/wiki/File:West_facade_of_Beijing_Chaoyang_Railway_Station_%2820260914154907%29.jpg) | N509FZ | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [北京西站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Beijing_West_Railway_Station_%2820250616174243%29.jpg) | N509FZ | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [南京站 · 站房实拍](https://commons.wikimedia.org/wiki/File:20220522_%E5%8D%97%E4%BA%AC%E7%AB%99%E5%8D%97%E5%B9%BF%E5%9C%BA%E4%B8%8E%E7%AB%99%E6%88%BF.jpg) | 长安街上的灯 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [南京南站 · 站房航拍](https://commons.wikimedia.org/wiki/File:20211222_%E5%8D%97%E4%BA%AC%E5%8D%97%E7%AB%99%E7%AB%99%E6%88%BF_%E8%88%AA%E6%8B%8D.jpg) | 长安街上的灯 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [南宁站 · 站房实拍](https://commons.wikimedia.org/wiki/File:%E5%8D%97%E5%AE%81%E7%81%AB%E8%BD%A6%E7%AB%99_-_panoramio.jpg) | Chunjie | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [南昌站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Nanchang_Railway_Station.JPG) | Marchrius | Public domain |
| [合肥站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Hefei_Railway_Station_20250608.jpg) | 1969社论 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [呼和浩特站 · 站房实拍](https://commons.wikimedia.org/wiki/File:20230608_%E1%A0%AC%E1%A0%A5%E1%A0%AC%E1%A0%A1%E1%A0%AC%E1%A0%A3%E1%A0%B2%E1%A0%A0_%E1%A0%A5%E1%A0%B7%E1%A0%B2%E1%A0%A1%E1%A0%AD%E1%A0%A1_%E5%91%BC%E5%92%8C%E6%B5%A9%E7%89%B9%E7%AB%99.jpg) | Yumeto | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [哈尔滨站 · 站房实拍](https://commons.wikimedia.org/wiki/File:South_facade_of_Harbin_Railway_Station_%2820230721081450%29.jpg) | N509FZ | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [天津站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Tianjin_Station_03.jpg) | David Dong | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| [天津北站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Tianjin_North_Railway_Station.jpg) | Baycrest | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5) |
| [天津南站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Tianjin_South_Railway_Station.jpg) | Baycrest | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5) |
| [天津西站 · 站房实拍](https://commons.wikimedia.org/wiki/File:%E7%82%AB%E5%BD%A9%E6%B4%A5%E9%97%A80%E5%A4%A9%E6%B4%A5%E8%A5%BF%E7%AB%99%E5%85%A8%E6%99%AFPanorama_of_Tianjin_West_Railway_Station.jpg) | kele_jb1984 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| [太原站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Taiyuan_Railway_Station_20250926.jpg) | 1969社论 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [安庆站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Anqing_Railway_Station_20200113-1.jpg) | Gmbsfd | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [安康站 · 站房实拍](https://commons.wikimedia.org/wiki/File:%E5%AE%89%E5%BA%B7%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Liuxingy | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [安顺站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Anshun_Railway_Station_2014.04.28_18-00-34.jpg) | Zhangzhugang | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [定远站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Dingyuan_Railway_Station.jpg) | Whisper of the heart | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [宿州东站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Suzhoudong_Railway_Station_20260307.jpg) | 1969社论 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [常州站 · 站房实拍](https://commons.wikimedia.org/wiki/File:201812_Changzhou_Station_South_Building_West_Side_View.jpg) | MNXANL | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [常州北站 · 站房实拍](https://commons.wikimedia.org/wiki/File:201706_Changzhoubei_Station.jpg) | MNXANL | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [广州站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Guangzhou_Railway_Station_2013.11.16_07-27-58.jpg) | Zhangzhugang | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [广州东站 · 站房外观](https://commons.wikimedia.org/wiki/File:Exterior%2C_Guangzhoudong_Railway_Station_20240602.jpg) | Tim Wu | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [广州北站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Guangzhou_North_Railway_Station.jpg) | Baycrest | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5) |
| [广州南站 · 空中视角](https://commons.wikimedia.org/wiki/File:Aerial_View_%28E%29%2C_Guangzhounan_Railway_Station_20250209.jpg) | Tim Wu | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [廊坊站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Langfang_Railway_Station.jpg) | Bohao Zhao | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| [徐州东站 · 东站房](https://commons.wikimedia.org/wiki/File:Xuzhoudong_Railway_Station_East_Building.jpg) | 1969社论 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [德州东站 · 站内大厅](https://commons.wikimedia.org/wiki/File:Dezhoudong_Railway_Station_2.jpg) | Suginami | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [成都站 · 改建前站房](https://commons.wikimedia.org/wiki/File:Chengdu_Railway_Station_South_Square.jpg) | Baycrest | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5) |
| [成都东站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Chengdu_East_Railway_Station_2011-05-08.jpg) | TowerCard | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [拉萨站 · 站房实拍](https://commons.wikimedia.org/wiki/File:%E6%8B%89%E8%90%A8%E7%81%AB%E8%BD%A6%E7%AB%99.jpg) | Coolmanjackey | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [无锡站 · 站房实拍](https://commons.wikimedia.org/wiki/File:%E6%97%A0%E9%94%A1%E7%AB%99%E5%8C%97%E5%B9%BF%E5%9C%BA_2.jpg) | EditQ | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [无锡东站 · 站房实拍](https://commons.wikimedia.org/wiki/File:201603_Facade_of_Wuxidong_Station.JPG) | MNXANL | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [昆山南站 · 站房实拍](https://commons.wikimedia.org/wiki/File:201907_Facade_of_Kunshannan_Station.jpg) | MNXANL | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [昆明站 · 站房实拍](https://commons.wikimedia.org/wiki/File:%E9%AB%98%E5%A4%84%E4%BF%AF%E7%9E%B0%E6%98%86%E6%98%8E%E7%AB%99%E5%8C%97%E9%9D%A2.jpg) | Liuxingy | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [曲阜东站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Facade_%28E%29%2C_Qufudong_Railway_Station_20260502.jpg) | Tim Wu | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [杭州站 · 站房实拍](https://commons.wikimedia.org/wiki/File:%E5%9F%8E%E7%AB%99%E7%81%AB%E8%BD%A6%E7%AB%99%E6%9B%B4%E6%96%B0%E6%94%B9%E9%80%A0%E5%90%8E%E6%AD%A3%E9%9D%A23050.JPG) | MasaneMiyaPA | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [杭州东站 · 站房实拍](https://commons.wikimedia.org/wiki/File:201604_Facade_of_Hangzhoudong_Station.JPG) | MNXANL | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [枣庄站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Zaozhuang_Railway_Station.jpg) | Zhou Guanhuai | [CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| [武昌站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Wuchang_Railway_Station_2016.jpg) | Doraemon.tvb | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [武汉站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Wuhan_Railway_Station.jpg) | Arnie97 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [汉口站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Hankou_Railway_Station.jpg) | Zhangmoon618 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [沈阳站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Shenyang_Railway_Station_East_Square.jpg) | Baycrest | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5) |
| [沧州西站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Cangzhouxi_Railway_Station_20260322.jpg) | 1969社论 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [泰安站 · 站房实拍](https://commons.wikimedia.org/wiki/File:%E6%B3%B0%E5%AE%89%E9%AB%98%E9%93%81%E7%AB%99_-_Tai%E2%80%98an_High-Speed_Rail_Station_-_2012.06_-_panoramio.jpg) | rheins | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| [济南站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Jinan_Railway_Station_2015.jpg) | Baycrest | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5) |
| [济南西站 · 站房实拍](https://commons.wikimedia.org/wiki/File:201908_Jinanxi_Railway_Station.jpg) | SCJiang | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [海口站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Haikou_Railway_Station_2018.jpg) | Baycrest | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5) |
| [深圳站 · 站房实拍](https://commons.wikimedia.org/wiki/File:East_fa%C3%A7ade_of_Shenzhen_Railway_Station_%2820190806114727%29.jpg) | N509FZ | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [深圳东站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Shenzhen_East_Railway_Station.JPG) | Livewireshock | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [深圳北站 · 东广场](https://commons.wikimedia.org/wiki/File:Shenzhen_North_Railway_Station_East_Square.jpg) | Baycrest | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5) |
| [滁州站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Chuzhou_Railway_Station%2C_Jun_28_2023.png) | A Chinese ID | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [滕州东站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Tengzhoudong_Railway_Station_20260307.jpg) | 1969社论 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [石家庄站 · 站房实拍](https://commons.wikimedia.org/wiki/File:East_facade_of_Shijiazhuang_Railway_Station_%2820240119134732%29.jpg) | N509FZ | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [福州站 · 站房实拍](https://commons.wikimedia.org/wiki/File:North_fa%C3%A7ade_of_Fuzhou_Railway_Station_%2820201003143738%29.jpg) | N509FZ | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [苏州站 · 站房实拍](https://commons.wikimedia.org/wiki/File:%E8%8B%8F%E5%B7%9E%E7%AB%99%E5%8D%97%E5%B9%BF%E5%9C%BA.jpg) | 蓝芷怡 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [苏州北站 · 站房远景](https://commons.wikimedia.org/wiki/File:20230328_Suzhoubei_Railway_Station.jpg) | Windmemories | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [蚌埠南站 · 站房实拍](https://commons.wikimedia.org/wiki/File:20240809_Bengbunan_Zhan.jpg) | Yumeto | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [西宁站 · 站房实拍](https://commons.wikimedia.org/wiki/File:New_Xining_Railway_Station.jpg) | Baycrest | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5) |
| [西安站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Xi%27an_Railway_Station_2024.jpg) | xiquinhosilva | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| [西安北站 · 站房实拍](https://commons.wikimedia.org/wiki/File:South_Facade_of_Xi%E2%80%99an_Bei_Railway_Station_on_Jan_20%2C_2020_11-09-49.jpeg) | 来斤小仓鼠吧 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [贵阳站 · 站房实拍](https://commons.wikimedia.org/wiki/File:202508_Guiyang_Railway_Station.jpg) | SCJiang | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [郑州站 · 站房实拍](https://commons.wikimedia.org/wiki/File:East_station_building_of_ZZH_in_20190320_01.jpg) | Windmemories | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [郑州东站 · 站房实拍](https://commons.wikimedia.org/wiki/File:20211221_Zhengzhoudong_Railway_Station.jpg) | Windmemories | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [重庆站 · 历史站房](https://commons.wikimedia.org/wiki/File:Chongqing_Railway_Station_2014.04.21_09-43-48.jpg) | Zhangzhugang | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [重庆北站 · 南广场](https://commons.wikimedia.org/wiki/File:Front_South_Square_of_Chongqingbei_Railway_Station.jpg) | Junyi Lou | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [重庆西站 · 站房实拍](https://commons.wikimedia.org/wiki/File:20250521_Chongqingxi_Zhan.jpg) | Yumeto | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [银川站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Yinchuan_Railway_Station_%2820171006104644%29.jpg) | N509FZ | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [镇江南站 · 站前道路与站房](https://commons.wikimedia.org/wiki/File:201407_Zhenjiangnan_Railway_Station.jpg) | MNXANL | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [长春站 · 站房实拍](https://commons.wikimedia.org/wiki/File:South_facade_of_Changchun_Railway_Station_%2820230726143219%29.jpg) | N509FZ | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [长沙站 · 站房实拍](https://commons.wikimedia.org/wiki/File:West_fa%C3%A7ade_of_Changsha_Railway_Station_%2820181106153758%29.jpg) | N509FZ | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [长沙南站 · 西广场](https://commons.wikimedia.org/wiki/File:%E9%95%BF%E6%B2%99%E5%8D%97%E7%AB%99%E8%A5%BF%E5%B9%BF%E5%9C%BA.jpg) | 小林子冲 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [阿克苏站 · 站房实拍](https://commons.wikimedia.org/wiki/File:20240323_Facade_of_Akesu_Railway_Station_02.jpg) | Windmemories | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [阿勒泰站 · 站房实拍](https://commons.wikimedia.org/wiki/File:Aletai_Railway_Station_4.jpg) | Pazakui | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [青岛站 · 站房实拍](https://commons.wikimedia.org/wiki/File:%E9%9D%92%E5%B2%9B%E7%AB%99%E4%B8%9C%E4%BE%A7%E5%85%A8%E6%99%AF.jpg) | Li Chao | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [香港西九龙站 · 站房俯瞰](https://commons.wikimedia.org/wiki/File:Hong_Kong_West_Kowloon_Station_view_201810.jpg) | Wpcpey | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |

## 0.11 新增资料

- 模拟列车轨迹 `replaytracks11.js` 取自 [Chinese Railway GTFS 2026-12-14](https://github.com/wensimehrp/chinese-railway-gtfs/releases/tag/gtfs-20261214-231133)，wensimehrp（Jeremy Gao），[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。对原线形按站间裁切、简化、量化和复用。站点与线路涉及 [© OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。详见 [复现说明](tools/national10/README.md)。
- `terrain11.js` 按上述站点和少量额外地理参照点向 [Open-Meteo Elevation API](https://open-meteo.com/en/docs/elevation-api) 取样，经取整按名称索引。来源为 Copernicus DEM GLO-90。含经处理的 Copernicus 数据，开放气象数据署名按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。预报来自 [Open-Meteo](https://open-meteo.com/)，高程不代表工程测量。
- 工程日期、参数及相关报道参考各卡片中列出的带日期原文。`press11.js` 索引[中国中铁公司要闻](https://www.crecg.com/web/xwzx61/gsyw87/index.html)部分标题及网页编号，未包含文章全文。报道及原页面图片的权利归原作者所有。
- 编号批次参考[中国动车组](https://www.china-emu.cn/Trains/Model/)公开型号资料，具体链接见 `passport11.js` 的 CR400AF-1、CR400BF-1、CR300AF-1、CRH380A 批次。仅按区间整理部分事实。照片沿用图鉴已有署名及授权，无具体车号依据时只作同系列参考。

## 0.12 新增资料

- 全国卫星底图取自 NASA Earth Observatory [Blue Marble Next Generation](https://earthobservatory.nasa.gov/features/BlueMarble)，由 NASA EOSDIS GIBS 提供，裁切为中国附近区域并压缩，仅作历史影像参考。NASA 不为本应用背书。
- 地形网格采自 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)，原始来源及适用条款见 [Terrain Tiles attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。本版抽样及降精度，用于显示地表起伏。地形与卫星图不表示测绘或工程位置。轨道及站点继续适用前述 OpenStreetMap 和 GTFS 数据许可。
- 太阳位置参考 NOAA 太阳位置近似公式。地标坐标为概略位置。摄影能见度来自用户主动查询的 Open-Meteo 小时预报，CC BY 4.0。
- 寄存位置与营业时间依据 [香港西九龙站商店列表](https://www.highspeed.mtr.com.hk/sc/shop/all.html)和[车站设施](https://www.highspeed.mtr.com.hk/sc/services-facilities/station-facilities.html)。其他三个站点参考 TravelChinaGuide 公开页面，各条日期和链接见 bags12.js。原报道和站点内容的权利归各权利人。
- 驾驶室场景、车辆几何、仪表和合成运行音效为程序绘制与合成，未引用真实驾驶视频。

## 0.13 新增资料

- 夜光来自 [NASA EOSDIS GIBS](https://earthdata.nasa.gov/eosdis/science-system-description/eosdis-components/gibs) 的 VIIRS Black Marble 历史合成产品，作为示意底图。感谢 NASA Earth Observatory、NASA/NOAA VIIRS 团队。世界铁路层取自 [Natural Earth Railroads](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/railroads/) 1:10m v4.1.0，陆地与区域索引取自 Natural Earth 的公有领域图层。在本地进行抽稀和绘制，非精确或最新线路。地形、OSM 和 Open-Meteo 归属同前。
- 车站规模数据的原条目链接见 maps13.js。站内无障碍、换乘等为 12 个枢纽的第三方参考摘要，[TravelChinaGuide](https://www.travelchinaguide.com/china-trains/) 各站链接见 guide13.js。餐饮、携带品与禁限目录链接至 [铁路 12306](https://www.12306.cn/)。不提供站内设施可用性保证。
- 车型馆、车站与内饰为程序绘制的概念模型。百科为入门说明，运营资料请向铁路经营单位确认。
- 下表为本次新增的 161 张 Wikimedia Commons 站点相关缩略图。采用来源站点生成的 330 或 500 像素缩略图，按每张作品的原许可分发。站名仅用作索引，画面可能为站场、站台或建筑局部。可点作品链接复查完整作者、文件历史及许可。

| 原作品 | 作者与许可 | 条款 |
| --- | --- | --- |
| [万州北](https://commons.wikimedia.org/wiki/File:Wanzhoubei_Railway_Station.jpg) | 申忠平 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [上饶](https://commons.wikimedia.org/wiki/File:Shangrao_Railway_Station_2017.12.07_11-49-57.jpg) | Zhangzhugang · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [东莞](https://commons.wikimedia.org/wiki/File:Dongguan_Railway_Station_8396.jpg) | David290 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [东莞南](https://commons.wikimedia.org/wiki/File:Dongguannan_%28%E4%B8%9C%E8%8E%9E%E5%8D%97%29_Exterior_G_%282024-04-04%29.webp) | Min Zi LRC · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [中山](https://commons.wikimedia.org/wiki/File:Exterior%2C_Zhongshan_Railway_Station_20260111.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [中山北](https://commons.wikimedia.org/wiki/File:Exterior%2C_Zhongshanbei_Railway_Station_20260111.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [临汾西](https://commons.wikimedia.org/wiki/File:Linfen_West_Railway_Station_-_202009.jpg) | Rat2 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [临沂北](https://commons.wikimedia.org/wiki/File:Linyibei_Railway_Station_02.jpg) | Sprt98 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [丹东](https://commons.wikimedia.org/wiki/File:Dandong_Railway_Station_Mao_Zedong_Statue_Square.jpg) | Baycrest · CC BY-SA 2.5 | [条款](https://creativecommons.org/licenses/by-sa/2.5) |
| [丹阳](https://commons.wikimedia.org/wiki/File:201806_Danyang_Station_South_Building.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [丽江](https://commons.wikimedia.org/wiki/File:%E4%B8%BD%E6%B1%9F%E7%AB%99_%E7%AB%99%E6%88%BF_2026-06-22.jpg) | Kcx36 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [乌鲁木齐南](https://commons.wikimedia.org/wiki/File:UrumqiSouthSta.jpg) | 時野 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [乐山](https://commons.wikimedia.org/wiki/File:20250514_Leshan_Zhan.jpg) | Yumeto · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [九江](https://commons.wikimedia.org/wiki/File:Jiujiang_Railway_Station_20231021.jpg) | 沈澄心 · CC0 | [条款](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| [伊宁](https://commons.wikimedia.org/wiki/File:%E4%BC%8A%E5%AE%81%E7%AB%99_Yining_Railway_Station.jpg) | HaziiDozen · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [佛山](https://commons.wikimedia.org/wiki/File:Foshan_Railway_Station_%283rd_Gen%29_at_South_Square.jpg) | Sir1L0n · CC0 | [条款](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| [佛山西](https://commons.wikimedia.org/wiki/File:Exterior_%28S%29%2C_Foshanxi_Railway_Station_20240825-A.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [佳木斯](https://commons.wikimedia.org/wiki/File:Jiamusi_Railway_Station.jpg) | Prcshaw · CC BY 4.0 | [条款](https://creativecommons.org/licenses/by/4.0) |
| [佳木斯西](https://commons.wikimedia.org/wiki/File:Jiamusixi_Railway_Station.jpg) | Temptation115 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [保定](https://commons.wikimedia.org/wiki/File:East_facade_of_Baoding_Railway_Station_%2820240719093051%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [保定东](https://commons.wikimedia.org/wiki/File:Baodingdong_Railway_Station_%2820160310101928%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [信阳](https://commons.wikimedia.org/wiki/File:20251127-%E4%BF%A1%E9%98%B3%E7%AB%99%E8%A5%BF%E7%AB%99%E6%88%BF.jpg) | Saigyouji-Noriko · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [信阳东](https://commons.wikimedia.org/wiki/File:20251127-%E4%BF%A1%E9%98%B3%E4%B8%9C%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Saigyouji-Noriko · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [六安](https://commons.wikimedia.org/wiki/File:Lu%60an_Railway_Station_2015.12.5.jpg) | Gmbsfd · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [兰州西](https://commons.wikimedia.org/wiki/File:Lanzhou_West_Railway_Station_2015.jpg) | Baycrest · CC BY-SA 2.5 | [条款](https://creativecommons.org/licenses/by-sa/2.5) |
| [包头](https://commons.wikimedia.org/wiki/File:Baotou_Railway_Station.jpg) | Baycrest · CC BY-SA 2.5 | [条款](https://creativecommons.org/licenses/by-sa/2.5) |
| [包头东](https://commons.wikimedia.org/wiki/File:%E5%8C%85%E5%A4%B4%E4%B8%9C%E7%AB%99_-_panoramio.jpg) | 天王星 · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [北京大兴](https://commons.wikimedia.org/wiki/File:Beijingdaxing_Railway_Station_%2820201227160702%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [北戴河](https://commons.wikimedia.org/wiki/File:Beidaihe_Railway_Station_%2820240403104708%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [十堰东](https://commons.wikimedia.org/wiki/File:20250526_Shiyandong_Zhan.jpg) | Yumeto · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [南昌南](https://commons.wikimedia.org/wiki/File:The_Station_Building_of_Nanchangnan_Railway_Station_2025.jpg) | Kmchang28 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [南翔北](https://commons.wikimedia.org/wiki/File:201805_Nanxiangbei_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [南通](https://commons.wikimedia.org/wiki/File:Nantong_Railway_Station_01_2013-01.JPG) | 猫猫的日记本 · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [南通西](https://commons.wikimedia.org/wiki/File:Nantongxi_Railway_Station.jpg) | Kmchang28 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [合肥南](https://commons.wikimedia.org/wiki/File:Hefei_South_Railway_Station.jpg) | Baycrest · CC BY-SA 2.5 | [条款](https://creativecommons.org/licenses/by-sa/2.5) |
| [吐鲁番北](https://commons.wikimedia.org/wiki/File:Turpan_North_Railway_Station.jpg) | Muzzleflash · CC0 | [条款](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| [呼和浩特东](https://commons.wikimedia.org/wiki/File:Hohhotdong_Station.jpg) | Prcshaw · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [咸阳](https://commons.wikimedia.org/wiki/File:%E5%92%B8%E9%98%B3%E7%AB%99%E5%92%8C%E6%96%B0%E5%BB%BA%E6%88%90%E7%9A%84%E7%AB%99%E5%89%8D%E5%B9%BF%E5%9C%BA.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [咸阳西](https://commons.wikimedia.org/wiki/File:Xianyang_West_Railway_Station_%28South_Entrance_for_Normal-Speed_Railway%29%2C_May_26_2023.jpg) | A Chinese ID · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [哈密](https://commons.wikimedia.org/wiki/File:Hami_train_station.jpg) | Muzzleflash · CC0 | [条款](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| [哈尔滨东](https://commons.wikimedia.org/wiki/File:Harbin_East_Railway_Station.JPG) | Lzy881114 · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [哈尔滨西](https://commons.wikimedia.org/wiki/File:Harbin_West_Railway_Station_1.jpg) | H2v5o68z · CC0 | [条款](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| [唐山](https://commons.wikimedia.org/wiki/File:Tangshan_Railway_Station_%2820160414090747%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [唐山北](https://commons.wikimedia.org/wiki/File:Tangshanbei_Railway_Station_%2820250303140444%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [商丘](https://commons.wikimedia.org/wiki/File:20220726_North_Station_Building_of_Shangqiu_Railway_Station.jpg) | Windmemories · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [喀什](https://commons.wikimedia.org/wiki/File:Kashgar_Railway_Station.jpg) | xue siyang (df45086) · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [嘉兴](https://commons.wikimedia.org/wiki/File:Jiaxing_Railway_Station%2C_2021-10-30_01.jpg) | Siyuwj · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [嘉兴南](https://commons.wikimedia.org/wiki/File:20240109_Station_building_of_Jiaxingnan_Railway_Station_02.jpg) | Windmemories · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [大同南](https://commons.wikimedia.org/wiki/File:Datongnan_Railway_Station_2.jpg) | Vikarna · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [大理](https://commons.wikimedia.org/wiki/File:%E5%A4%A7%E7%90%86%E7%AB%99_-_%E8%88%AA%E6%8B%8D_-_2026-05-15_02.jpg) | 瑞丽江的河水 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [太仓南](https://commons.wikimedia.org/wiki/File:202312_Station_Building_of_Taicangnan_Station%2C_Jiangsu_Province.jpg) | Kmchang28 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [太原南](https://commons.wikimedia.org/wiki/File:Taiyuan_South_Railway_Station.jpg) | Baycrest · CC BY-SA 2.5 | [条款](https://creativecommons.org/licenses/by-sa/2.5) |
| [威海](https://commons.wikimedia.org/wiki/File:Weihai_Railway_Station_2020.jpg) | Kmchang28 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [宁波](https://commons.wikimedia.org/wiki/File:Aerial_View_%28N%29%2C_Ningbo_Railway_Station_20250601-A.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [宜宾](https://commons.wikimedia.org/wiki/File:Yibin_Railway_Station_%2820250116171354%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [宜宾西](https://commons.wikimedia.org/wiki/File:Yibin_Railway_Station-1_08_57_38_948000.jpeg) | 来斤小仓鼠吧 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [宜昌东](https://commons.wikimedia.org/wiki/File:Yichang_East_Railway_Station.jpg) | Fxqf · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [宝鸡](https://commons.wikimedia.org/wiki/File:Baoji_Railway_Station_2012-09.JPG) | 猫猫的日记本 · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [宝鸡南](https://commons.wikimedia.org/wiki/File:Baojinan_Railway_Station_%2820171003122554%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [山海关](https://commons.wikimedia.org/wiki/File:Shanhaiguan_Railway_Station_20250426.jpg) | 1969社论 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [岳阳东](https://commons.wikimedia.org/wiki/File:Exterior%2C_Yueyangdong_Railway_Station_20250729.jpg) | CR-MiFan · CC BY 4.0 | [条款](https://creativecommons.org/licenses/by/4.0) |
| [峨眉山](https://commons.wikimedia.org/wiki/File:%E5%B3%A8%E7%9C%89%E5%B1%B1%E7%AB%99.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [平湖](https://commons.wikimedia.org/wiki/File:China_GuangDong_ShenZhen_PingHu_Train_Station.jpg) | Stephen Woolverton · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [广元](https://commons.wikimedia.org/wiki/File:GuangyuanStation.jpg) | Pkkj · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [广州新塘](https://commons.wikimedia.org/wiki/File:Aerial_View%2C_Xintang_Railway_Station_20231209-A.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [库尔勒](https://commons.wikimedia.org/wiki/File:Korla_Railway_Station.jpg) | xue siyang (df45086) · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [延吉西](https://commons.wikimedia.org/wiki/File:Yanjixi_Railway_Station%EF%BC%8820250704144155%EF%BC%89.jpg) | Fghjhj · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [开封](https://commons.wikimedia.org/wiki/File:20240806_Kaifeng_Railway_Station_01.jpg) | Windmemories · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [开封北](https://commons.wikimedia.org/wiki/File:20210902_Kaifengbei_Railway_Station_02.jpg) | Windmemories · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [张家口](https://commons.wikimedia.org/wiki/File:Zhangjiakou_Railway_Station_20230526_Cropped.jpg) | Vikarna · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [张家口南](https://commons.wikimedia.org/wiki/File:Shalingzixi_Railway_Station_%2820171008120239%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [弥勒](https://commons.wikimedia.org/wiki/File:Mile_Railway_Station_2021.jpg) | Zhangmoon618 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [徐州](https://commons.wikimedia.org/wiki/File:%E5%BE%90%E5%B7%9E%E7%81%AB%E8%BD%A6%E7%AB%99%E7%AB%99%E6%88%BF20230501_01.jpg) | 西安兵马俑 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [德州](https://commons.wikimedia.org/wiki/File:Dezhou_Railway_Station_New_Building_Since_2017.jpg) | Arnie97

 This photo was taken with Sony ILCE-6000 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [忻州西](https://commons.wikimedia.org/wiki/File:Xinzhouxi_Railway_Station_20250810.jpg) | 1969社论 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [怀化](https://commons.wikimedia.org/wiki/File:Huaihua_Railway_Station.jpg) | Baycrest · CC BY-SA 2.5 | [条款](https://creativecommons.org/licenses/by-sa/2.5) |
| [惠州北](https://commons.wikimedia.org/wiki/File:Aerial_View%2C_Huizhoubei_Railway_Station_20260117.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [扬州](https://commons.wikimedia.org/wiki/File:201904_Yangzhou_Railway_Station.jpg) | SCJiang · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [扬州东](https://commons.wikimedia.org/wiki/File:Yangzhoudong_Railway_Station_Facade.jpg) | 来斤小仓鼠吧 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [承德南](https://commons.wikimedia.org/wiki/File:Chengdenan_Railway_Station_%2820240325132845%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [新乡东](https://commons.wikimedia.org/wiki/File:PANO_of_XXD%2C_20171223_101634.jpg) | RabbitMeow · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [无锡新区](https://commons.wikimedia.org/wiki/File:201705_Facade_of_Wuxi_Xinqu_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [日照西](https://commons.wikimedia.org/wiki/File:Rizhaoxi_Railway_Station.jpg) | Sprt98 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [昆山](https://commons.wikimedia.org/wiki/File:Kunshan%2C_Suzhou%2C_Jiangsu%2C_China_-_panoramio_%28184%29.jpg) | song songroov · CC BY 3.0 | [条款](https://creativecommons.org/licenses/by/3.0) |
| [景德镇北](https://commons.wikimedia.org/wiki/File:Jingdezhenbei_Railway_Station_2018.01.01_14-45-10.jpg) | Zhangzhugang · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [杭州南](https://commons.wikimedia.org/wiki/File:20171105%E4%BB%8E%E8%A5%BF%E5%B9%BF%E5%9C%BA%E8%A7%82%E7%9C%8B%E6%9D%AD%E5%B7%9E%E5%8D%97%E7%AB%99.jpg) | MasaneMiyaPA · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [杭州西](https://commons.wikimedia.org/wiki/File:%E6%9D%AD%E5%B7%9E%E8%A5%BF%E7%AB%99%E4%BA%8E2023.05.10.jpg) | 黄子杰 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [株洲](https://commons.wikimedia.org/wiki/File:Zhuzhou_Railway_Station_%2820250322%29.jpg) | Fumikas Sagisavas · CC0 | [条款](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| [株洲西](https://commons.wikimedia.org/wiki/File:Zhuzhouxi_Railway_Station_%2820160324153442%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [格尔木](https://commons.wikimedia.org/wiki/File:2020_%E6%A0%BC%E5%B0%94%E6%9C%A8%E7%AB%99%E6%96%B0%E7%AB%99%E6%88%BF.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [梅州西](https://commons.wikimedia.org/wiki/File:Meizhouxi_Railway_Station_%2820200928164511%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [汕头](https://commons.wikimedia.org/wiki/File:20251001_Shantou_Zhan.jpg) | Yumeto · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [汕尾](https://commons.wikimedia.org/wiki/File:Exterior%2C_Shanwei_Railway_Station_20240917.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [江门](https://commons.wikimedia.org/wiki/File:Exterior%2C_Jiangmen_Railway_Station_20260218.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [江门东](https://commons.wikimedia.org/wiki/File:China_Railway_Jiangmendong_Sta_Building.jpg) | Wahsaw · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [沈阳北](https://commons.wikimedia.org/wiki/File:Shenyangbei_Railway_Station%EF%BC%8820250707081608%EF%BC%89.jpg) | Fghjhj · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [沙坪坝](https://commons.wikimedia.org/wiki/File:Shapingba_Railway_Station_and_Longfor_Guangnian.jpg) | Junyi Lou · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [沧州](https://commons.wikimedia.org/wiki/File:The_new_building_of_Cangzhou_Railway_Station.jpg) | 1969社论 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [洛阳](https://commons.wikimedia.org/wiki/File:20241215_Luoyang_Railway_Station_03.jpg) | Windmemories · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [洛阳龙门](https://commons.wikimedia.org/wiki/File:Luoyanglongmen_railway_station.jpg) | 云淡风轻 · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [淄博](https://commons.wikimedia.org/wiki/File:Zibo_Railway_Station.jpg) | Arnie97 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [淮南南](https://commons.wikimedia.org/wiki/File:Huainannan_Railway_Station_20211001_1.jpg) | William Ng · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [深圳坪山](https://commons.wikimedia.org/wiki/File:SZS_EastSq.jpg) | Shota nuke · CC BY 3.0 | [条款](https://creativecommons.org/licenses/by/3.0) |
| [湘潭](https://commons.wikimedia.org/wiki/File:2017%E5%B9%B4%E6%B9%98%E6%BD%AD%E7%AB%99.jpg) | Ninedyz · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [湛江西](https://commons.wikimedia.org/wiki/File:%E6%B9%9B%E6%B1%9F%E8%A5%BF%E7%AB%99.jpg) | 233kun · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [滁州北](https://commons.wikimedia.org/wiki/File:Chuzhoubei_Railway_Station.jpg) | DKMcLaren · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [满洲里](https://commons.wikimedia.org/wiki/File:Manzhouli_Railway_Station.jpg) | Baycrest · CC BY-SA 2.5 | [条款](https://creativecommons.org/licenses/by-sa/2.5) |
| [漠河](https://commons.wikimedia.org/wiki/File:Mohe_Railway_Station%2C_Aug_2019.jpg) | 颜邯 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [潍坊](https://commons.wikimedia.org/wiki/File:North_facade_of_Weifang_Railway_Station_%2820230506063649%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [潍坊北](https://commons.wikimedia.org/wiki/File:%E6%B5%8E%E9%9D%92%E9%AB%98%E9%93%81%E6%BD%8D%E5%9D%8A%E5%8C%97%E7%AB%99%E7%AB%99%E6%88%BF%E8%BF%9C%E6%9C%9B.jpg) | 已重置 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [潮汕](https://commons.wikimedia.org/wiki/File:South_Entrance%2C_Chaoshan_Railway_Station_20240610.jpg) | Jacky Cheung · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [潮阳](https://commons.wikimedia.org/wiki/File:Chaoyang_Railway_Station.jpg) | Baycrest · CC BY-SA 2.5 | [条款](https://creativecommons.org/licenses/by-sa/2.5) |
| [牙克石](https://commons.wikimedia.org/wiki/File:%E7%89%99%E5%85%8B%E7%9F%B3%E7%81%AB%E8%BD%A6%E7%AB%99.jpg) | HCCB3947 with 溪流清潺 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [珠海北](https://commons.wikimedia.org/wiki/File:Zhuhai_North_Railway_Station_exterior.JPG) | Joshua Lim/林孝勇 (Sky Harbor) · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [盘锦](https://commons.wikimedia.org/wiki/File:%E7%9B%98%E9%94%A6%E7%81%AB%E8%BD%A6%E7%AB%99_2013-11-06_06-17.jpg) | User:夜の猫 · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [石家庄北](https://commons.wikimedia.org/wiki/File:South_facede_of_Shijiazhuangbei_Railway_Station_20260319.jpg) | 1969社论 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [秦皇岛](https://commons.wikimedia.org/wiki/File:Qinhuangdao_Railway_Station_%2820240403115643%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [绍兴东](https://commons.wikimedia.org/wiki/File:Shaoxingdong_Zhan.jpg) | Yumeto · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [绍兴北](https://commons.wikimedia.org/wiki/File:Shaoxing_North_Railway_Station_2017.8.21.jpg) | Gmbsfd · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [绵阳](https://commons.wikimedia.org/wiki/File:Mianyang_Train_Station_2012.jpg) | Brian Dell · CC0 | [条款](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| [芜湖](https://commons.wikimedia.org/wiki/File:201705_Facade_of_Wuhu_Railway_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [芜湖南](https://commons.wikimedia.org/wiki/File:Wuhunan_Railway_Station_Facade_20260517_02.jpg) | 4084470 0.smil · CC BY 4.0 | [条款](https://creativecommons.org/licenses/by/4.0) |
| [苏州园区](https://commons.wikimedia.org/wiki/File:Suzhou_Industrial_Park_Railway_Station-20190331.jpg) | Shwangtianyuan · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [苏州新区](https://commons.wikimedia.org/wiki/File:201603_Facade_of_Suzhou_Xinqu_Railway_Station.JPG) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [荆州](https://commons.wikimedia.org/wiki/File:Jingzhou_Railway_Station_2014.04.20_07-54-17.jpg) | Zhangzhugang · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [菏泽东](https://commons.wikimedia.org/wiki/File:Heze_East_Railway_Station%2C_Dec_2025.jpg) | SSYoung · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [萍乡北](https://commons.wikimedia.org/wiki/File:Pingxiangbei_Railway_Station_20200218_110644.jpg) | Qa003qa003 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [虎门](https://commons.wikimedia.org/wiki/File:Aerial_View%2C_Humen_Railway_Station_20260221.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [蚌埠](https://commons.wikimedia.org/wiki/File:Bengbu_Railway_Station_20210815.jpg) | Xunwiki · CC0 | [条款](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| [衡水](https://commons.wikimedia.org/wiki/File:Hengshui_Railway_Station_20260906.jpg) | 1969社论 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [衡阳东](https://commons.wikimedia.org/wiki/File:Hengyangdong.jpg) | Dawidbernard · Public domain | 见原作页 |
| [襄阳](https://commons.wikimedia.org/wiki/File:Xiangyang_Railway_Station_2013.08.23_14-21-00.jpg) | Zhangzhugang · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [襄阳东](https://commons.wikimedia.org/wiki/File:Facade_%28South%29%2C_Xiangyangdong_Railway_Station_20260912-A.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [西安东](https://commons.wikimedia.org/wiki/File:Xiandong_train_station.jpg) | Casetractor41 · CC0 | [条款](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| [许昌东](https://commons.wikimedia.org/wiki/File:20240427_Xuchangdong_Railway_Station.jpg) | Windmemories · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [贵阳东](https://commons.wikimedia.org/wiki/File:201904_Guiyangdong_Railway_Station_at_night.jpg) | Jonashtand · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [贵阳北](https://commons.wikimedia.org/wiki/File:North_Guiyang_Railway_Station_2015.10.7.jpg) | Gmbsfd · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [赣州西](https://commons.wikimedia.org/wiki/File:Ganzhou_West_Railway_Station%2C_2021.jpg) | Antigng · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [运城北](https://commons.wikimedia.org/wiki/File:Yunchengbei_Railway_Station_20250502.jpg) | 1969社论 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [连云港](https://commons.wikimedia.org/wiki/File:Lianyungang_Railway_Station_20191031_130333_A.jpg) | David290 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [遵义](https://commons.wikimedia.org/wiki/File:Zunyi_Railway_Station_%2820180219153222%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [邢台](https://commons.wikimedia.org/wiki/File:Xingtai_station_at_the_end_of_2020.jpg) | Wcr1993 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [邢台东](https://commons.wikimedia.org/wiki/File:Xingtai_east_station_in_spring_2020.jpg) | Wcr1993 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [邯郸](https://commons.wikimedia.org/wiki/File:20250123-%E9%82%AF%E9%83%B8%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Saigyouji-Noriko · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [邯郸东](https://commons.wikimedia.org/wiki/File:Handandong_Railway_Station_2018-05-30_192321.jpg) | David290 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [郑州航空港](https://commons.wikimedia.org/wiki/File:20220715_Zhengzhou_Hangkonggang_Railway_Station_01.jpg) | Windmemories · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [郑州西](https://commons.wikimedia.org/wiki/File:Zhengzhou_West_%28Xi%29_Railway_Station_20170420.jpg) | RabbitMeow · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [郴州西](https://commons.wikimedia.org/wiki/File:Chenzhouweststation_outview.JPG) | Ricky36 · Public domain | 见原作页 |
| [铜仁南](https://commons.wikimedia.org/wiki/File:South_Tongren_Railway_Station_2016.1.30-1.jpg) | Gmbsfd · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [锦州南](https://commons.wikimedia.org/wiki/File:%E9%94%A6%E5%B7%9E%E5%8D%97%E7%AB%99.jpg) | EditQ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [镇江](https://commons.wikimedia.org/wiki/File:Zhenjiang_CRH_Railway_station.jpg) | 风之清扬 · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [长春西](https://commons.wikimedia.org/wiki/File:Changchunxi_Railway_Station%EF%BC%8820251120124055%EF%BC%89.jpg) | Fghjhj · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [长沙西](https://commons.wikimedia.org/wiki/File:201712_Changshaxi_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [长治东](https://commons.wikimedia.org/wiki/File:Changzhidong_Railway_Station_20250713.jpg) | 1969社论 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [阜阳西](https://commons.wikimedia.org/wiki/File:Fuyangxi_Railway_Station_20260905.jpg) | 1969社论 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [青岛西](https://commons.wikimedia.org/wiki/File:Qingdaoxi_Railway_Station.jpg) | Sprt98 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [韶关](https://commons.wikimedia.org/wiki/File:20251102_Shaoguan_Zhan.jpg) | Yumeto · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [韶关东](https://commons.wikimedia.org/wiki/File:Shaoguan_East_Railway_Station.jpg) | T88288 · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [马鞍山东](https://commons.wikimedia.org/wiki/File:Maanshan_East_Railway_Station.jpg) | Baycrest · CC BY-SA 2.5 | [条款](https://creativecommons.org/licenses/by-sa/2.5) |
| [鹤壁东](https://commons.wikimedia.org/wiki/File:Hebidong_Railway_Station_20250830.jpg) | 1969社论 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [黄山](https://commons.wikimedia.org/wiki/File:Huangshan_Railway_Station.jpg) | EditQ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |

## 0.14 新增资料

- 车站服务指南覆盖 40 个站点，其中 29 站收录寄存位置参考。新增的 28 个站点按 [TravelChinaGuide](https://www.travelchinaguide.com/china-trains/) 各站公开资料独立归纳，页面链接见应用内各站指引及 `guide13.js`。服务时段、费用、无障碍设施及开放情况须以现场为准。
- 车组重逢的涂装采用原创矢量示意图，未使用活动标志或来源站点图片。历史信息参考中国动车组的[冬奥主题 CR400BF-C-5162](https://www.china-emu.cn/Trains/Model/CR400BF-C-5162/)、[杭州亚运主题 CR400BF-Z-0524](https://www.china-emu.cn/Trains/Model/CR400BF-Z-0524/)、[CR400AF](https://www.china-emu.cn/Trains/Model/CR400AF-1/)、[CR400BF](https://www.china-emu.cn/Trains/Model/CR400BF-1/) 和 [CRH380A](https://www.china-emu.cn/Trains/Model/CRH380A/)。车次、车组和具体涂装可能随时间变化。
- 以下是新增的 49 张 Wikimedia Commons 车站缩略图，沿用来源站点生成的缩略图文件及各自原许可。每项保留原作品链接、作者与许可条款。标准版直接内置，轻量版的部分图片由离线补充包提供。

| 原作品 | 作者与许可 | 条款 |
| --- | --- | --- |
| [临潼](https://commons.wikimedia.org/wiki/File:%E4%B8%B4%E6%BD%BC%E7%AB%99%E6%96%B0%E7%AB%99%E6%88%BF.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [云梦东](https://commons.wikimedia.org/wiki/File:Facade%2C_Yunmengdong_Railway_Station_20260905.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [五府山](https://commons.wikimedia.org/wiki/File:Facade_of_Wufushan_Railway_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [伊图里河](https://commons.wikimedia.org/wiki/File:YITULIHE_Station_Building.jpg) | 昴星团 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [元谋西](https://commons.wikimedia.org/wiki/File:%E5%85%83%E8%B0%8B%E8%A5%BF%E7%AB%99_%E7%AB%99%E6%88%BF_2026-01-14.jpg) | Kcx36 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [光山](https://commons.wikimedia.org/wiki/File:%E5%85%89%E5%B1%B1%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [光泽](https://commons.wikimedia.org/wiki/File:201708_Station_building_of_Guangze_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [兰州新区](https://commons.wikimedia.org/wiki/File:%E5%85%B0%E5%B7%9E%E6%96%B0%E5%8C%BA%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [兰陵北](https://commons.wikimedia.org/wiki/File:%E5%85%B0%E9%99%B5%E5%8C%97%E7%AB%99%E7%AB%99%E6%88%BF%E5%8F%8A%E6%9C%88%E5%8F%B0.jpg) | Sprt98 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [兴城西](https://commons.wikimedia.org/wiki/File:%E5%85%B4%E5%9F%8E%E8%A5%BF%E7%AB%99%E7%AB%99%E5%89%8D%E5%B9%BF%E5%9C%BA.jpg) | The original uploader was HongKong-china110 at Chinese Wikipedia. · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [化州](https://commons.wikimedia.org/wiki/File:%E5%8C%96%E5%B7%9E%E7%AB%99%E7%AB%99%E6%88%BF_2.jpg) | Lhzss8 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [华容](https://commons.wikimedia.org/wiki/File:201906_Station_Building_of_Huarong_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [华山](https://commons.wikimedia.org/wiki/File:202309_Station_Building_of_Huashan.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [华山北](https://commons.wikimedia.org/wiki/File:202309_Station_Building_of_Huashanbei.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [南仇](https://commons.wikimedia.org/wiki/File:%E5%8D%97%E4%BB%87%E7%AB%99%E7%AB%99%E6%88%BF%EF%BC%882018%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [名山](https://commons.wikimedia.org/wiki/File:%E5%90%8D%E5%B1%B1%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [吴川](https://commons.wikimedia.org/wiki/File:%E5%90%B4%E5%B7%9D%E7%AB%99%E6%96%B0%E7%AB%99%E6%88%BF.jpg) | Lhzss8 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [咸宁北](https://commons.wikimedia.org/wiki/File:20250926-%E5%92%B8%E5%AE%81%E5%8C%97%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Saigyouji-Noriko · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [嘉善南](https://commons.wikimedia.org/wiki/File:Facade_of_Jiashannan_Railway_Station.JPG) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [嘉峪关](https://commons.wikimedia.org/wiki/File:%E5%98%89%E5%B3%AA%E5%85%B3%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [固始](https://commons.wikimedia.org/wiki/File:Main_building_of_Gushi_Railway_Station_in_2016.JPG) | Sinopitt · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [大同](https://commons.wikimedia.org/wiki/File:%E5%A4%A7%E5%90%8C%E7%AB%99%E7%AB%99%E6%88%BF20240330_02.jpg) | 西安兵马俑 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [大英东](https://commons.wikimedia.org/wiki/File:%E5%A4%A7%E8%8B%B1%E4%B8%9C%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [娄底](https://commons.wikimedia.org/wiki/File:%E6%B2%AA%E6%98%86%E9%93%81%E8%B7%AF%E5%A8%84%E5%BA%95%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [孟塬](https://commons.wikimedia.org/wiki/File:%E5%AD%9F%E5%A1%AC%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [宝华山](https://commons.wikimedia.org/wiki/File:201604_Facade_of_Baohuashan_Railway_Station.JPG) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [富阳西](https://commons.wikimedia.org/wiki/File:Main_Building_of_Fuyangxi_Railway_Station_%28Hangzhou%29_20241201.jpg) | 4084470 0.smil · CC BY 4.0 | [条款](https://creativecommons.org/licenses/by/4.0) |
| [岳阳](https://commons.wikimedia.org/wiki/File:20240720-%E5%B2%B3%E9%98%B3%E7%AB%99%E7%AB%99%E6%88%BF-%E6%AD%A3%E9%9D%A2.jpg) | Saigyouji-Noriko · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [巫山](https://commons.wikimedia.org/wiki/File:%E5%B7%AB%E5%B1%B1%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [广安南](https://commons.wikimedia.org/wiki/File:%E5%B9%BF%E5%AE%89%E5%8D%97%E7%AB%99%E7%AB%99%E6%88%BF%EF%BC%882020%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [广德](https://commons.wikimedia.org/wiki/File:Facade%2C_Guangde_Railway_Station_20260518-A.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [库车](https://commons.wikimedia.org/wiki/File:20240323_Facade_of_Kuche_Railway_Station_01.jpg) | Windmemories · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [开远南](https://commons.wikimedia.org/wiki/File:%E5%BC%80%E8%BF%9C%E5%8D%97%E7%AB%99_%E7%AB%99%E6%88%BF_2026-04-16_01.jpg) | Kcx36 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [德清西](https://commons.wikimedia.org/wiki/File:Facade_of_Deqingxi_Railway_Station.JPG) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [惠山](https://commons.wikimedia.org/wiki/File:201704_Facade_of_Huishan_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [扶余北](https://commons.wikimedia.org/wiki/File:%E6%89%B6%E4%BD%99%E5%8C%97%E7%AB%99%E7%AB%99%E6%88%BF%EF%BC%882023%E5%B9%B48%E6%9C%88%EF%BC%89.jpg) | Fghjhj · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [新化](https://commons.wikimedia.org/wiki/File:%E6%B2%AA%E6%98%86%E9%93%81%E8%B7%AF%E6%96%B0%E5%8C%96%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Carrilson · CC BY 4.0 | [条款](https://creativecommons.org/licenses/by/4.0) |
| [新化南](https://commons.wikimedia.org/wiki/File:%E6%96%B0%E5%8C%96%E5%8D%97%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Carrilson · CC BY 4.0 | [条款](https://creativecommons.org/licenses/by/4.0) |
| [新郑](https://commons.wikimedia.org/wiki/File:20231118_Station_Building_of_Xinzheng_Railway_Station.jpg) | Windmemories · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [暮云](https://commons.wikimedia.org/wiki/File:%E6%9A%AE%E4%BA%91%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Ninedyz · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [朋普](https://commons.wikimedia.org/wiki/File:%E6%9C%8B%E6%99%AE%E7%AB%99%E7%AB%99%E6%88%BF_2026-04-14.jpg) | Kcx36 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [枝江北](https://commons.wikimedia.org/wiki/File:%E6%9E%9D%E6%B1%9F%E5%8C%97%E7%AB%99%E7%AB%99%E6%88%BF%EF%BC%882025%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [桐乡](https://commons.wikimedia.org/wiki/File:Facade_of_Tongxiang_Railway_Station.JPG) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [歙县](https://commons.wikimedia.org/wiki/File:201601%E6%AD%99%E5%8E%BF%E7%AB%99%E7%AB%99%E6%88%BFShexian_Station.JPG) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [永康南](https://commons.wikimedia.org/wiki/File:201606_Facade_of_Yongkangnan_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [江津北](https://commons.wikimedia.org/wiki/File:CR%E6%B1%9F%E6%B4%A5%E5%8C%97_%E7%AB%99%E6%88%BF.jpg) | 重庆轨交18 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [江都](https://commons.wikimedia.org/wiki/File:Station_Building_of_Jiangdu_Railway_Station_%2820250210%29.jpg) | YitsunChu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [沁县](https://commons.wikimedia.org/wiki/File:%E6%B2%81%E5%8E%BF%E7%AB%99%E7%AB%99%E6%88%BF_01.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [海宁西](https://commons.wikimedia.org/wiki/File:Hainingxi_Railway_Station_Main_Building_in_Jiaxing%2C_Zhengjiang%2C_China_20250322.jpg) | 4084470 0.smil · CC BY 4.0 | [条款](https://creativecommons.org/licenses/by/4.0) |

## 0.15 新增资料

- 动车组家族、速度、编组、长宽高和部分轮对及动力参数依据[中国动车组](https://www.china-emu.cn/Trains/Model/)各车型公开条目独立整理。`fleet15.js` 内的尺寸表按 `catalog.js` 对应条目序号索引，应用内“参数依据”逐条链接原资料。技术参数受车辆批次与资料口径影响。三维外形、玻璃、涂装和背景均为程序化原创示意，不使用原站照片作模型贴图。实拍对照继续沿用前文图片的署名及许可。
- 接送会合卡沿用 `guide13.js` 的 [TravelChinaGuide](https://www.travelchinaguide.com/china-trains/) 车站公开资料摘要，约定地点由使用者填写。到站时间以车次查询页标注的数据来源为准。
- 以下 178 项为新增的 Wikimedia Commons 车站相关缩略图。原文件沿用来源站点生成的小尺寸版本，未修改图像内容，各自按下表列示的原许可分发。图中地点及建筑形态对应拍摄时的状态。点击作品链接可核对完整文件名、作者和版本信息。

| 原作品 | 作者与许可 | 条款 |
| --- | --- | --- |
| [一面坡](https://commons.wikimedia.org/wiki/File:Yiampo_Railway_station.jpg) | Prcshaw · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [七台河西](https://commons.wikimedia.org/wiki/File:Qitaihexi_Railway_Station%EF%BC%8820250630110540%EF%BC%89.jpg) | Fghjhj · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [万乐](https://commons.wikimedia.org/wiki/File:%E4%B8%87%E4%B9%90%E7%AB%99%EF%BC%882023%E5%B9%B44%E6%9C%88%EF%BC%89.jpg) | Fghjhj · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [万宁](https://commons.wikimedia.org/wiki/File:Wanning_Railway_Station_20150501_105206.jpg) | Qa003qa003 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [万州](https://commons.wikimedia.org/wiki/File:%E4%B8%87%E5%B7%9E%E7%81%AB%E8%BD%A6%E7%AB%99_-_panoramio.jpg) | 图片上传者：吴显胜（China） · CC BY 3.0 | [条款](https://creativecommons.org/licenses/by/3.0) |
| [三元区](https://commons.wikimedia.org/wiki/File:Sanyuanqu_Railway_Station.jpg) | Yangxu76758564 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [三十家](https://commons.wikimedia.org/wiki/File:CR_Sanshijia_Station.JPG) | SFSQ2012 · CC BY 3.0 | [条款](https://creativecommons.org/licenses/by/3.0) |
| [三家店](https://commons.wikimedia.org/wiki/File:Sanjiadian_Railway_Station_%2820171104143841%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [三明](https://commons.wikimedia.org/wiki/File:Sanming_Railway_Station.jpg) | Yangxu76758564 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [三明北](https://commons.wikimedia.org/wiki/File:201906_Sanmingbei_Railway_Station_01.jpg) | SCJiang · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [三星堆](https://commons.wikimedia.org/wiki/File:Sanxingdui_Railway_Station%2C_December_2024%2C_06.jpg) | Underbar dk · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [三水](https://commons.wikimedia.org/wiki/File:Sanshui_Station.jpg) | Pkkj · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [三水南](https://commons.wikimedia.org/wiki/File:Sanshui_South_Railway_Station.jpg) | Baycrest · CC BY-SA 2.5 | [条款](https://creativecommons.org/licenses/by-sa/2.5) |
| [三江南](https://commons.wikimedia.org/wiki/File:Sanjiangnan_Railway_Station_%282%29.jpg) | Oh nogo · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [三都县](https://commons.wikimedia.org/wiki/File:Sanduxian_Railway_Station.jpg) | Flying horse love · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [三门峡南](https://commons.wikimedia.org/wiki/File:Plaza%2C_Sanmenxia_South_Railway_Station_-_panoramio.jpg) | fading · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [下城子](https://commons.wikimedia.org/wiki/File:Xiachengzi_Railway_Station.jpg) | xue siyang (df45086) · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [下花园北](https://commons.wikimedia.org/wiki/File:Xiahuayuanbei_Railway_Station_20240504.jpg) | Vikarna · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [东乡](https://commons.wikimedia.org/wiki/File:201612_Dongxiang_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [东兴市](https://commons.wikimedia.org/wiki/File:Dongxingshi_Railway_Station_%2820240220144751%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [东台](https://commons.wikimedia.org/wiki/File:202106_Dongtai_Railway_Station.jpg) | Miqieer · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [东方](https://commons.wikimedia.org/wiki/File:Dongfang%28Hainan%29_Railway_Station.jpg) | Himuka tachibana · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [东方红](https://commons.wikimedia.org/wiki/File:Dongfanghong_Railway_Station.jpg) | Jimmy Xu · CC BY-SA 2.0 | [条款](https://creativecommons.org/licenses/by-sa/2.0) |
| [东海](https://commons.wikimedia.org/wiki/File:%E4%B8%9C%E6%B5%B7%E7%AB%99_-_panoramio.jpg) | TowerCard · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [东港北](https://commons.wikimedia.org/wiki/File:Donggang_North_Station_on_Dandong-Dalian_Railway.JPG) | Yoshi Canopus · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [东花园北](https://commons.wikimedia.org/wiki/File:Donghuayuanbei_Railway_Station_%2820250110125626%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [东莞西](https://commons.wikimedia.org/wiki/File:%E4%B8%9C%E8%8E%9E%E8%A5%BF%E7%AB%99%E7%AB%99%E6%88%BF_20200728_102734.jpg) | David290 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [东营](https://commons.wikimedia.org/wiki/File:Dongying_Railway_Station.jpg) | Arnie97 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [个旧](https://commons.wikimedia.org/wiki/File:%E4%B8%AA%E6%97%A7%E7%AB%99_-_2023-08-12_03.jpg) | 瑞丽江的河水 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [中华门](https://commons.wikimedia.org/wiki/File:%E4%B8%AD%E5%8D%8E%E9%97%A8%E8%BD%A6%E7%AB%99%E5%A4%96%E6%99%AF.JPG) | AddisWang · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [中卫](https://commons.wikimedia.org/wiki/File:%E4%B8%AD%E5%8D%AB%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [中卫南](https://commons.wikimedia.org/wiki/File:Zhongweinan_Railway_Station_In_Sunset.jpg) | Tianzetong121 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [中牟](https://commons.wikimedia.org/wiki/File:Zhongmu_Railway_Station_20201016.jpg) | Windmemories · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [丰城东](https://commons.wikimedia.org/wiki/File:Fengchengdong_Railway_Station_20190807_182716.jpg) | Qa003qa003 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [丰镇](https://commons.wikimedia.org/wiki/File:Fengzhen_Railway_Station_20250501.jpg) | 1969社论 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [丰镇北](https://commons.wikimedia.org/wiki/File:Fengzhenbei_Railway_Station_20250501.jpg) | 1969社论 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [临江](https://commons.wikimedia.org/wiki/File:%E5%B7%A1%E9%81%93%E5%B7%A5%E5%87%BA%E5%93%81_Photo_by_Xundaogong_%E4%B8%B4%E6%B1%9F%E7%AB%99_-_panoramio_%282%29.jpg) | xue siyang (df45086) · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [临沂](https://commons.wikimedia.org/wiki/File:Facade%2C_Linyi_Railway_Station_20260502.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [临沂东](https://commons.wikimedia.org/wiki/File:Linyidong_Railway_Station.jpg) | Sprt98 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [临河](https://commons.wikimedia.org/wiki/File:Linhe_railway_station_2019.jpg) | Xinxi09 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [临泽南](https://commons.wikimedia.org/wiki/File:%E5%85%B0%E6%96%B0%E5%AE%A2%E4%B8%93%E4%B8%B4%E6%B3%BD%E5%8D%97%E7%AB%99_02.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [临海](https://commons.wikimedia.org/wiki/File:20231222_Linhai_Zhan%2C_Linhai.jpg) | Yumeto · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [临清](https://commons.wikimedia.org/wiki/File:Linqing_Railway_Station_20251218.jpg) | 1969社论 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [临湘](https://commons.wikimedia.org/wiki/File:201906_Linxiang_Railway_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [临西](https://commons.wikimedia.org/wiki/File:Linxi_Railway_Station_20231001-B.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [临颍](https://commons.wikimedia.org/wiki/File:20240818_Linying_Railway_Station_01.jpg) | Windmemories · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [丹凤](https://commons.wikimedia.org/wiki/File:%E5%AE%81%E8%A5%BF%E9%93%81%E8%B7%AF%E4%B8%B9%E5%87%A4%E7%AB%99.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [丹霞山](https://commons.wikimedia.org/wiki/File:DANXIASHAN_ZHAN.jpg) | -yurismartass · CC BY 4.0 | [条款](https://creativecommons.org/licenses/by/4.0) |
| [丽水](https://commons.wikimedia.org/wiki/File:201701_Lishui_Railway_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [乌兰](https://commons.wikimedia.org/wiki/File:%E4%B9%8C%E5%85%B0%E7%AB%99%E7%AB%99%E6%88%BF%EF%BC%882020%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [乌兰察布](https://commons.wikimedia.org/wiki/File:Ulanqab_Railway_Station_%2820171007170935%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [乌兰浩特](https://commons.wikimedia.org/wiki/File:Exterior_%28E%29%2C_Ulanhot_Railway_Station_20250406.jpg) | Genius DING · CC BY 4.0 | [条款](https://creativecommons.org/licenses/by/4.0) |
| [乌尔旗汗](https://commons.wikimedia.org/wiki/File:Wuerqihan_Railway_Station.jpg) | Prcshaw · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [乌海西](https://commons.wikimedia.org/wiki/File:Wuhaixi_Railway_Station_%2820060422095342%29.jpg) | Yaohua2000 · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0/) |
| [乌西](https://commons.wikimedia.org/wiki/File:%E4%B9%8C%E9%B2%81%E6%9C%A8%E9%BD%90.%E7%81%AB%E8%BD%A6%E8%A5%BF%E7%AB%99_China_Xinjiang_Urumqi_Welcome_you_to_tour_t_-_panoramio.jpg) | jun jin luo · CC BY 3.0 | [条款](https://creativecommons.org/licenses/by/3.0) |
| [乐平市](https://commons.wikimedia.org/wiki/File:201612_Lepingshi_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [乐清](https://commons.wikimedia.org/wiki/File:%E4%B9%90%E6%B8%85%E5%8A%A8%E8%BD%A6%E7%AB%99_-_panoramio.jpg) | 江上清风1961 · CC BY 3.0 | [条款](https://creativecommons.org/licenses/by/3.0) |
| [乔庄东](https://commons.wikimedia.org/wiki/File:Qiaozhuangdong_Railway_Station_%2820190710173811%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [九华山](https://commons.wikimedia.org/wiki/File:Jiuhuashan_Railway_Station_20240330.jpg) | Likekart · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [九台南](https://commons.wikimedia.org/wiki/File:Jiutainan_Station.JPG) | SS90085 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [二连](https://commons.wikimedia.org/wiki/File:%E4%BA%8C%E8%BF%9E%E7%AB%99.jpg) | 三猎 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [云南驿](https://commons.wikimedia.org/wiki/File:%E4%BA%91%E5%8D%97%E9%A9%BF%E7%AB%99_2024-01-11.jpg) | Kcx36 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [云阳](https://commons.wikimedia.org/wiki/File:Yunyang_Railway_Station.jpg) | STW932 · CC0 | [条款](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| [五河](https://commons.wikimedia.org/wiki/File:%E9%9B%AA%E4%B8%AD%E4%BA%94%E6%B2%B3%E7%AB%99.jpg) | 田园上的诗人 · CC BY 4.0 | [条款](https://creativecommons.org/licenses/by/4.0) |
| [五龙背](https://commons.wikimedia.org/wiki/File:Wulongbei_Railway_Station.jpg) | LNDDYL · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [井店](https://commons.wikimedia.org/wiki/File:Jingdian_Railway_Station_20250704.jpg) | 1969社论 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [亚布力](https://commons.wikimedia.org/wiki/File:Yabuli_railway_station.jpg) | Prcshaw · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [亚龙湾](https://commons.wikimedia.org/wiki/File:Yalongwan_Railway_Station_20150328_185805.jpg) | Qa003qa003 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [亦庄](https://commons.wikimedia.org/wiki/File:Yizhuang_Railway_Station_%2820240925122557%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [京山](https://commons.wikimedia.org/wiki/File:Jingshan_Railway_Station_20140831_171807.jpg) | Qa003qa003 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [亳州](https://commons.wikimedia.org/wiki/File:Bozhou_Railway_Station_%2854488765713%29.jpg) | Jeremy Thompson · CC BY 2.0 | [条款](https://creativecommons.org/licenses/by/2.0) |
| [保山](https://commons.wikimedia.org/wiki/File:%E4%BF%9D%E5%B1%B1%E7%AB%99%E7%AB%99%E6%88%BF_2025-11-01_01.jpg) | Kcx36 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [全椒](https://commons.wikimedia.org/wiki/File:%E5%85%A8%E6%A4%92%E7%AB%99%E7%AB%99%E6%88%BF20250405_02.jpg) | 西安兵马俑 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [公主岭](https://commons.wikimedia.org/wiki/File:%E5%85%AC%E4%B8%BB%E5%B2%AD%E7%AB%99%E5%89%8D%E7%81%AB%E8%BD%A6%E7%AB%993.jpg) | 大唐的记忆 · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [六盘水](https://commons.wikimedia.org/wiki/File:%E5%85%AD%E7%9B%98%E6%B0%B4%E7%AB%99%E6%96%B0%E7%AB%99%E6%88%BF%EF%BC%882017%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [冷水江东](https://commons.wikimedia.org/wiki/File:%E5%86%B7%E6%B0%B4%E6%B1%9F%E4%B8%9C%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Carrilson · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [南阳寨](https://commons.wikimedia.org/wiki/File:The_station_building_of_Nanyangzhai_Railway_Station_29_Oct_2018.jpg) | Windmemories · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [双牌](https://commons.wikimedia.org/wiki/File:SHUANG_PAI_RAILWAY_STATION_BUILDING.jpg) | -yurismartass · CC BY 4.0 | [条款](https://creativecommons.org/licenses/by/4.0) |
| [句容西](https://commons.wikimedia.org/wiki/File:%E5%8F%A5%E5%AE%B9%E8%A5%BF%E7%AB%99%E7%AB%99%E6%88%BF.jpeg) | 章彦博 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [和村](https://commons.wikimedia.org/wiki/File:%E5%92%8C%E6%9D%91%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [嘉善](https://commons.wikimedia.org/wiki/File:201605_Facade_of_Jiashan_Railway_Station.JPG) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [塘沽](https://commons.wikimedia.org/wiki/File:South_Building_of_Tanggu_Railway_Station_20260411.jpg) | 1969社论 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [大旺](https://commons.wikimedia.org/wiki/File:CR_GZ_Dawang_Sta_building.jpg) | Wahsaw · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [大明湖](https://commons.wikimedia.org/wiki/File:Facade%2C_Daminghu_Railway_Station_20260503.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [宁武](https://commons.wikimedia.org/wiki/File:%E5%AE%81%E6%AD%A6%E7%AB%99%E7%AB%99%E6%88%BF%E7%AB%99%E5%89%8D%E5%B9%BF%E5%9C%BA%E4%BE%A7%EF%BC%882020%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [安亭西](https://commons.wikimedia.org/wiki/File:Facade%2C_Antingxi_Railway_Station_20260515.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [宜昌](https://commons.wikimedia.org/wiki/File:Yichang-train-station-facade-4775.jpg) | User:Vmenkov · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [峨眉](https://commons.wikimedia.org/wiki/File:Station_Building%2C_Emei_Station%2C_Emei-Guangtong_Railway_%26_Chengdu-Guiyang_HSR.jpg) | 来斤小仓鼠吧 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [嵊州新昌](https://commons.wikimedia.org/wiki/File:202403_Shengzhou_Xinchang_Railway_Station_Buildings.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [巍山](https://commons.wikimedia.org/wiki/File:%E5%B7%8D%E5%B1%B1%E7%AB%99_%E7%AB%99%E6%88%BF_2026-05-20_01.jpg) | Kcx36 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [巴中](https://commons.wikimedia.org/wiki/File:CR%E5%B7%B4%E4%B8%AD_%E7%AB%99%E6%88%BF.jpg) | 重庆轨交18 · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [常庄](https://commons.wikimedia.org/wiki/File:%E5%B8%B8%E5%BA%84%E7%AB%99%E7%AB%99%E6%88%BF2%EF%BC%882018%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [常德](https://commons.wikimedia.org/wiki/File:New.Changde.Railway.Station.South.Station.Building.jpg) | AdeZoet · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [平潭](https://commons.wikimedia.org/wiki/File:Building_of_Pingtan_Railway_Station_20260803.jpg) | 梦夕琳 · CC0 | [条款](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| [广水](https://commons.wikimedia.org/wiki/File:%E5%B9%BF%E6%B0%B4%E8%BD%A6%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Saigoujinoriko · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [广通北](https://commons.wikimedia.org/wiki/File:%E5%B9%BF%E9%80%9A%E5%8C%97%E7%AB%99%E7%AB%99%E6%88%BF_2025-06-28_02.jpg) | Kcx36 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [庄桥](https://commons.wikimedia.org/wiki/File:Front_view_of_Zhuangqiao_Railway_Station.jpg) | Siyuwj · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [廊坊北](https://commons.wikimedia.org/wiki/File:South_facade_of_Langfangbei_Railway_Station_%2820260421141110%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [彭城](https://commons.wikimedia.org/wiki/File:%E5%BD%AD%E5%9F%8E%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [怀安](https://commons.wikimedia.org/wiki/File:%E6%80%80%E5%AE%89%E7%AB%99%E7%AB%99%E6%88%BF%E6%AD%A3%E9%9D%A2.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [晏城](https://commons.wikimedia.org/wiki/File:Building_of_Yancheng_Railway_Station_20250917.jpg) | Steven Sun · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [普雄](https://commons.wikimedia.org/wiki/File:202309_Station_Building_of_Puxiong.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [曲阜](https://commons.wikimedia.org/wiki/File:Facade%2C_Qufu_Railway_Station_20260502.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [朝阳南](https://commons.wikimedia.org/wiki/File:The_Chaoyang_South_Railway_Station_building_photographed_at_night.jpg) | Cake2004 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [枝城](https://commons.wikimedia.org/wiki/File:%E6%9E%9D%E5%9F%8E%E7%AB%99%E7%AB%99%E6%88%BF%EF%BC%882025%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [桐庐](https://commons.wikimedia.org/wiki/File:%E6%A1%90%E5%BA%90%E7%AB%99%E7%AB%99%E6%88%BF20240517_01.jpg) | 西安兵马俑 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [楚雄](https://commons.wikimedia.org/wiki/File:%E6%A5%9A%E9%9B%84%E7%AB%99_%E7%AB%99%E6%88%BF_2026-11-06_01.jpg) | Kcx36 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [武功](https://commons.wikimedia.org/wiki/File:%E6%AD%A6%E5%8A%9F%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [武威东](https://commons.wikimedia.org/wiki/File:%E6%AD%A6%E5%A8%81%E4%B8%9C%E7%AB%99%E7%AB%99%E5%89%8D%E5%B9%BF%E5%9C%BA.jpg) | Snhhh · CC BY 4.0 | [条款](https://creativecommons.org/licenses/by/4.0) |
| [水洋](https://commons.wikimedia.org/wiki/File:%E6%B0%B4%E6%B4%8B%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [江华](https://commons.wikimedia.org/wiki/File:STATION_BUILDING_OF_JIANG_HUA_RAILWAY_STATION.jpg) | -yurismartass · CC BY 4.0 | [条款](https://creativecommons.org/licenses/by/4.0) |
| [江宁西](https://commons.wikimedia.org/wiki/File:Jiangningxi_Railway_Station_Facade_20260516.jpg) | 4084470 0.smil · CC BY 4.0 | [条款](https://creativecommons.org/licenses/by/4.0) |
| [江永](https://commons.wikimedia.org/wiki/File:%E6%B1%9F%E6%B0%B8%E7%AB%99%E7%AB%99%E6%88%BF%EF%BC%882023%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [泉州东](https://commons.wikimedia.org/wiki/File:%E6%B3%89%E5%B7%9E%E4%B8%9C%E7%AB%99%E7%AB%99%E5%89%8D.jpg) | Renxuanhong319 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [泊头](https://commons.wikimedia.org/wiki/File:Botou_Front_2022.jpg) | Bs2010beta · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [淮南东](https://commons.wikimedia.org/wiki/File:201705_Facade_of_Huainandong_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [温岭](https://commons.wikimedia.org/wiki/File:202403_Station_Building_of_Wenling_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [满归](https://commons.wikimedia.org/wiki/File:MANGUI_Station_Building.jpg) | 昴星团 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [焦作](https://commons.wikimedia.org/wiki/File:20230331_South_station_building_of_Jiaozuo_Railway_Station.jpg) | Windmemories · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [燕家庄](https://commons.wikimedia.org/wiki/File:%E7%87%95%E5%AE%B6%E5%BA%84%E7%AB%99%E7%AB%99%E6%88%BF%EF%BC%882018%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [犀浦东](https://commons.wikimedia.org/wiki/File:%E7%8A%80%E6%B5%A6%E4%B8%9C%E7%AB%99%E7%AB%99%E6%88%BF%E5%A4%96%E8%A7%82%EF%BC%882017%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [狮山](https://commons.wikimedia.org/wiki/File:CR_GZ_Shishan_Sta_building_1.jpg) | Wahsaw · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [狮山北](https://commons.wikimedia.org/wiki/File:CR_GZ_frontage_of_Shishanbei_Sta_2.jpg) | Wahsaw · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [玉山南](https://commons.wikimedia.org/wiki/File:201507_Facade_of_Yushannan_Railway_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [玉环](https://commons.wikimedia.org/wiki/File:Yuhuan_Railway_Station_Facade_20260822.jpg) | 4084470 0.smil · CC BY 4.0 | [条款](https://creativecommons.org/licenses/by/4.0) |
| [白银西](https://commons.wikimedia.org/wiki/File:%E7%99%BD%E9%93%B6%E8%A5%BF%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [石林西](https://commons.wikimedia.org/wiki/File:%E7%9F%B3%E6%9E%97%E8%A5%BF%E7%AB%99_-_%E7%AB%99%E6%88%BF%E8%88%AA%E6%8B%8D_-_2024-05-24.jpg) | 瑞丽江的河水 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [石门县北](https://commons.wikimedia.org/wiki/File:%E7%9F%B3%E9%97%A8%E5%8E%BF%E5%8C%97%E7%AB%99%E7%AB%99%E6%88%BF%EF%BC%882025%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [神头](https://commons.wikimedia.org/wiki/File:%E7%A5%9E%E5%A4%B4%E7%AB%99%E7%AB%99%E6%88%BF%E7%AB%99%E5%89%8D%E5%B9%BF%E5%9C%BA%E4%BE%A7%EF%BC%882020%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [神池](https://commons.wikimedia.org/wiki/File:%E5%AE%81%E5%B2%A2%E9%93%81%E8%B7%AF%E7%A5%9E%E6%B1%A0%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [绩溪北](https://commons.wikimedia.org/wiki/File:201901_Station_Building_of_Jixibei.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [耀州](https://commons.wikimedia.org/wiki/File:%E5%92%B8%E9%93%9C%E9%93%81%E8%B7%AF%E8%80%80%E5%B7%9E%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [耒阳](https://commons.wikimedia.org/wiki/File:%E8%80%92%E9%98%B3%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [花山镇](https://commons.wikimedia.org/wiki/File:Main_Building%2C_Huashanzhen_Railway_Station_20210205.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [莆田](https://commons.wikimedia.org/wiki/File:%E8%8E%86%E7%94%B0%E7%AB%99%E7%AB%99%E6%88%BF%282016.8%29.jpg) | SCJiang · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [营山](https://commons.wikimedia.org/wiki/File:%E8%90%A5%E5%B1%B1%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [蒲江](https://commons.wikimedia.org/wiki/File:%E8%92%B2%E6%B1%9F%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [蓬溪](https://commons.wikimedia.org/wiki/File:%E8%93%AC%E6%BA%AA%E7%AB%99%E8%80%81%E7%AB%99%E6%88%BF%EF%BC%882018%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [蔡家坡](https://commons.wikimedia.org/wiki/File:%E8%94%A1%E5%AE%B6%E5%9D%A1%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [蔺家楼](https://commons.wikimedia.org/wiki/File:%E8%94%BA%E5%AE%B6%E6%A5%BC%E7%AB%99%E7%AB%99%E6%88%BF%EF%BC%882018%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [藁城](https://commons.wikimedia.org/wiki/File:%E8%97%81%E5%9F%8E%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Belinsky · CC BY-SA 3.0 | [条款](https://creativecommons.org/licenses/by-sa/3.0) |
| [蛟河](https://commons.wikimedia.org/wiki/File:Jiaohe_Railway_Station%2C_Building_and_Front_Square.jpg) | 斐愚 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [衢州](https://commons.wikimedia.org/wiki/File:201901_Station_Building_of_Quzhou.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [襄垣](https://commons.wikimedia.org/wiki/File:%E8%A5%84%E5%9E%A3%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [襄州](https://commons.wikimedia.org/wiki/File:Facade%2C_Xiangzhou_Railway_Station_20260905.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [西安西](https://commons.wikimedia.org/wiki/File:%E8%A5%BF%E5%92%B8%E6%96%B0%E5%8C%BA_%E9%98%BF%E6%88%BF%E5%AE%AB%E7%AB%99%E7%AB%99%E5%89%8D%E5%8F%8A%E5%B9%BF%E5%9C%BA_06.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [西昌西](https://commons.wikimedia.org/wiki/File:Station_building%2C_Xichangxi_Station%2C_Chengdu-Kunming_Railway_New_Line.jpg) | 来斤小仓鼠吧 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [西来](https://commons.wikimedia.org/wiki/File:%E8%A5%BF%E6%9D%A5%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [角美](https://commons.wikimedia.org/wiki/File:201508_Facades_of_Jiaomei_Railway_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [贵安](https://commons.wikimedia.org/wiki/File:Front_View_of_Guian_Railway_Station%2C_East_Square.jpg) | SunLong2002 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [贾鲁河](https://commons.wikimedia.org/wiki/File:20220708_South_Facade_of_Jialuhe_Railway_Station_03.jpg) | Windmemories · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [赤峰](https://commons.wikimedia.org/wiki/File:West_facade_of_Chifeng_Railway_Station_%2820240430160523%29.jpg) | N509FZ · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [赤峰南](https://commons.wikimedia.org/wiki/File:%E8%B5%A4%E5%B3%B0%E5%8D%97%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | HCCB3947 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [路口铺](https://commons.wikimedia.org/wiki/File:201906_Station_Building_of_Lukoupu_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [达州](https://commons.wikimedia.org/wiki/File:%E8%BE%BE%E5%B7%9E%E7%AB%99%E7%AB%99%E6%88%BF%E4%B8%8E%E7%AB%99%E5%89%8D%E5%B9%BF%E5%9C%BA%EF%BC%882018%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [通榆](https://commons.wikimedia.org/wiki/File:%E7%AB%99%E5%89%8D%E5%B9%BF%E5%9C%BA_-_Railway_Station_Square_-_2010.10_-_panoramio.jpg) | rheins · CC BY 3.0 | [条款](https://creativecommons.org/licenses/by/3.0) |
| [遂宁](https://commons.wikimedia.org/wiki/File:%E9%81%82%E5%AE%81%E7%AB%99%E7%AB%99%E6%88%BF%EF%BC%882017%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [邵武](https://commons.wikimedia.org/wiki/File:201708_Station_building_of_Shaowu.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [郫县](https://commons.wikimedia.org/wiki/File:%E9%83%AB%E5%8E%BF%E7%AB%99%E7%AB%99%E6%88%BF%EF%BC%882016%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [鄂尔多斯](https://commons.wikimedia.org/wiki/File:%E5%8C%85%E8%A5%BF%E9%93%81%E8%B7%AF%E9%84%82%E5%B0%94%E5%A4%9A%E6%96%AF%E7%AB%99%E7%AB%99%E6%88%BF_02.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [鄱阳北](https://commons.wikimedia.org/wiki/File:201901_Station_Building_of_Poyang.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [野三坡](https://commons.wikimedia.org/wiki/File:%E9%87%8E%E4%B8%89%E5%9D%A1%E7%AB%99%E7%AB%99%E6%88%BF%E5%86%85%E4%BE%A7.jpg) | Antigng · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [金昌](https://commons.wikimedia.org/wiki/File:%E9%87%91%E6%98%8C%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [金普](https://commons.wikimedia.org/wiki/File:%E9%87%91%E6%99%AE%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Wabrinshkoze · CC BY 4.0 | [条款](https://creativecommons.org/licenses/by/4.0) |
| [阳宗](https://commons.wikimedia.org/wiki/File:%E9%98%B3%E5%AE%97%E7%AB%99_%E7%AB%99%E6%88%BF_2026-08-08_02.jpg) | Kcx36 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [阳平关](https://commons.wikimedia.org/wiki/File:%E9%98%B3%E5%B9%B3%E5%85%B3%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [阳曲](https://commons.wikimedia.org/wiki/File:%E9%98%B3%E6%9B%B2%E7%AB%99%E7%AB%99%E6%88%BF%E7%AB%99%E5%89%8D%E5%B9%BF%E5%9C%BA%E4%BE%A7%EF%BC%882020%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [阳澄湖](https://commons.wikimedia.org/wiki/File:Facades_of_Yangchenghu_Railway_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [阳邑](https://commons.wikimedia.org/wiki/File:%E9%98%B3%E9%82%91%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [青州市北](https://commons.wikimedia.org/wiki/File:Facade%2C_Qingzhoushibei_Railway_Station_20260504.jpg) | Tim Wu · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [青莲](https://commons.wikimedia.org/wiki/File:%E9%9D%92%E8%8E%B2%E7%AB%99%E7%AB%99%E6%88%BF%E6%AD%A3%E9%9D%A2.jpg) | 来斤小仓鼠吧 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [韶山](https://commons.wikimedia.org/wiki/File:%E9%9F%B6%E5%B1%B1%E7%AB%99%E7%AB%99%E6%88%BF%E4%B8%8E%E4%B8%BB%E5%B8%AD%E7%94%BB%E5%83%8F_02.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [高陵](https://commons.wikimedia.org/wiki/File:%E9%AB%98%E9%99%B5_%E5%BB%BA%E8%AE%BE%E4%B8%AD%E7%9A%84%E8%A5%BF%E5%BB%B6%E9%AB%98%E9%93%81%E9%AB%98%E9%99%B5%E7%AB%99%E7%AB%99%E6%88%BF.jpg) | Liuxingy · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [鹰潭](https://commons.wikimedia.org/wiki/File:201601_Facade_of_Yingtan_Railway_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [鹰潭北](https://commons.wikimedia.org/wiki/File:201502_Facade_of_Yingtanbei_Railway_Station.jpg) | MNXANL · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [黄羊滩](https://commons.wikimedia.org/wiki/File:%E9%BB%84%E7%BE%8A%E6%BB%A9%E7%AB%99%E7%AB%99%E6%88%BF%EF%BC%882017%EF%BC%89.jpg) | BMSBridge · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [黎城](https://commons.wikimedia.org/wiki/File:The_Station_Building_of_Licheng_Railway_Station%2C_Shanxi%2C_China_202402.jpg) | Kmchang28 · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |
| [黑河](https://commons.wikimedia.org/wiki/File:%E9%BB%91%E6%B2%B3%E7%AB%99%E6%96%B0%E7%AB%99%E6%88%BF%EF%BC%882025.10%EF%BC%89.jpg) | VentiHEK · CC BY-SA 4.0 | [条款](https://creativecommons.org/licenses/by-sa/4.0) |

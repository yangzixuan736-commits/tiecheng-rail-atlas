# 数据与素材许可

原创程序和界面由杨子木以 MIT 许可发布。以下数据与素材保留各自的归属和许可。

## 地图

铁路线路、地理坐标与车站来自 © OpenStreetMap contributors。通过 HDX 的 CHN、HKG、MAC、TWN 铁路快照分区、量化、抽稀并生成总览图。加工后的铁路数据库在本仓库中按 ODbL 1.0 提供，见 network.js、layers.js，以及 daybook.js、stationbook.js、services.js 中对应的 OSM 数据。京沪高铁走向使用 OSM relation 356778。

[OSM 版权](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) · [HDX](https://data.humdata.org/dataset/hotosm_chn_railways) · [京沪高铁](https://www.openstreetmap.org/relation/356778)

地图轮廓从 Natural Earth 1:50m Admin 1 和 Admin 0 数据选择并转换。Natural Earth 将底图数据置于公有领域。[Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/)

铁路地球使用 Natural Earth 1:50m 数据生成概化陆地轮廓，铁路轨迹来自上述 OpenStreetMap 数据。历史时间轴以代表性事件及沿途节点示意线路演变，工程介绍和青藏铁路海拔趋势附有资料提示。图中地标等距排列，不代表实际间距。

京广高铁轨迹由 HDX 中国铁路快照中的 OSM 轨道整理而成，见 `daybook.js` 的 `jingguangTrack08`。已收录保定东至正定机场、高邑西至邢台东、安阳东至明港东、武汉至广州南四段。缺少轨迹的区段留空。上述 OSM 衍生数据库适用 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)，署名 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)。

## 地图和旅途工具

- 全国计划来自 [wensimehrp (Jeremy Gao) · Chinese Railway GTFS](https://github.com/wensimehrp/chinese-railway-gtfs/releases/tag/gtfs-20261214-231133)，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用。上游时刻通过 RailGo-Parser 获取。提取五张表、压缩字段、整理跨午夜停靠并建立运行日和车站索引。坐标含 OSM 数据和推算点，详见 [来源、许可和复现说明](tools/national10/README.md)。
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

2026 年 12 月 12 日整理，12 月 15 日补充按需缩略图元数据。共收录 2,081 个铁路车站的图片来源链接，其中 90 站附有可离线查看的缩略图，覆盖京沪高铁 23 个车站。另有 1,991 站附按需下载地址，图片文件未打入应用包。开源版规划索引精选 66 站，与图片索引覆盖范围不同。

图源包括 [维基共享资源](https://commons.wikimedia.org/)、[Wikidata P18](https://www.wikidata.org/wiki/Property:P18) 以及中文和英文维基百科列出的开放图片。索引优先按站名结合位置、车站代码或铁路车站说明匹配。按需图片由程序匹配，未逐一人工核图，部分图片展示站台、列车或站内设施。车站改建后外观和入口可能改变，乘车请以现场指引为准。

按需图片采用维基共享资源提供的 500 或 330 像素缩略图。每张图片的原始文件页面、作者及许可信息和缩略图地址见 `stationphotos.js` 中对应站名下的 `url`、`credit`、`licenseUrl`（如有）和 `thumb`。按需下载由用户发起，缩略图缓存在本机，图片版权和许可独立于代码的 MIT 许可。

下表列出内置的 90 张图片，采用维基共享资源原站提供的 500 像素缩略图，未进行二次修图。点击站名查看作品原始标题、作者、拍摄时间与许可记录。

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

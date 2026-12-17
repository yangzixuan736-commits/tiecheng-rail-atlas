# 铁程本机服务 · B01

这是可选的本地开发组件。运行安卓应用、查内置时刻、看地图、保存乘车卡均不需要它。API 只绑定 `127.0.0.1:8787`，不接收行程、身份凭据、模型输入、短信请求或付款请求。没有生产部署脚本。

## 一　准备环境

实测 Windows x64、CPython 3.14.5、PostgreSQL 17.12。请使用普通用户，准备含 `initdb`、`pg_ctl`、`postgres` 及其依赖的 PostgreSQL 17 二进制目录。临时实例使用随机端口，与系统已安装的服务隔离。无需全局安装 Python 依赖。

从仓库根目录进入 `backend`。以下为 PowerShell，按实际 PostgreSQL 安装位置填写 `$pgBin`。

```powershell
Set-Location backend
python -m venv .venv
$py = ".\.venv\Scripts\python.exe"
$pgBin = "C:\Program Files\PostgreSQL\17\bin"
& $py -m pip install --only-binary=:all: -r requirements.txt
& $py -m pip check
& $py -B -m unittest discover -s tests -v
& $py -B -m tests.postgres_smoke --bin $pgBin
```

在其他系统上使用虚拟环境中的 `bin/python`，向 `--bin` 传入本机 PostgreSQL 工具目录。当前版本锁定的是本次 Windows 验证组合，未实测其他系统。

[集成检查](tests/postgres_smoke.py) 不读取 `config.env`，只在全新临时目录初始化独立数据库集群。使用随机口令和 SCRAM，启动后核对实例数据目录，再新建 `tiecheng_b01`。按顺序验证空库、两次迁移、两次播种、停库、恢复、修改迁移摘要后的拒绝。最后停止并清理本次临时目录，不向已有数据库发 DROP 或 TRUNCATE。无法确认停机时保留目录并报错。

## 二　启动、查看与停止

**最短试用路径**　在上面的终端执行下列命令。它会自动创建一次性数据库，完成迁移和虚构数据初始化，在前台启动服务。

```powershell
& $py -B -m tests.postgres_smoke --bin $pgBin --demo
```

另开终端查看三个接口。

```powershell
Invoke-RestMethod http://127.0.0.1:8787/api/v1/health/live
Invoke-RestMethod http://127.0.0.1:8787/api/v1/health/ready
(Invoke-RestMethod http://127.0.0.1:8787/api/v1/capabilities).data.capabilities
```

在第一个终端按 Ctrl+C 停止演示并清理专用测试库。演示不接受已有数据目录。不要用强制结束进程代替正常退出。若意外中断，先确认临时目录和实例归属，仅对该实例使用 `pg_ctl -D <该临时实例的 data 目录> -m fast -w stop`。不要清理系统数据库或不明目录。

**保留本机开发数据**　如已有单独创建的 `tiecheng_b01` 库，使用仅有此库所需权限的开发用户。将 [config.env.example](config.env.example) 复制为同目录的 `config.env`，只在本机填写。不要提交该文件。每行一个 `KEY=value`，不用引号和行尾注释。系统环境同名变量优先。

| 配置 | 约束 |
| --- | --- |
| TC_ENV | 空值默认 local，可选 test、production。production 仅用于校验安全边界。 |
| TC_DATABASE_URL | 形如 `postgresql://用户名:口令@127.0.0.1:5432/tiecheng_b01`，用户和口令中的特殊字符须做 URL 编码。仅支持该库名和 IPv4 回环地址，禁止额外连接参数。留空时服务仍可启动，依赖数据库的接口返回 503。 |
| TC_IDENTITY、TC_MODEL、TC_SMS、TC_PAYMENT | 空值均默认 disabled，开发或测试可单独设为 mock。未知 TC_ 选项、未知模式、生产配置启用任何 mock 均拒绝启动。 |

```powershell
& $py -B -m tiecheng migrate
& $py -B -m tiecheng migrate
& $py -B -m tiecheng seed
& $py -B -m tiecheng serve
```

`migrate` 在事务中取得 advisory lock，检查历史序号和 SHA-256，再执行 [编号 SQL](migrations/001_local_fixtures.sql)。已应用脚本不得原地改写。重复执行为 0。服务启动时不会自动修改数据库。就绪判断检查迁移摘要和表结构，不要求存在种子行。

`seed` 只写入两条虚构标识，重复执行为 0，生产配置拒绝播种。常驻库在停止 API 后保留，恢复应用版本无需删除表。新建下一条迁移前应先备份专用开发库，做向前修复。此版本没有提供可误用于用户数据库的通用清库命令。

## 三　模拟隔离与客户端

[模拟器](tiecheng/simulation.py) 仅可从本机命令调用。身份不会签发会话，模型不会请求供应商，短信不会发送，支付不会扣款或发放权益。只在临时终端验证。

```powershell
$env:TC_ENV = "test"
$env:TC_IDENTITY = "mock"
$env:TC_MODEL = "mock"
$env:TC_SMS = "mock"
$env:TC_PAYMENT = "mock"
& $py -B -m tiecheng simulate
$env:TC_ENV = "production"
& $py -B -m tiecheng serve
```

最后一条应在监听前拒绝，退出码 2。关闭该测试终端即可丢弃临时变量。以上演示不需要填写任何真实密钥。将模拟开关设为 mock 也不会使任何 HTTP 业务能力变为可用。

Android 普通调试包与发布配置的服务地址均为空。联调时从**仓库根目录**运行 `gradle --offline --no-daemon -PtiechengLocalCloud=true :app:assembleDebug`，需要已有 Android 构建缓存。设备验收阶段可用 `adb reverse tcp:8787 tcp:8787` 将测试设备回环端口映射到电脑。启用前核对设备、签名、数据备份及端口占用。仅在已授权的测试设备上使用，验收完成后用 `adb reverse --remove tcp:8787` 撤销本次映射。本轮没有执行设备操作。

打开「我的 → 云服务 → 启用本次连接」。只在手动启用和重试时请求一次。关闭开关或面板取消连接，不会记住授权，不在下次启动时联网。此开关不改变已有 12306、时刻更新、天气和自带 Kimi 密钥的独立流程。重新构建不带联调参数的调试包即可恢复默认配置。

## 四　接口契约和职责边界

机器可读的 [OpenAPI 契约](openapi.json) 由 [API 工厂](tiecheng/api.py) 生成。执行 `python -m tiecheng contract` 输出 JSON。单元测试将它与仓库中的版本逐项比较。运行时关闭文档路由，只提供下面三项。

| GET 路径 | 200 的 data | 不满足条件时 |
| --- | --- | --- |
| /api/v1/health/live | `{"status":"live"}` | 只检查进程能否响应，不连接数据库 |
| /api/v1/health/ready | `{"status":"ready"}` | 缺少配置、空库、停库或迁移不符返回 503 |
| /api/v1/capabilities | `{"capabilities":{"account":false,"sync":false,"ai":false,"entitlements":false,"orders":false}}` | 未就绪返回 503，不沿用旧的成功结果 |

- **版本与时间**　路径版本 v1，响应包含 `api_version`、`request_id`、`time`。服务端时间为 RFC 3339 UTC，末尾 Z。乘车日期与站点时刻仍按北京时间分别解释，不从服务端日期推断乘车日。
- **请求追踪**　可提供单个规范小写 UUID v4 的 `X-Request-ID`，否则服务端生成。非法值返回 400，生成全新标识，不回显非法输入。响应头与 JSON 的标识相同。所有响应 `Cache-Control: no-store`，默认关闭访问日志。标识不含用户和设备信息。
- **错误**　成功只附带 `data`，失败只附带 `error`，其中 `code` 用于判定，`message` 是不含底层细节的说明，`retryable` 表示是否适合重试。400 INVALID_REQUEST_ID，404 NOT_FOUND，405 METHOD_NOT_ALLOWED，500 INTERNAL_ERROR，503 NOT_READY。只有 5xx 提示可重试。客户端不轮询。
- **鉴权**　这三个匿名只读接口无需认证，不传授权头、密钥或 Cookie。以下是未来业务契约约定，B01 没有实现相应接口。保护资源使用 HTTPS 和 Bearer 短期会话，401 表示未认证，403 表示无权限。不能以请求标识、能力开关或本地付费标记代替授权。
- **分页**　保留 `limit` 和 `cursor` 给未来列表，默认 20、范围 1–100。游标不透明，绑定账号、筛选条件和稳定排序，响应含 `items` 及 `next_cursor`，末页为 null。无效或跨范围游标返回 400。现有三个接口不分页。
- **幂等**　GET 可重复调用。未来写入使用独立的 `Idempotency-Key`，按主体、操作和键隔离。相同请求指纹复用首次结果，相同键不同指纹返回 409。重试沿用幂等键并换用新的请求标识。拟定记录保留至少 24 小时，支付与回调还须按交易流水长期去重。当前没有写接口或幂等存储。

| 能力 | 后续模块职责 | 本轮边界 |
| --- | --- | --- |
| account | 用户身份、凭据、会话与注销 | 不创建真实用户，不签发令牌 |
| sync | 个人行程版本、冲突合并与恢复 | 不读取或上传本地备份 |
| ai | 托管调用、额度及成本 | 不触碰用户的本地 Kimi 密钥 |
| entitlements | 已获权益、有效期与撤销 | 不发放、不判断付费资格 |
| orders | 订单、支付核对与退款 | 不生成订单，不调用收款渠道 |

本机 HTTP 只适合隔离联调，无服务端身份验证，不对局域网开放。对外服务还需要明确需求、TLS、正式认证、权限隔离、运维和隐私验收。

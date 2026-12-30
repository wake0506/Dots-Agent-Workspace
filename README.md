# STARK OFFICE · 1.0

用于 Dot / Codex 多 Agent 协作的可视化个人工作台。它将任务、角色状态、工作记录、交付物、审核和通知统一在一个工作空间中，并支持三维总部和轻量视图的资源接入，解决 dot 及其六个子代理任务进程无法实时查看的问题，实现和普通 GPT 对话框一样的进程显示，并且可以随时查看子代理工作状况。

本项目采用 **一个主 Agent（Dot）+ 六个逻辑子代理角色** 的默认布局。实际使用时，由主 Agent 在获得用户授权后安排任务、记录真实执行状态和审核结果。你可以自定义个人信息、角色名称与任务分工，使用自己的 GPT 账号、记录或角色设定。

本项目使用经典漫威角色作为不同 Agent 角色形象，钢铁侠工作室作为办公室背景，（作者记忆里的）巴厘岛度假外景作为户外景观，为 Agent 创造一个良好的工作环境，实现视觉效果和工作效率的双重升级。场景建模均为作者按自己喜好进行的个人设计，建议读者可以采纳本项目工作台的创意来创造独属每个人自己的多 Agent 工作区。
正在持续更新。

## 总部展示

![STARK OFFICE headquarters with sidebar open](headquarters.jpg)

真实运行截图：全新本地空白工作空间，轻量版总部和展开侧边栏；

## 快速开始

如果你是用户，可以直接将下面这段文字交给自己的 Agent：

> 请读取本仓库的 README.md 和 AGENTS.md，把 STARK OFFICE 部署到我的电脑上。先检查运行环境和权限，按文档安装、初始化个人工作空间，再使用实际可用的连接方式接入我的 Dot 和六个子代理。在开始同步前验证身份和访问权限。不要复制原作者的数据，不要伪造角色状态，不要把本地服务公开到互联网，也不要在未经我同意的情况下发送数据或上传仓库。完成后实际打开工作台验收，并告诉我本地访问地址、已实现的连接功能和仍未接通的部分。

### 运行环境

- Node.js 22.13 或更新版本（优先选受支持的长期维护版本）。
- Git（若通过仓库获取源码）。
- 支持现代浏览器特性的桌面浏览器；三维模式额外需要可用的 WebGL。
- 本地端口可用、数据目录可写。仅测试本地服务时，不必提供外部 API 密钥。

### 安装与启动

在你自己的电脑上克隆本仓库，或解压下载的源代码压缩包，进入项目目录。按顺序执行：

```bash
npm run setup
npm start
```

`setup` 用于初始化自己的个人工作空间及本地配置；首次填写显示名称及工作空间名称，随后可在 `local/config.json` 中自定义每个角色的 `name` 和 `job`。`start` 启动本地服务，随后在浏览器打开启动日志中打印的本地地址。默认地址是 `http://127.0.0.1:4173`。本地配置文件为 `local/config.json`，数据库为 `local/data/office.sqlite`，均被 Git 忽略。初始化时生成安装专属身份、工作空间标识和 Agent 访问令牌。不要共享这些值。源码没有外部 npm 依赖，Node 版本满足要求即可运行。

配置字段样例见 [local/config.example.json](local/config.example.json)。可修改 `displayName`、`workspaceName`、`roles`（各角色的 `name` 与 `job`）、`port`、`assetDirectory` 和 `sceneManifest`；`chatUrl` 仅用于你自己的聊天入口（实际跳转支持以当前实现为准）。修改后重启生效。请勿随意改变已生成的安装身份和工作空间标识，以免与已有记录失配。

若由 Agent 自动安装，先向用户确认要使用的显示名称与工作空间名称，再使用非交互式初始化：

macOS / Linux：

```bash
STARK_DISPLAY_NAME="你的显示名称" STARK_WORKSPACE_NAME="你的工作空间" npm run setup
```

Windows PowerShell：

```powershell
$env:STARK_DISPLAY_NAME = "你的显示名称"
$env:STARK_WORKSPACE_NAME = "你的工作空间"
npm run setup
```

两个环境变量必须同时提供。初始化不会覆盖已有配置。需要使用自定义配置位置时，可将 `STARK_CONFIG` 设为本机配置文件路径，初始化与启动均使用该路径；数据库保存在配置文件所在目录的 `data/office.sqlite`，不同配置路径可分别保存独立工作空间的本地数据。

若已有工作空间，备份配置和数据后再调整；不要跨用户复用本地凭据或数据库。

## 使用与连接自己的 Agent

### 核心职责

| 参与者 | 职责 |
| --- | --- |
| 用户 | 提出任务，必要时明确批准外部动作或审核决定 |
| 主 Agent / Dot | 需求理解、任务分派、协调、进度同步、验收与汇报 |
| 六个逻辑角色 | 对应实际子代理的工作分工、执行记录和交付；可根据任务动态调整 |
| STARK OFFICE | 持久化和展示真实协作数据，不代替实际模型执行，不充当授权来源 |

默认内部角色键用于保持布局和数据兼容：`jarvis` 为主角色，`captain`、`peter`、`banner`、`hawkeye`、`widow`、`reed` 为六个子角色槽位。逻辑角色名称与其模型、思考强度及岗位是独立字段，不应据角色名猜测模型、权限或任务状态。

### 连接边界

本项目不是 OpenAI 官方的 Dot、ChatGPT、Codex 或 Google 登录服务。登录你的 ChatGPT/Google 账户不代表第三方工具已获得 Dot 运行时或子代理调度权限。是否可以连接，取决于实际账户、受支持的工具、运行环境和用户授权。

优先使用当前环境实际支持、经过身份验证的接口。若仅能通过主 Agent 记录分派与返回结果，使用显式事件同步；若没有真实的数据来源或权限，则保持未连接，不得读取或重放私人聊天、假设后台自动同步，或以演示数据冒充实际执行。

该本地提供方接口位于 `local/provider.mjs`；本机 Agent 可以向 `POST /mcp` 发送 JSON-RPC 请求，使用 `Authorization: Bearer <本机初始化令牌>`。这是一条本地应用提供的记录接口，不是 OpenAI 账户登录、不等于官方 Dot connector，也不会自行启动子代理。主 Agent 必须拥有本机访问能力和用户授权；远程云端 Agent 若无法访问用户电脑上的回环地址，不能通过公开端口或复制令牌来绕开此限制。

对于具备本机终端能力的 Agent，推荐使用项目自带的客户端。进入项目目录执行：

```bash
npm run agent -- list
npm run agent -- call read_progress
```

第一个命令列出当前支持的工具和真实参数定义，第二个只读当前工作空间的进度。经用户授权后才使用 `npm run agent -- call <工具名称> arguments.json` 写入实际任务事件；参数文件必须依照发现的工具架构生成，不要提交到 Git。令牌由本地客户端安全读取，不需要复制到命令行或聊天。

也可以直接通过 JSON-RPC 调用。以下是等效的**只读发现**命令（不在终端输出令牌）：

```bash
node --input-type=module -e "import {readFileSync} from 'node:fs'; const c=JSON.parse(readFileSync('local/config.json','utf8')); const r=await fetch('http://127.0.0.1:'+c.port+'/mcp',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+c.agentToken},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/list'})}); if(!r.ok) throw Error('HTTP '+r.status); console.log(JSON.stringify(await r.json(),null,2))"
```

连接后应先读取实际工具定义；例如 `read_roles` 用于读取角色，`sync_role_work` 用于真实分派和进度观察，`read_workflow` 用于协作记录。调用格式为 JSON-RPC `tools/call`，以 `params.name` 指定已发现的工具，以 `params.arguments` 提交实际参数；不要复制其他安装的示例 ID，也不要使用未经确认的字段。

连接时需做到：

1. 在自己的安装中初始化个人身份和工作空间，保持本地访问。
2. 按当前可用的提供方接口完成合法授权，不复制原部署的账户配置。
3. 将主 Agent 的实际工作项和子代理分派关联到稳定的角色槽位；每个任务、工作段、报告具有稳定 ID。
4. 工作期间按真实观察写入状态及时间；已知模型/思考强度才记录，不知道时保持未知。
5. 任务完成或需要用户审核时，记录真实交付或审核事项。未经真实决定不得将等待审批标为已批准。
6. 从工作台读回状态，验证分派、进行中、完成和通知等行为。

## 三维总部、轻量图与资产

代码、项目布局与第三方素材的权利彼此独立。本发行候选附带原项目现有的完整场景资源集，共 13 个文件，默认 `sceneManifest` 为 `frontend/scene-manifest.json`，`assetDirectory` 为 `assets/`。用户首次设置自己的身份后，不需要再手工下载场景文件；启动时服务会核对场景文件的内容哈希和大小。三维与轻量图能否实际显示取决于浏览器、设备能力及文件完整性。

场景、静态渲染、第三方角色造型等不纳入本项目原创代码的 MIT 许可；部分素材的原作者及再分发权尚未核实。请先阅读 [第三方素材与许可说明](THIRD_PARTY_ASSETS.md)，使用者应在符合权利要求的情况下使用、复制或再发布。不得将公开仓库可下载等同于取得所有素材的商用或再分发许可。

如希望不使用附带场景，可将 `sceneManifest` 设为空字符串，普通工作台和角色任务功能仍独立运行。使用自制或合法取得的场景包时，将文件放入 `assetDirectory` 指定目录，并令 `sceneManifest` 指向该场景包自身的清单；默认资源可完整保留。请注意查看器 JavaScript 会在当前本地工作台内执行，**只允许信任且经审核的代码**。清单需提供同源 `/assets/<filename>` 资源描述、`bytes`、`sha256`、`mime`、三维模型、轻量图、天气所需图像、角色投影定义与兼容的 `StarkSceneController` 查看器，参考 `frontend/client.js` 和 `local/scene-pack.mjs`。

`GET /api/local/status` 返回 `sceneReady`、`sceneState`（`not_configured`、`manifest_missing`、`manifest_invalid`、`assets_missing` 或 `verified_files`）和缺失资源信息。未配置或验证失败时不发布场景文件，普通工作台正常使用；文件完整性校验通过不代表已验证可渲染。必须实际打开页面确认视觉效果，不能宣称百分之百复刻，尤其轻量图为已保留的静态图版本，未承诺同步至全部三维细节。

## 安全原则

- 默认只运行于本机回环地址；对外提供服务或多用户部署需要另行设计信任边界、认证、租户隔离、HTTPS 和持久化数据库访问控制。
- 不将真实用户名、邮箱、任务、审批历史、健康记录、授权令牌、私有链接或部署绑定提交到公共仓库。
- 不使用客户端可控的身份头作为可信身份，不把工作台的状态或按钮当成外部操作授权。
- 数据不足时显示未知或待同步；读取通知不等于批准，不向公开环境回传个人历史。

## 验收

在源码目录运行 `npm test`，再使用实际浏览器验证：

- 本地启动后实际打开首页，确认自己填写的身份显示正确，且默认不存在其他账户的任务和历史。
- 验证六个子角色槽位可独立展示，任务记录可被真实连接写入和读回。
- 断开连接或缺少执行配置时，确认状态不被伪造，测试历史、待处理和批准的区分。
- 在桌面和手机尺寸浏览器检查布局；拥有授权场景资产时，另行验证三维和轻量视图、资源清单和错误降级。
- 确认数据及连接令牌没有进入源码包，关闭本地服务或重启后检查预期的持久化行为。

另见 [AGENTS.md](AGENTS.md)，供负责本地安装和后续协作的 Agent 使用。

## 后续开发路线 / Roadmap

版本 1.0 聚焦 Dot 主 Agent 与六个子代理的可配置工作台。后续版本计划支持 Claude、Gemini（含适用的 Antigravity / CLI 接入）等外部 Agent，通过独立的提供方适配接口参与协作，并以第八个角色或更多可配置角色出现在总部、任务列表与汇报面板中。计划支持实际任务交接、状态同步、交付与跨 Agent 审核；具体以平台支持的 API、CLI、权限和真实联调为准。此功能属于维护者未来开发路线，当前版本尚未实现，不要求使用者自行开发。

Version 1.0 focuses on the Dot coordinator and six configurable subagent roles. Future releases plan to integrate external agents such as Claude and Gemini through provider adapters, with an eighth (or additional) role in the workspace and verified task handoffs, status updates, and reviews. This is a maintainer roadmap, not a feature implemented in 1.0.

## 许可证 / License

原创代码采用 [MIT License](LICENSE)。第三方字体、库、角色名称、商标、三维模型、纹理和渲染素材不因本许可证而获得再分发授权；各自适用其原有许可。本仓库的场景/渲染资源适用 [第三方素材与许可说明](THIRD_PARTY_ASSETS.md)，不属于 MIT 授权范围。部分素材原作者及授权未核实。

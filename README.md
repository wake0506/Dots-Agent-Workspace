# Dots Agent Workspace

## 版本选择

| 版本 | 适合谁 | 下载 |
|---|---|---|
| **开源版 1.0（通用版）** | 希望从中性工作台开始、自行设计 3D 场景和角色设定的用户。不包含原个人风格版的第三方 3D 角色及场景模型、衍生图片或作者个人偏好。原创软件代码采用 MIT，随附第三方组件各自遵循其许可证。 | [开源版 1.0](https://github.com/wake0506/Dots-Agent-Workspace/releases/tag/open-source-v1.0.0) · [使用说明](https://github.com/wake0506/Dots-Agent-Workspace/blob/open-source-v1.0.0/README.md) |
| **个人使用版 2.0.0** | 作者目前个人最喜欢、正在使用的版本。以作者喜欢的漫威角色、斯塔克大厦为设计灵感，窗景为巴厘岛海景（作者记忆中的）。原场景、角色和资源保留。该版本不包含作者的私人账号、记录或凭据。 | [个人使用版 2.0.0](https://github.com/wake0506/Dots-Agent-Workspace/releases/tag/v2.0.0) |

两个版本独立发行，互不覆盖。个人使用版涉及的第三方角色、品牌和艺术素材不随原创软件代码自动取得 MIT 许可；请参阅对应的素材声明。通用版可使用自己的合法素材进行个性化设计。

---

## 个人使用版 2.0.0

以下为 2.0.0 原版的完整使用与技术说明。

面向 Dot / Codex 多 Agent 协作的独立本地工作台。公开版提供可实际使用的本机任务协作、七个可配置逻辑角色、普通 Chat 与明确任务模式、项目分类、交付审核和清理后的经典三维总部，不复制原作者的工作空间身份、记录或凭据。

## 2.0 桌面与连接

- Windows x64 便携版包含公开的 Electron 运行时。完整解压后打开 `Dots Agent Workspace.exe`，不需要另装 Node、Rust、WebView2，不打开额外 CMD 窗口。首次打开默认进入「团队群聊」，不会启动三维渲染；进入「办公室」时，未保存视图偏好的用户默认使用「轻量版」，已有偏好则按实际选择加载。只有进入办公室的三维视图才加载 WebGL/GLB，其他页面不启动三维场景。支持从自己的 1.2 配置和数据库导入，不覆盖旧版。Windows 实机、账号及显卡情况以最终公布的实际交付验收为准。
- 账号连接和本机 Agent 桥接独立：通过官方 ChatGPT 授权流程（仅支持符合资格且授权用量的账号）之后，可在独立普通对话中主动发送一条文本。不会自动发送历史、任务、附件或隐私资料，不会把未知回执当成功，不会自动重发消耗额度。
- 本机配对使用与完整 owner MCP 分离的窄权限令牌和短期挑战。用户主动发出的普通 Chat / 任务请求可由已连接的本机主 Agent 实际领取，按真实派工意图和回执记录进度及结果；可记录该任务的真实本地报告、审核请求和自身决定回执，不能替用户批准、访问独立授权的健康档案、账号、普通 AI 对话或任意工具。不声称网页可后台唤醒原生 Dot、自动发现子代理身份或跨工作区读取私有记录。
- 详细安装、迁移、授权边界、工具使用及重现构建见 [桌面与源码使用说明](docs/DESKTOP.md)、[连接说明](docs/OPENAI_CONNECTION.md) 与 [版本更新](CHANGELOG.md)。

## 交给你自己的 GPT Dot 安装和接入

把下面这段话发给你自己的 Dot（或已经授权本机访问的 Codex），就可以让它按本说明接手，而不是让你手工配置接口：

> 请在我授权的本机独立目录安装 Dots Agent Workspace 2.0。读取本仓库 README、AGENTS.md 和实际源码，按本页的顺序检查环境、验证发布版本、初始化我的独立工作空间、启动并测试工作台。使用本机窄权限桥接来确认你确实可以同步真实工作记录；仅在我确认需要时接入 ChatGPT 官方账号授权。由你完成正常的软件操作。我只在官方登录界面输入密码/验证码并确认明确要求我批准的操作。不要读取或复制其他人的记录，不要发出本机令牌、密码、Cookie、OAuth 凭据或内部会话标识。结尾告诉我实际通过了哪些能力、哪些尚未验证，以及软件怎样启动。

### A. Dot 的安装清单（源码启动，可选）

Windows x64 用户优先按下方 D 使用经核验的便携版（无需另装 Node）；选择源码开发/浏览器方式或其他支持的系统时再按 A。完成任一种安装后，B 的自有 Dot 配对和 C 的可选账号授权分别执行。

1. **确认本机权限和目录。** 使用当前用户已连接、已授权的电脑，核对操作系统、可用空间、工作目录、Git/Node 版本。不要通过远程公网接口替代本机权限；不能访问该电脑时先说明具体缺失权限。只在用户指定或新建的独立目录操作，不修改现有工作区。
2. **取得可核验的发布版本。** 正式发布后，以仓库 `v2.0.0` 标签为准。若标签尚未公开、版本不符、文件校验失败，报告实际阻塞，不回退到旧版冒充。新目录示例：

   ```sh
   git clone --branch v2.0.0 --single-branch https://github.com/wake0506/Dots-Agent-Workspace.git
   cd Dots-Agent-Workspace
   git rev-parse HEAD
   git rev-parse "v2.0.0^{commit}"
   git status --short
   node --version
   npm --version
   node -p "JSON.parse(require('fs').readFileSync('package.json','utf8')).version"
   node -e "const {DatabaseSync}=require('node:sqlite'); const db=new DatabaseSync(':memory:'); db.close(); console.log('SQLite OK')"
   npm test
   ```

   将实际 HEAD、标签指向与正式发布页公布的精确提交 SHA 核对，文件与发布 manifest 中的 SHA-256 一致后再运行。若通过便携包安装，先核对发布压缩包完整 SHA-256。Node 必须 >=22.16，推荐已测试的 Node 24。源码没有外部 npm 依赖，不需要 `npm install`。Windows PowerShell 如遇 `npm.ps1` 被本机执行策略拦截，使用已安装 Node 自带的 `npm.cmd --version`、`npm.cmd test` 与下述 `npm.cmd run setup` / `npm.cmd start`；本文其他源码命令同理用 `npm.cmd` 替代 `npm`，不要为此修改系统执行策略。现有 Git 目录先检查 `git status --short`，不要覆盖未提交工作；缺少运行时、系统权限或需要安装软件时由 Dot 决定是否需用户明确批准，不执行来历不明的脚本。
3. **初始化自己的新工作空间。** 下面示例名是本地展示名，可按当前用户的实际偏好更改，既不是登录账号也不是原作者的身份。如果已有配置，`npm run setup` 会保留它；仅在用户要求迁移时使用单独的迁移流程。检查 4173 端口是否空闲，不关闭其他服务；可为首次初始化选择另外一个空闲本机端口。

   Linux/macOS / Bash:

   ```sh
   export STARK_DISPLAY_NAME='Local user'
   export STARK_WORKSPACE_NAME='My workspace'
   export STARK_PORT=4173
   npm run setup
   npm start
   ```

   Windows PowerShell:

   ```powershell
   $env:STARK_DISPLAY_NAME = 'Local user'
   $env:STARK_WORKSPACE_NAME = 'My workspace'
   $env:STARK_PORT = '4173'
   npm.cmd run setup
   npm.cmd start
   ```

   Dot 用可持续运行的本机终端启动服务，记录其实际进程和端口。不要把终端里的配置令牌或一次性启动链接发入聊天，也不要把本机端口对外开放。如果使用独立绝对配置路径 `STARK_CONFIG`，在 setup、start、bridge 和后续启动中保持一致；默认是仓库的 `local/config.json`。用 Ctrl+C/正常退出停止自己启动的服务，不关闭其他程序。若已有工作区正在运行，先核实身份和用户决定；不得并行打开同一数据库。
4. **验证实际界面。** 用获得授权的本机浏览器打开服务终端输出的实际一次性 localhost 链接，确认初始化为空、七角色/任务动态/Chat/项目/交付可用、连接状态真实。普通任务功能不依赖 3D 或外部账号。缺少合法场景资源或 WebGL 时明示实际降级，不能用另一场景或概念图冒充已验证的原设计。一次性链接只能消费一次，超时正常重启自己的服务。
5. **仅在有权限时连接。** 底部账号/连接入口负责两条独立链路，见下方 B/C。若 Dot 没有当前本机浏览器或桌面操作能力，准确说明缺失，并保留已经完成的本地安装；不要伪造点击、读取密码或跳过批准。

### B. 接入你自己的 Dot：本机窄权限配对和真实协作

1. 在官方 ChatGPT 工作区中的当前 Dot 中核实用户已经授予本电脑的访问权限。只有可实际连接本机终端的 Agent 才能参与，不假定每一种工作区或 Dot 都支持相同的设备和子代理能力。
2. 在本机工作台左下角打开「我的工作区」，用户明确同意后选择「连接我的 Dot」。系统生成独立可撤销令牌、本地绑定 epoch 和两分钟一次性挑战。Dot 可使用已获授权的本机浏览器操作，不获取或绕过登录/批准信息。
3. 将实际界面的一次性挑战写入一个本机临时 JSON（仅 `{"challenge":"实际挑战"}`）。验证和后续协作始终使用窄权限客户端：

   ```sh
   npm run --silent bridge -- list
   npm run --silent bridge -- call confirm_local_bridge /absolute/path/to/local-challenge.json
   npm run --silent bridge -- call read_bridge_status
   ```

   Windows 便携版从 EXE 旁边使用同样的工具和参数文件：

   ```powershell
   powershell -NoProfile -File .\agent.ps1 -Bridge -Action list
   powershell -NoProfile -File .\agent.ps1 -Bridge -Action call -Tool confirm_local_bridge -ArgumentsFile <临时本机JSON路径>
   powershell -NoProfile -File .\agent.ps1 -Bridge -Action call -Tool read_bridge_status
   ```

   使用源码 CLI 时，`--silent` 使 npm 不在 JSON RPC 回执前输出脚本标题。Windows PowerShell 对应 `npm.cmd run --silent bridge -- …`。源码 CLI 成功时标准输出只含 result，解析 `.content[0].text` 中的 JSON；便携 PowerShell 客户端输出完整 JSON-RPC envelope，解析 `.result.content[0].text`。核对退出码、无错误、已配对状态及实际 `workspaceId` / `bindingEpoch` 后，由自己的 Dot 创建本机 `local-binding.json`，仅包含这两个绑定字段及可选 `limit:20`，不包含凭据。不要把挑战或令牌复制进聊天。绑定文件真实存在并验证后，二选一读取自己的待领取队列（不要粘贴占位路径）：

   ```sh
   npm run --silent bridge -- call bridge_list_agent_requests /absolute/path/to/local-binding.json
   ```
   ```powershell
   powershell -NoProfile -File .\agent.ps1 -Bridge -Action call -Tool bridge_list_agent_requests -ArgumentsFile <本机绑定JSON路径>
   ```

   配对成功的真实回执和界面必须相符；它只证明该作用域的本机桥接，不是原生身份认证或后台在线证明。系统脚本政策阻止时报告真实阻塞，不修改全局安全政策。
4. **日常使用**：在 Chat 里选逻辑成员，默认普通对话不创建任务、不强迫选择项目；若明确切换为任务，才选择 4 个类别中的实际项目，并新建真实任务或接续符合条件的现有任务。普通对话可由用户明确升级为任务；旧 Chat 历史不会被篡改。消息送出后显示实际“等待领取/已预留/派发意图/已确认派发/处理中/完成/失败/需核实”，而不是假装代理自动在线。未配对或旧 epoch 的待执行消息必须由用户明确授权给当前配对，不能默默跨工作区转移。
5. **由你的 Dot 实际执行**：在当前 Dot 对话中说“处理工作台里待领取的请求”。Dot 读取自己的本机队列、用稳定 ID 原子领取、先写一次性 dispatch intent，再调用自己实际可用且获授权的本机主代理/子代理/普通 Codex 工具执行；每个真实工作独立 workId、实际逻辑角色及不含私人会话 ID 的执行证明。只有新 intent 回执明确允许一次派发时才执行；重复、超时、撤销、未知或中断后的 HOLD 都不能自动重派。真实完成/失败、独立复核和汇总回复通过原本地桥接回到工作台，刷新后仍保留。
6. **模型与思考强度**：在「团队群聊」的角色「模型设置」里只选择当前已配对主代理真实回报且仍有效的组合，点击「保存偏好」。这里保存的是新派工意图的请求偏好（包括普通 Chat 和任务），不代表已经分配或执行；实际调用后的已确认执行回执应单独展示真实模型/强度或“待核验”。不可用的请求应明确失败或 HOLD，不自动换模型、跨账号或收费路径。
7. **交付与审核**：需要交付报告时，从已经应用的真实完成回执保存本地报告；需要用户审核时，发出与具体报告哈希和修订版本绑定的本地审核请求。用户在工作台看到确切内容，并亲自确认或拒绝。拒绝后的修改是实际新工作和新修订，不能复用旧审核权限。没有真实独立验收的复杂任务不要提前宣布总任务完成。
8. 参照 [原生 Agent 协作协议与可执行示例](docs/NATIVE_WORKFLOW.md) 完成队列/派发/回执/多角色/审核的准确流程。该文档是给新用户自己 Dot 执行的命令与边界，不需要用户手工配置内部接口或提供密码。真实支持的普通 Codex 独立执行可以作为经验证的执行端接入逻辑角色；没有实际支持时明确不可用。不要为了填满七个槽位伪造七个代理。

### C. 可选：直接连接自己的 ChatGPT 账号

- 用户要求普通 AI 对话时，Dot 在左下角「我的工作区」中选 **Continue with ChatGPT**。在官方浏览器页面中，用户亲自完成登录、选择正确账号/工作区和授权用量；Dot 不询问、接收、记录密码、验证码或令牌，不读取现有 ChatGPT/Codex 的私人凭据。
- 以实际返回的签名身份、当前授权状态、实际计划使用资格和一次性确认界面为准。不是所有订阅或工作区都支持；不能连接时保留普通本机使用，不能绕过权限或自动改走收费 API。
- 用户明确同意后才在独立普通 AI 对话提交一条无害文本。只有实际完成的提供商回执才算推理成功。状态未知不自动重发，不将项目、Chat 历史或本机文件发送给提供商。启动、连接界面轮询、场景加载和 Dot 配对不消耗推理额度。详见 [账号与授权说明](docs/OPENAI_CONNECTION.md)。

### D. Windows 便携软件入口与验收

从正式发布页取得已校验的完整 Windows x64 ZIP，不从未经验证的链接获取 EXE。对照发布 SHA-256，完整解压至新目录，保持 EXE 旁边的 DLL 和资源文件。无 Node 时优先使用便携版及其本机 PowerShell 客户端；用户明确批准新建空工作区后，已授权的 Dot 可以运行随包提供的初始化助手（只创建不存在的本地配置，不联网，不读取或覆盖旧配置）：

```powershell
powershell -NoProfile -File .\prepare-workspace.ps1 -ConfirmFresh -DisplayName 'Local user' -WorkspaceName 'My workspace' -Port 4173
```

仅在已核验正式 ZIP 哈希且位于完整便携目录时运行。返回 `FRESH_WORKSPACE_PREPARED` 或 `EXISTING_WORKSPACE_UNCHANGED` 后再启动 EXE；若助手不可用，保留软件原生 Create new / Import 1.2 对话框。导入由用户明确指定。不得将已有数据覆盖或复制到外部。源代码与桌面端不同时启动同一工作区。

独立 Windows 自检 `--self-test` 使用临时合成数据库，不打开真正用户的工作空间或账号，不调用模型。由 Dot 在已校验、解压后的便携目录执行，避免与其他构建/测试并行：

```powershell
$log = Join-Path $env:TEMP ('daw-selftest-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $log | Out-Null
$p = Start-Process -FilePath (Join-Path $PWD 'Dots Agent Workspace.exe') -ArgumentList '--self-test' -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $log 'stdout.txt') -RedirectStandardError (Join-Path $log 'stderr.txt')
if ($p.WaitForExit(120000)) {
    "exit=$($p.ExitCode)"
    Get-Content -LiteralPath (Join-Path $log 'stdout.txt')
    Get-Content -LiteralPath (Join-Path $log 'stderr.txt')
} else {
    'SELFTEST_TIMEOUT: HOLD'
}
```

只在完整成功 JSON（实际本机凭据保护回路、会话/窄权限桥接及固定服务证明等必需阶段通过）、正常退出且没有遗留控制台或进程的真实证据具备时报告自检通过。合成自检不等于真实用户登录、实际原生代理调用或真实图形硬件已验收。如果失败，记录固定阶段名并停止，不降低 Windows 安全策略或 Electron sandbox；超时后核实仅属于本次测试的进程，不结束无关程序。普通运行后实际检查窗口控制、退出与数据库重启恢复；源代码测试不能代替实机验收。

**交接结果**由 Dot 给用户：安装目录/启动方式、实际测试结果、账号授权和直接文本是否分别通过、本机配对和真实工作回执是否分别完成、未验证项和需要批准的下一步。不要求用户手工编辑 JSON、执行常规命令或把凭据复制给 Dot。所有授权界面和明确批准始终由用户决定。

## 快速开始

需要 Node.js 22.16 或更新版本、可写的本地文件夹以及现代浏览器；三维场景需要 WebGL 2。本项目不需要外部 npm 依赖。

```sh
npm run setup
npm start
```

首次填写显示名称和工作空间名称，随后打开启动日志中的一次性本机链接（十分钟内消费一次，不可分享），默认 `http://127.0.0.1:4173`。初始化生成独立本地身份、工作空间和访问令牌；数据写入 `local/data/office.sqlite`，不默认上传任何服务。任务和 Chat 起始为空。健康档案也从空数据开始；不随软件附带原作者或其他用户的任何记录、账号或数据源。你自己的 Dot 可在你明确授权后导入你提供的本机数据，详见 [独立健康档案授权](docs/HEALTH_ARCHIVE.md)。只读视图不会自动同步数据；旧版本的本人记录保留在迁移后的本机数据库中。本人选择的新数据由自己的 Dot 按独立健康授权文档生成结构化本机批次，按用户已明确授权的本次资料及范围生成精确正文，使用单次、短期、SHA 绑定的健康入口（已有明确授权不要重复请用户逐批确认 JSON，范围变化或不清楚时才询问）；不通过任务 bridge、普通 `/mcp`、普通 AI 对话或项目搜索读取，不把原始资料上传，不保存来源账号密码。

编辑 `local/config.json` 可以修改七个逻辑角色的 `name`、`job`，以及四个稳定类别 `project-1` 到 `project-4` 的展示名称、端口和独立资源配置。只修改项目标签，不重写稳定类别 ID。修改前停止服务，修改后重新启动。示例见 [local/config.example.json](local/config.example.json)。也可用 `STARK_CONFIG` 选择独立配置路径。

## 保留的工作台功能

- Team Chat：七个联系人，记录真实分派、回复和协调，支持项目和任务筛选、消息时间分隔、历史分页；没有模拟消息或自动获取私有聊天的功能。
- 工作动态：项目分类、工作流水、历史跳转和待处理事项使用持久化的实际记录。
- TVA 时间线：按单个真实项目展开时间主线、已记录代理分支和确证回执；仅实际接受的汇总工作才显示合并，支持分支详情与实际输出。
- 健康档案：本机私有日历、身体指标、饮食/睡眠/训练趋势与记录；新数据来自本人手动记录或明确授权的独立导入。
- 个人资料：总部和 Chat 复用角色个资，进行中、待处理、历史任务及固定岗位；个人 agent.md 为空，不展示系统指令或推理。可在 Team Chat 角色设置中选择自己的根代理实际回报的模型/思考强度；所请求偏好与实际分派回执分开，未验证不会冒充实际配置。
- 总部：经典工作区的空间、工作位、投影平台、外部景观与构图保留；可信查看器支持自由机位、拍照、屋顶、场景约束、角色聚焦、轻量降级和校验传输。已清理的历史公开经典数据为默认，独立中性几何示例仍可选。
- 非总部页面使用统一侧栏；普通工作台与可选 3D 场景独立。

现有外部代理观察接口仅作为可选实验接口；默认关闭。没有声称 OpenAI/第三方模型账户自动连接、已有第八位代理执行器或跨账号额度调用。真实联通要另行按实际支持的接口和授权验证。

## 三维场景

默认安装使用已清理的历史公开经典总部（`assets/classic`）；普通 Chat 与任务页仍不要求启动 WebGL。经典轻量图是同一清理后场景的实际新渲染，并非概念图。

![经典总部实际新渲染，由清理后的历史公开场景生成](assets/classic/lite-day.00aed9ece079c51a.webp)

若不希望加载经典场景，可用轻量视图或独立本机生成原创中性示例，执行：

```sh
npm run scene:demo
```

命令在 `assets/custom/` 生成自包含中性几何 GLB、查看器、原创静态工作区示意图和新的资产清单，不修改你的配置。停止服务，在 `local/config.json` 设置：

```json
{
  "assetDirectory": "assets/custom",
  "sceneManifest": "assets/custom/scene-manifest.json",
  "compressedTransfer": false
}
```

这是字段示意，保留其他已有配置。重新启动后进入总部。查看器使用 Three.js/WebGL，场景是否能实际渲染取决于你的硬件和浏览器。可选中性示例是独立生成的简单工作区；默认经典场景则来自经清理的既有公开 1.0 空间。中性示例的实际 GLB 加载、完整性、Range、碰撞测试与压缩回退有自动化回归覆盖，不将这些自动化结果视为当前设备的视觉验收。

如使用自己合法制作或获得授权的场景，只可指定数据型 GLB/图片及自己的清单，执行器只允许发行时固定的公开 viewer；详情见 [场景接口说明](docs/SCENE_PACK.md)。以 `compressedTransfer: true` 可选择根据本机资产重新生成压缩段，实际效果应由本机测试确定。默认使用按字节校验的原始传输，压缩失败会回退原始资源。

## 与自己的 Agent 协作

这不是 OpenAI 或其他模型提供商的官方 Dot 运行时。主 Agent 必须首先验证真实访问能力、用户授权及实现边界。本工作台只记录经确认的真实协作事件，不自行启动模型或读取其他聊天。

本机终端访问：

```sh
npm run agent -- list
npm run agent -- call read_progress
```

本机 Agent 客户端从受保护的配置中读取令牌；先用无令牌、无正文的随机挑战核对对应本机服务 HMAC，再向固定 `POST /mcp` 或窄权限 `/bridge` 发送 JSON-RPC。如相同端口被其他程序占用，证明不匹配则停止，不发任务内容或凭据。使用实时发现的参数定义，不复制别的用户 ID，不把令牌写入命令或聊天。新任务用 `sync_task_events` 声明真实项目 ID；同一个真实事件重试必须保持原事件内容、稳定 source_ref 和 observed_at。传入 `chat_message` 时仅使用实际已发送 / 已收到且可以展示的任务沟通内容。已经存在的任务、历史、审批状态不根据消息猜测或重建。具体边界见 [AGENTS.md](AGENTS.md)。

## 从 1.x 迁移

1. 正常退出旧版工作台和本机服务，备份用户自己的旧配置与数据库。不将其他人的记录、资产或身份作为输入。旧目录和原件始终保留。
2. 对已核验的 1.2 本机安装，桌面首次运行可选择 Import 1.2，或由 Dot 在源码中执行：

   ```sh
   npm run migrate -- "/absolute/old/local/config.json" "/absolute/new-workspace"
   ```

   目标必须是不存在的新目录。不要直接替换旧版文件。迁移使用 SQLite 一致性备份，逐表核对记录数并保留原身份、稳定项目 ID、实际任务及历史。旧版健康档案及角色健康记录也原样保留于用户自己的本机副本；只有 owner 会话和单次明确授权的独立入口可读写，普通任务工具和搜索不读取。资产引用只保留依法自有或已有明确授权的内容；不自动上传或复制素材。

3. 源码模式使用新的配置（`STARK_CONFIG=/absolute/new-workspace/config.json`；PowerShell 可设置同名环境变量）后启动；桌面首次 Import 1.2 会把副本放入当前用户的正式本机工作区。两边不要同时使用同一数据库。对照真实任务、Chat、项目和角色历史验证，不补造未存在的历史、不改变原分类。
4. 如果来源是更早的 1.0 或未知版本，先核实其真实文件/配置/数据库形态，将旧版保持只读，核对可用迁移路径。没有实际验证前不要把 1.2 的迁移兼容性自动推广到全部 1.x。
5. 确认新版本实际可用后再由用户决定是否保留旧版。这里没有删除旧工作区的自动操作。

## 安全与许可

默认只绑定本机回环接口；检查 Host、Origin、本机会话 cookie 和独立 MCP 访问令牌。公开部署或多用户环境需要独立认证、HTTPS、租户隔离和数据访问审查，不能简单开放本机端口。原始私有站点、身份、私有资源摘要和源数据均未纳入发行。

原创代码采用 [MIT License](LICENSE)。第三方库依其许可；查看器保留 Three.js MIT 声明。经典场景及衍生渲染不自动受代码 MIT 授权；已保留 [LDraw 原始部件作者和许可](docs/LDRAW_ATTRIBUTION.md) 与 [历史公开场景范围及权利说明](docs/CLASSIC_ASSETS_SCOPE.md)。没有引入作者新的私人模型、头像、照片或记录。参见 [第三方素材与许可](THIRD_PARTY_ASSETS.md)。

```sh
npm test
```

测试实际本地 SQLite/MCP、项目与 Chat 读回、权限、持久化、健康档案的非破坏性迁移、独立明确授权与跨域不可访问回归、场景完整性、GLB 加载、压缩回退和数学碰撞。实际浏览器视觉、真实账户联通及 GPU 性能必须由部署者单独验证。

---

Version 2.0 builds on the local, configurable workspace for a coordinator and six logical agent roles. It records confirmed work and messages; the separate eligible, explicitly authorized provider text flow is opt-in and never claims native Dot execution. The workspace includes the sanitized classic public-history data pack, its actual new lightweight renders, attributed component geometry, the fixed trusted viewer, and an optional original neutral scene generator. No private workspace assets or histories are included; code and artwork licenses remain distinct. Run `npm run setup`, `npm start`, and optionally `npm run scene:demo`; see the sections above for security and migration boundaries.

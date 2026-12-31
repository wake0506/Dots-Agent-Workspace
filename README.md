# Dots Agent Workspace · 1.2

面向 Dot / Codex 多 Agent 协作的独立本地工作台。公开版保留真实任务、七个可配置逻辑角色、沟通记录、项目分类、交付审核、健康档案和三维总部能力，但不复制原作者的个人工作空间或第三方角色素材。

## 快速开始

需要 Node.js 22.13 或更新版本、可写的本地文件夹以及现代浏览器；三维场景需要 WebGL 2。本项目不需要外部 npm 依赖。

```sh
npm run setup
npm start
```

首次填写显示名称和工作空间名称，随后访问启动日志中的地址，默认 `http://127.0.0.1:4173`。初始化生成独立本地身份、工作空间和访问令牌；数据写入 `local/data/office.sqlite`，不默认上传任何服务。任务、Chat 和健康数据起始为空。

编辑 `local/config.json` 可以修改七个逻辑角色的 `name`、`job`，以及四个稳定类别 `project-1` 到 `project-4` 的展示名称、端口和独立资源配置。只修改项目标签，不重写稳定类别 ID。修改前停止服务，修改后重新启动。示例见 [local/config.example.json](local/config.example.json)。也可用 `STARK_CONFIG` 选择独立配置路径。

## 1.2 的变化

- Chat：七个联系人，记录真实分派、回复和协调，支持项目和任务筛选、消息时间分隔、历史分页；没有模拟消息或自动获取私有聊天的功能。
- 动态：工作统计与动态记录合并，项目分类、工作流水、历史跳转和待处理事项使用持久化的实际记录。
- 个人资料：总部和 Chat 复用角色个资，进行中、待处理、历史任务及固定岗位；个人 agent.md 为空，不展示系统指令或推理。模型和思考强度仅来自真实已确认分派。
- 健康：结构化睡眠、运动、饮食、身体指标和体重/腰围编辑，数据来源与完整性明确。不会自动连接任何手表或复制原作者的历史数据。
- 总部：通用查看器、自由机位、拍照模式、可移除屋顶、场景约束、角色聚焦、轻量降级、验证分段传输。新的原创中性示例可以本机生成；不会附带原私人场景及第三方角色、照片或模型。
- 非总部页面使用统一侧栏；普通工作台与可选 3D 场景独立。

现有外部代理观察接口仅作为可选实验接口；默认关闭。没有声称 OpenAI/第三方模型账户自动连接、已有第八位代理执行器或跨账号额度调用。真实联通要另行按实际支持的接口和授权验证。

## 三维场景

默认无需三维资产即可使用工作台。想体验原创中性示例，执行：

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

这是字段示意，保留其他已有配置。重新启动后进入总部。查看器使用 Three.js/WebGL，场景是否能实际渲染取决于你的硬件和浏览器。示例是独立生成的简单工作区，不是原项目私人场景的复刻。中性示例的实际 GLB 加载、完整性、Range、碰撞测试与压缩回退有自动化回归覆盖，不将这些自动化结果视为当前设备的视觉验收。

如使用自己合法制作或获得授权的场景，指定同源的资产路径及自己的清单；详情见 [场景接口说明](docs/SCENE_PACK.md)。以 `compressedTransfer: true` 可选择根据本机资产重新生成压缩段，实际效果应由本机测试确定。默认使用按字节校验的原始传输，压缩失败会回退原始资源。

## 与自己的 Agent 协作

这不是 OpenAI 或其他模型提供商的官方 Dot 运行时。主 Agent 必须首先验证真实访问能力、用户授权及实现边界。本工作台只记录经确认的真实协作事件，不自行启动模型或读取其他聊天。

本机终端访问：

```sh
npm run agent -- list
npm run agent -- call read_progress
```

本机 Agent 客户端从受保护的配置中读取令牌，向 `POST /mcp` 发送 JSON-RPC。使用实时发现的参数定义，不复制别的用户 ID，不把令牌写入命令或聊天。新任务用 `sync_task_events` 声明真实项目 ID；同一个真实事件重试必须保持原事件内容、稳定 source_ref 和 observed_at。传入 `chat_message` 时仅使用实际已发送 / 已收到且可以展示的任务沟通内容。已经存在的任务、历史、审批状态不根据消息猜测或重建。具体边界见 [AGENTS.md](AGENTS.md)。

## 从 1.0 更新

1. 停止原服务，并另行备份旧配置和数据库。不将原作者的私有记录、资产或身份作为迁移输入。
2. 用清洁的 1.2 源码替换旧程序文件，保留自己本地的 `local/config.json`、`local/data/` 和合法自有资产目录。丢弃旧的默认场景引用；可将 `sceneManifest` 置空或选用新的中性示例。
3. 启动新版本。新增 SQLite 迁移自动执行；旧任务不会被擅自补分类或制造 Chat 历史。旧记录保持可查看。缺失的项目展示标签自动填充通用名称。
4. 按自己的实际工作分派重新发现工具，使用新的事件接口；对照任务、消息读回和健康测量验证结果。在本机实际打开浏览器核对布局和 WebGL。

## 安全与许可

默认只绑定本机回环接口；检查 Host、Origin 和 MCP 访问令牌。公开部署或多用户环境需要独立认证、HTTPS、租户隔离和数据访问审查，不能简单开放本机端口。原始私有站点、身份、私有资源摘要和源数据均未纳入发行。

原创代码采用 [MIT License](LICENSE)。第三方库依其许可；查看器保留 Three.js MIT 声明。此次原创中性示例不复刻原私人/第三方角色场景。参见 [第三方素材与许可](THIRD_PARTY_ASSETS.md)。

```sh
npm test
```

测试实际本地 SQLite/MCP、项目与 Chat 读回、权限、持久化、空白健康档案和测量编辑、场景完整性、GLB 加载、压缩回退和数学碰撞。实际浏览器视觉、真实账户联通及 GPU 性能必须由部署者单独验证。

---

Version 1.2 is a local, configurable workspace for a coordinator and six logical agent roles. It records confirmed work and messages, not model execution. The release includes an original, neutral scene generator and a portable viewer, rather than the author's private or third-party character assets. Run `npm run setup`, `npm start`, and optionally `npm run scene:demo`; see the sections above for security and migration boundaries.
